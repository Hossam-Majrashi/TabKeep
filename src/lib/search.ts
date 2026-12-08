import type { TabGroup } from '@/src/types/tabkeep';

/**
 * Filters saved groups by matching query against group name, tab titles, or tab URLs.
 */
export function filterGroups(groups: TabGroup[], query: string): TabGroup[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return groups;

  return groups.filter((group) => {
    if (group.name.toLowerCase().includes(normalized)) {
      return true;
    }
    return group.tabs.some(
      (tab) =>
        tab.title.toLowerCase().includes(normalized) ||
        tab.url.toLowerCase().includes(normalized),
    );
  });
}
