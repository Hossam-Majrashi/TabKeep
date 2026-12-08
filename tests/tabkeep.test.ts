import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import {
  GROUPS_STORAGE_KEY,
  createTabGroup,
  deleteTabGroup,
  loadGroups,
  loadTheme,
  saveTheme,
  updateTabGroup,
} from '@/src/lib/storage';
import {
  getCurrentWindowTabs,
  openSingleTab,
  restoreTabGroup,
} from '@/src/lib/tabs';
import { filterGroups } from '@/src/lib/search';
import {
  getDomainLabel,
  isCapturableTabUrl,
  normalizeUserUrl,
  safeFaviconUrl,
} from '@/src/lib/url';

describe('URL helpers', () => {
  it('validates capturable URLs and skips internal browser URLs', () => {
    expect(isCapturableTabUrl('https://github.com')).toBe(true);
    expect(isCapturableTabUrl('http://localhost:3000')).toBe(true);
    expect(isCapturableTabUrl('file:///tmp/notes.html')).toBe(true);
    expect(isCapturableTabUrl('chrome://settings')).toBe(false);
    expect(isCapturableTabUrl('about:newtab')).toBe(false);
    expect(isCapturableTabUrl('edge://extensions')).toBe(false);
    expect(isCapturableTabUrl(undefined)).toBe(false);
  });

  it('normalizes user-entered URLs safely', () => {
    expect(normalizeUserUrl('github.com/wxt-dev/wxt')).toBe(
      'https://github.com/wxt-dev/wxt',
    );
    expect(normalizeUserUrl('http://example.org')).toBe('http://example.org/');
    expect(normalizeUserUrl('javascript:alert(1)')).toBeNull();
    expect(normalizeUserUrl('   ')).toBeNull();
  });

  it('filters unsafe favicon URLs and extracts clean domain labels', () => {
    expect(safeFaviconUrl('https://github.com/favicon.ico')).toBe(
      'https://github.com/favicon.ico',
    );
    expect(safeFaviconUrl('chrome://favicon/https://github.com')).toBeUndefined();
    expect(getDomainLabel('https://www.mozilla.org/en-US/')).toBe('mozilla.org');
  });
});

describe('Storage and Auto Save', () => {
  beforeEach(() => {
    fakeBrowser.reset();
  });

  it('persists created, updated, and deleted groups in browser.storage.local', async () => {
    const created = await createTabGroup('Work', [
      { id: 't1', title: 'Docs', url: 'https://wxt.dev/' },
    ]);
    expect(created).toHaveLength(1);
    expect(created[0]?.name).toBe('Work');

    // Simulates reopening popup after browser restart
    const reloaded = await loadGroups();
    expect(reloaded).toHaveLength(1);
    expect(reloaded[0]?.tabs[0]?.url).toBe('https://wxt.dev/');

    const groupId = reloaded[0]!.id;
    const updated = await updateTabGroup(groupId, {
      name: 'Engineering',
      tabs: [
        { id: 't1', title: 'WXT Docs', url: 'https://wxt.dev/' },
        { id: 't2', title: 'React', url: 'https://react.dev/' },
      ],
    });
    expect(updated[0]?.name).toBe('Engineering');
    expect(updated[0]?.tabs).toHaveLength(2);

    const afterDelete = await deleteTabGroup(groupId);
    expect(afterDelete).toHaveLength(0);
    expect(await loadGroups()).toEqual([]);
  });

  it('handles malformed storage entries gracefully', async () => {
    await fakeBrowser.storage.local.set({
      [GROUPS_STORAGE_KEY]: [null, { broken: true }],
    });
    expect(await loadGroups()).toEqual([]);
  });

  it('persists theme preference', async () => {
    expect(await loadTheme()).toBe('system');
    await saveTheme('dark');
    expect(await loadTheme()).toBe('dark');
  });
});

describe('Tabs and Search', () => {
  beforeEach(() => {
    fakeBrowser.reset();
  });

  it('captures only valid web tabs from the current window', async () => {
    vi.spyOn(fakeBrowser.tabs, 'query').mockImplementation((async () => [
      {
        id: 1,
        index: 0,
        windowId: 1,
        highlighted: true,
        active: true,
        pinned: false,
        incognito: false,
        title: 'New Tab',
        url: 'chrome://newtab/',
      },
      {
        id: 2,
        index: 1,
        windowId: 1,
        highlighted: false,
        active: false,
        pinned: false,
        incognito: false,
        title: 'Example',
        url: 'https://example.com/',
        favIconUrl: 'https://example.com/favicon.ico',
      },
    ]) as unknown as typeof fakeBrowser.tabs.query);

    const captured = await getCurrentWindowTabs();
    expect(captured).toHaveLength(1);
    expect(captured[0]?.title).toBe('Example');
    expect(captured[0]?.url).toBe('https://example.com/');
  });

  it('restores all tabs in a group with one call and focuses the first tab', async () => {
    const createSpy = vi
      .spyOn(fakeBrowser.tabs, 'create')
      .mockImplementation(async (props) => ({
        id: props.url === 'https://a.test/' ? 101 : 102,
        index: 0,
        windowId: 1,
        highlighted: false,
        active: Boolean(props.active),
        pinned: false,
        incognito: false,
        url: props.url,
      }));
    const updateSpy = vi
      .spyOn(fakeBrowser.tabs, 'update')
      .mockResolvedValue({} as never);

    const result = await restoreTabGroup([
      { id: '1', title: 'A', url: 'https://a.test/' },
      { id: '2', title: 'B', url: 'https://b.test/' },
    ]);

    expect(result).toEqual({ opened: 2, failed: 0 });
    expect(createSpy).toHaveBeenNthCalledWith(1, {
      url: 'https://a.test/',
      active: false,
    });
    expect(createSpy).toHaveBeenNthCalledWith(2, {
      url: 'https://b.test/',
      active: false,
    });
    expect(updateSpy).toHaveBeenCalledWith(101, { active: true });
  });

  it('opens a single tab actively', async () => {
    const createSpy = vi
      .spyOn(fakeBrowser.tabs, 'create')
      .mockResolvedValue({} as never);
    await openSingleTab('https://react.dev/');
    expect(createSpy).toHaveBeenCalledWith({
      url: 'https://react.dev/',
      active: true,
    });
  });

  it('filters groups by group name, tab title, and URL', () => {
    const sample = [
      {
        id: 'g1',
        name: 'Frontend',
        createdAt: 1,
        updatedAt: 1,
        tabs: [{ id: '1', title: 'Tailwind', url: 'https://tailwindcss.com' }],
      },
      {
        id: 'g2',
        name: 'Reading',
        createdAt: 2,
        updatedAt: 2,
        tabs: [{ id: '2', title: 'MDN Docs', url: 'https://developer.mozilla.org' }],
      },
    ];

    expect(filterGroups(sample, 'front')).toHaveLength(1);
    expect(filterGroups(sample, 'mozilla')).toHaveLength(1);
    expect(filterGroups(sample, 'tailwind')).toHaveLength(1);
    expect(filterGroups(sample, 'nonexistent')).toHaveLength(0);
    expect(filterGroups(sample, '')).toHaveLength(2);
  });
});
