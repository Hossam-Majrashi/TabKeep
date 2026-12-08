import { browser } from 'wxt/browser';
import type {
  Language,
  SavedTab,
  TabGroup,
  TabGroupSource,
  ThemePreference,
} from '@/src/types/tabkeep';
import { generateId } from '@/src/lib/url';

export const GROUPS_STORAGE_KEY = 'tabkeep_groups_v1';
export const THEME_STORAGE_KEY = 'tabkeep_theme_v1';
export const LANGUAGE_STORAGE_KEY = 'tabkeep_lang_v1';

function isValidTab(value: unknown): value is SavedTab {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.url === 'string'
  );
}

function sanitizeGroups(raw: unknown): TabGroup[] {
  if (!Array.isArray(raw)) return [];
  const valid: TabGroup[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Record<string, unknown>;
    if (typeof item.id !== 'string' || typeof item.name !== 'string') continue;

    const tabs = Array.isArray(item.tabs) ? item.tabs.filter(isValidTab) : [];
    const createdAt =
      typeof item.createdAt === 'number' ? item.createdAt : Date.now();
    const updatedAt =
      typeof item.updatedAt === 'number' ? item.updatedAt : createdAt;
    const source: TabGroupSource | undefined =
      item.source === 'auto' || item.source === 'manual'
        ? item.source
        : undefined;

    valid.push({
      id: item.id,
      name: item.name,
      tabs,
      createdAt,
      updatedAt,
      ...(source ? { source } : {}),
    });
  }

  return valid;
}

export async function loadGroups(): Promise<TabGroup[]> {
  const result = await browser.storage.local.get(GROUPS_STORAGE_KEY);
  return sanitizeGroups(result[GROUPS_STORAGE_KEY]);
}

export async function saveGroups(groups: TabGroup[]): Promise<void> {
  await browser.storage.local.set({ [GROUPS_STORAGE_KEY]: groups });
}

export async function createTabGroup(
  name: string,
  tabs: SavedTab[],
  options?: {
    source?: TabGroupSource;
    timestamp?: number;
  },
): Promise<TabGroup[]> {
  const existing = await loadGroups();
  const timestamp = options?.timestamp ?? Date.now();
  const trimmedName = name.trim() || 'Untitled Group';

  const newGroup: TabGroup = {
    id: generateId(),
    name: trimmedName,
    tabs,
    createdAt: timestamp,
    updatedAt: timestamp,
    source: options?.source ?? 'manual',
  };

  const next = [newGroup, ...existing];
  await saveGroups(next);
  return next;
}

export async function updateTabGroup(
  groupId: string,
  patch: { name?: string; tabs?: SavedTab[] },
): Promise<TabGroup[]> {
  const existing = await loadGroups();
  const now = Date.now();

  const next = existing.map((group) => {
    if (group.id !== groupId) return group;
    return {
      ...group,
      name:
        patch.name !== undefined
          ? patch.name.trim() || group.name
          : group.name,
      tabs: patch.tabs !== undefined ? patch.tabs : group.tabs,
      updatedAt: now,
    };
  });

  await saveGroups(next);
  return next;
}

export async function deleteTabGroup(groupId: string): Promise<TabGroup[]> {
  const existing = await loadGroups();
  const next = existing.filter((group) => group.id !== groupId);
  await saveGroups(next);
  return next;
}

export function watchGroups(
  onChange: (groups: TabGroup[]) => void,
): () => void {
  const listener = (
    changes: Record<string, { newValue?: unknown }>,
    areaName: string,
  ) => {
    if (areaName === 'local' && GROUPS_STORAGE_KEY in changes) {
      onChange(sanitizeGroups(changes[GROUPS_STORAGE_KEY]?.newValue));
    }
  };

  browser.storage.onChanged.addListener(listener);
  return () => browser.storage.onChanged.removeListener(listener);
}

export async function loadTheme(): Promise<ThemePreference> {
  const result = await browser.storage.local.get(THEME_STORAGE_KEY);
  const value = result[THEME_STORAGE_KEY];
  if (value === 'light' || value === 'dark' || value === 'system') {
    return value;
  }
  return 'system';
}

export async function saveTheme(theme: ThemePreference): Promise<void> {
  await browser.storage.local.set({ [THEME_STORAGE_KEY]: theme });
}

export function detectDefaultLanguage(): Language {
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.language === 'string' &&
    navigator.language.toLowerCase().startsWith('ar')
  ) {
    return 'ar';
  }
  return 'en';
}

export async function loadLanguage(): Promise<Language> {
  const result = await browser.storage.local.get(LANGUAGE_STORAGE_KEY);
  const value = result[LANGUAGE_STORAGE_KEY];
  if (value === 'en' || value === 'ar') {
    return value;
  }
  return detectDefaultLanguage();
}

export async function saveLanguage(language: Language): Promise<void> {
  await browser.storage.local.set({ [LANGUAGE_STORAGE_KEY]: language });
}
