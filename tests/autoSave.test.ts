import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import {
  BOOT_ID_SESSION_KEY,
  LIVE_SESSION_STORAGE_KEY,
  _resetAutoSaveStateForTests,
  captureLiveSession,
  ensureSessionInitialized,
  handleAllWindowsMaybeClosed,
} from '@/src/lib/autoSave';
import { loadGroups } from '@/src/lib/storage';
import { formatAutoSavedGroupName } from '@/src/lib/url';

async function simulateBrowserRestart() {
  const sessionArea = (
    fakeBrowser.storage as unknown as {
      session?: { remove?: (key: string) => Promise<void>; clear?: () => Promise<void> };
    }
  ).session;
  if (sessionArea?.clear) {
    await sessionArea.clear();
  } else if (sessionArea?.remove) {
    await sessionArea.remove(BOOT_ID_SESSION_KEY);
  }
  _resetAutoSaveStateForTests();
}

function mockOpenTabs(urls: Array<{ title: string; url: string; incognito?: boolean }>) {
  vi.spyOn(fakeBrowser.tabs, 'query').mockImplementation((async () =>
    urls.map((item, idx) => ({
      id: idx + 1,
      index: idx,
      windowId: 1,
      highlighted: idx === 0,
      active: idx === 0,
      pinned: false,
      incognito: Boolean(item.incognito),
      title: item.title,
      url: item.url,
    }))
  ) as unknown as typeof fakeBrowser.tabs.query);
}

describe('Auto-Save across abrupt browser closures', () => {
  beforeEach(async () => {
    fakeBrowser.reset();
    await simulateBrowserRestart();
  });

  it('recovers live tabs after sudden close and stacks multiple restarts without limit', async () => {
    // Session 1: user opens 2 tabs, then browser closes abruptly
    mockOpenTabs([
      { title: 'Docs', url: 'https://wxt.dev/' },
      { title: 'GitHub', url: 'https://github.com/' },
    ]);
    await captureLiveSession();

    // Simulate sudden browser restart (new boot, initial blank tab before user opens more)
    await simulateBrowserRestart();
    mockOpenTabs([{ title: 'New Tab', url: 'chrome://newtab/' }]);
    await ensureSessionInitialized();

    let groups = await loadGroups();
    expect(groups).toHaveLength(1);
    expect(groups[0]?.source).toBe('auto');
    expect(groups[0]?.name).toBe(
      formatAutoSavedGroupName(new Date(groups[0]!.createdAt)),
    );
    expect(groups[0]?.tabs.map((t) => t.url)).toEqual([
      'https://wxt.dev/',
      'https://github.com/',
    ]);

    // Session 2: user opens new tabs, then closes browser abruptly again
    mockOpenTabs([
      { title: 'React', url: 'https://react.dev/' },
      { title: 'MDN', url: 'https://developer.mozilla.org/' },
    ]);
    await captureLiveSession();

    // Session 3: user reopens browser -> both closed sessions appear stacked newest-first
    await simulateBrowserRestart();
    mockOpenTabs([{ title: 'Tailwind', url: 'https://tailwindcss.com/' }]);
    await ensureSessionInitialized();
    await captureLiveSession();

    // Session 4: closes a third time
    await simulateBrowserRestart();
    mockOpenTabs([{ title: 'New Tab', url: 'chrome://newtab/' }]);
    await ensureSessionInitialized();

    groups = await loadGroups();
    expect(groups).toHaveLength(3);
    expect(groups[0]?.tabs[0]?.url).toBe('https://tailwindcss.com/');
    expect(groups[1]?.tabs[0]?.url).toBe('https://react.dev/');
    expect(groups[2]?.tabs[0]?.url).toBe('https://wxt.dev/');
  });

  it('preserves snapshot when 0 normal tabs remain during browser shutdown', async () => {
    mockOpenTabs([{ title: 'Work', url: 'https://example.org/' }]);
    await captureLiveSession();

    // Simulate last window closing where tabs.query returns []
    mockOpenTabs([]);
    await captureLiveSession();

    const stored = await fakeBrowser.storage.local.get(LIVE_SESSION_STORAGE_KEY);
    const snapshot = stored[LIVE_SESSION_STORAGE_KEY] as { tabs: unknown[] };
    expect(snapshot.tabs).toHaveLength(1);
  });

  it('promotes live session when last window closes without duplicate on next boot', async () => {
    mockOpenTabs([{ title: 'Portfolio', url: 'https://hossam-majrashi.github.io/Works/' }]);
    await captureLiveSession();

    // All windows closed while browser stays in background tray
    mockOpenTabs([]);
    await handleAllWindowsMaybeClosed();

    let groups = await loadGroups();
    expect(groups).toHaveLength(1);
    expect(groups[0]?.tabs[0]?.url).toBe(
      'https://hossam-majrashi.github.io/Works/',
    );

    // Subsequent startup should not duplicate the already-promoted session
    await simulateBrowserRestart();
    mockOpenTabs([{ title: 'New Tab', url: 'chrome://newtab/' }]);
    await ensureSessionInitialized();

    groups = await loadGroups();
    expect(groups).toHaveLength(1);
  });

  it('ignores incognito tabs during auto-save', async () => {
    mockOpenTabs([
      { title: 'Secret', url: 'https://private.example/', incognito: true },
      { title: 'Public', url: 'https://public.example/', incognito: false },
    ]);
    await captureLiveSession();

    await simulateBrowserRestart();
    mockOpenTabs([]);
    await ensureSessionInitialized();

    const groups = await loadGroups();
    expect(groups).toHaveLength(1);
    expect(groups[0]?.tabs).toHaveLength(1);
    expect(groups[0]?.tabs[0]?.url).toBe('https://public.example/');
  });
});
