import { browser } from 'wxt/browser';
import type { SavedTab } from '@/src/types/tabkeep';
import {
  generateId,
  getDomainLabel,
  isCapturableTabUrl,
  safeFaviconUrl,
} from '@/src/lib/url';

/**
 * Reads all capturable tabs from the currently focused browser window.
 */
export async function getCurrentWindowTabs(): Promise<SavedTab[]> {
  const tabs = await browser.tabs.query({ currentWindow: true });
  const savedTabs: SavedTab[] = [];

  for (const tab of tabs) {
    if (!isCapturableTabUrl(tab.url)) continue;
    const title = tab.title?.trim() || getDomainLabel(tab.url);
    savedTabs.push({
      id: generateId(),
      title,
      url: tab.url,
      favIconUrl: safeFaviconUrl(tab.favIconUrl),
    });
  }

  return savedTabs;
}

/**
 * Opens all valid tabs in a group with one click.
 * Uses active: false during creation so the popup finishes spawning every tab
 * before any focus shift closes the popup window.
 */
export async function restoreTabGroup(
  tabs: SavedTab[],
): Promise<{ opened: number; failed: number }> {
  const validTabs = tabs.filter((tab) => isCapturableTabUrl(tab.url));
  if (validTabs.length === 0) {
    return { opened: 0, failed: tabs.length };
  }

  const results = await Promise.allSettled(
    validTabs.map((tab) =>
      browser.tabs.create({ url: tab.url, active: false }),
    ),
  );

  let opened = 0;
  let failed = tabs.length - validTabs.length;
  let firstCreatedId: number | undefined;

  for (const result of results) {
    if (result.status === 'fulfilled') {
      opened += 1;
      if (firstCreatedId === undefined && result.value?.id !== undefined) {
        firstCreatedId = result.value.id;
      }
    } else {
      failed += 1;
    }
  }

  if (firstCreatedId !== undefined) {
    try {
      await browser.tabs.update(firstCreatedId, { active: true });
    } catch {
      // Some browsers close the popup right as focus changes; ignore non-fatal focus errors.
    }
  }

  return { opened, failed };
}

/**
 * Opens a single saved tab URL in the current window.
 */
export async function openSingleTab(url: string): Promise<void> {
  if (!isCapturableTabUrl(url)) return;
  await browser.tabs.create({ url, active: true });
}
