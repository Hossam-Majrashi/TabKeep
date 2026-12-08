import { browser } from 'wxt/browser';
import type { LiveSessionSnapshot, SavedTab } from '@/src/types/tabkeep';
import { createTabGroup } from '@/src/lib/storage';
import {
  formatAutoSavedGroupName,
  generateId,
  getDomainLabel,
  isCapturableTabUrl,
  safeFaviconUrl,
} from '@/src/lib/url';

export const LIVE_SESSION_STORAGE_KEY = 'tabkeep_live_session_v1';
export const BOOT_ID_SESSION_KEY = 'tabkeep_boot_id_v1';
export const INIT_MESSAGE_TYPE = 'TABKEEP_ENSURE_INIT';

interface StorageAreaLike {
  get(key: string): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
}

let memoryBootId: string | null = null;
let initializedBootId: string | null = null;
let operationQueue: Promise<void> = Promise.resolve();

function getSessionStorage(): StorageAreaLike | null {
  const storageObj = browser.storage as unknown as {
    session?: StorageAreaLike;
  };
  if (
    storageObj?.session &&
    typeof storageObj.session.get === 'function' &&
    typeof storageObj.session.set === 'function'
  ) {
    return storageObj.session;
  }
  return null;
}

async function getOrCreateBootId(): Promise<string> {
  const sessionArea = getSessionStorage();
  if (sessionArea) {
    try {
      const data = await sessionArea.get(BOOT_ID_SESSION_KEY);
      const existing = data[BOOT_ID_SESSION_KEY];
      if (typeof existing === 'string' && existing.length > 0) {
        return existing;
      }
      const nextId = generateId();
      await sessionArea.set({ [BOOT_ID_SESSION_KEY]: nextId });
      return nextId;
    } catch {
      // Fallback to in-memory boot ID when session storage is unavailable.
    }
  }

  if (!memoryBootId) {
    memoryBootId = generateId();
  }
  return memoryBootId;
}

function sanitizeLiveSnapshot(raw: unknown): LiveSessionSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.bootId !== 'string' || !Array.isArray(obj.tabs)) {
    return null;
  }
  const tabs: SavedTab[] = [];
  for (const item of obj.tabs) {
    if (!item || typeof item !== 'object') continue;
    const t = item as Record<string, unknown>;
    if (
      typeof t.id === 'string' &&
      typeof t.title === 'string' &&
      typeof t.url === 'string' &&
      isCapturableTabUrl(t.url)
    ) {
      tabs.push({
        id: t.id,
        title: t.title,
        url: t.url,
        ...(typeof t.favIconUrl === 'string'
          ? { favIconUrl: safeFaviconUrl(t.favIconUrl) }
          : {}),
      });
    }
  }
  return {
    bootId: obj.bootId,
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : Date.now(),
    tabs,
  };
}

async function queryNormalWindowTabs(): Promise<{
  totalOpenTabs: number;
  capturableTabs: SavedTab[];
}> {
  const tabs = await browser.tabs.query({ windowType: 'normal' });
  const nonIncognito = tabs.filter((tab) => !tab.incognito);
  const capturableTabs: SavedTab[] = [];

  for (const tab of nonIncognito) {
    if (!isCapturableTabUrl(tab.url)) continue;
    capturableTabs.push({
      id: generateId(),
      title: tab.title?.trim() || getDomainLabel(tab.url),
      url: tab.url,
      favIconUrl: safeFaviconUrl(tab.favIconUrl),
    });
  }

  return {
    totalOpenTabs: nonIncognito.length,
    capturableTabs,
  };
}

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = operationQueue.then(task, task);
  operationQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function initSessionInternal(): Promise<string> {
  const currentBootId = await getOrCreateBootId();
  if (initializedBootId === currentBootId) {
    return currentBootId;
  }

  const stored = await browser.storage.local.get(LIVE_SESSION_STORAGE_KEY);
  const previous = sanitizeLiveSnapshot(stored[LIVE_SESSION_STORAGE_KEY]);

  if (previous && previous.bootId !== currentBootId && previous.tabs.length > 0) {
    const savedAt = new Date(previous.updatedAt);
    await createTabGroup(
      formatAutoSavedGroupName(savedAt),
      previous.tabs,
      {
        source: 'auto',
        timestamp: previous.updatedAt,
      },
    );
  }

  const { capturableTabs } = await queryNormalWindowTabs();
  const initialSnapshot: LiveSessionSnapshot = {
    bootId: currentBootId,
    updatedAt: Date.now(),
    tabs: capturableTabs,
  };
  await browser.storage.local.set({
    [LIVE_SESSION_STORAGE_KEY]: initialSnapshot,
  });

  initializedBootId = currentBootId;
  return currentBootId;
}

/**
 * Ensures any previous browser session snapshot is promoted to a permanent
 * auto-saved group before new tab changes overwrite the live snapshot.
 */
export function ensureSessionInitialized(): Promise<string> {
  return enqueue(initSessionInternal);
}

/**
 * Updates the live session snapshot in browser.storage.local while the browser is open.
 * Preserves the previous snapshot when all windows/tabs have already closed.
 */
export function captureLiveSession(): Promise<void> {
  return enqueue(async () => {
    const currentBootId = await initSessionInternal();
    const { totalOpenTabs, capturableTabs } = await queryNormalWindowTabs();

    // If zero tabs remain across all normal windows, the browser is shutting down;
    // keep the last non-empty snapshot intact for recovery on next launch.
    if (totalOpenTabs === 0) {
      return;
    }

    const snapshot: LiveSessionSnapshot = {
      bootId: currentBootId,
      updatedAt: Date.now(),
      tabs: capturableTabs,
    };

    await browser.storage.local.set({
      [LIVE_SESSION_STORAGE_KEY]: snapshot,
    });
  });
}

/**
 * Promotes the active live session when the last normal browser window closes
 * (handles browsers that stay resident in the background/tray after all windows close).
 */
export function handleAllWindowsMaybeClosed(): Promise<void> {
  return enqueue(async () => {
    const currentBootId = await initSessionInternal();
    const { totalOpenTabs } = await queryNormalWindowTabs();
    if (totalOpenTabs > 0) {
      return;
    }

    const stored = await browser.storage.local.get(LIVE_SESSION_STORAGE_KEY);
    const current = sanitizeLiveSnapshot(stored[LIVE_SESSION_STORAGE_KEY]);
    if (!current || current.tabs.length === 0) {
      return;
    }

    await createTabGroup(
      formatAutoSavedGroupName(new Date(current.updatedAt)),
      current.tabs,
      {
        source: 'auto',
        timestamp: current.updatedAt,
      },
    );

    const cleared: LiveSessionSnapshot = {
      bootId: currentBootId,
      updatedAt: Date.now(),
      tabs: [],
    };
    await browser.storage.local.set({
      [LIVE_SESSION_STORAGE_KEY]: cleared,
    });
  });
}

/**
 * Resets in-memory boot tracking (used in unit tests to simulate browser restarts).
 */
export function _resetAutoSaveStateForTests(): void {
  memoryBootId = null;
  initializedBootId = null;
  operationQueue = Promise.resolve();
}
