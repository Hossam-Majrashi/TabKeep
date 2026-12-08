import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { browser } from 'wxt/browser';
import {
  BookmarkPlus,
  FolderPlus,
  Globe,
  Languages,
  Layers,
  Mail,
  Monitor,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import type { SavedTab, TabGroup, ThemePreference } from '@/src/types/tabkeep';
import { INIT_MESSAGE_TYPE } from '@/src/lib/autoSave';
import {
  createTabGroup,
  deleteTabGroup,
  loadGroups,
  updateTabGroup,
  watchGroups,
} from '@/src/lib/storage';
import {
  getCurrentWindowTabs,
  openSingleTab,
  restoreTabGroup,
} from '@/src/lib/tabs';
import { filterGroups } from '@/src/lib/search';
import { getTranslations } from '@/src/lib/i18n';
import { formatDefaultGroupName } from '@/src/lib/url';
import { useLanguage } from '@/src/hooks/useLanguage';
import { useTheme } from '@/src/hooks/useTheme';
import { GroupCard } from '@/src/components/GroupCard';

type ComposerMode = 'save-tabs' | 'empty-group' | null;

function ThemeIcon({ preference }: { preference: ThemePreference }) {
  if (preference === 'light') return <Sun className="h-4 w-4" />;
  if (preference === 'dark') return <Moon className="h-4 w-4" />;
  return <Monitor className="h-4 w-4" />;
}

export function App() {
  const { preference, cycleTheme } = useTheme();
  const { language, isRtl, toggleLanguage } = useLanguage();
  const t = useMemo(() => getTranslations(language), [language]);

  const [groups, setGroups] = useState<TabGroup[]>([]);
  const [openTabs, setOpenTabs] = useState<SavedTab[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [composerMode, setComposerMode] = useState<ComposerMode>(null);
  const [groupNameInput, setGroupNameInput] = useState('');
  const [composerError, setComposerError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const statusTimerRef = useRef<number | null>(null);
  const composerInputRef = useRef<HTMLInputElement>(null);

  const showStatus = useCallback((message: string) => {
    setStatusMessage(message);
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
    }, 2400);
  }, []);

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        await browser.runtime.sendMessage({ type: INIT_MESSAGE_TYPE });
      } catch {
        // Ignore when background listener is unavailable (e.g. isolated unit tests).
      }

      const [loadedGroups, currentTabs] = await Promise.all([
        loadGroups(),
        getCurrentWindowTabs(),
      ]);
      if (!active) return;
      setGroups(loadedGroups);
      setOpenTabs(currentTabs);
    };

    initialize().finally(() => {
      if (active) setLoading(false);
    });

    const unwatch = watchGroups((updated) => {
      if (active) setGroups(updated);
    });

    return () => {
      active = false;
      unwatch();
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (composerMode) {
      composerInputRef.current?.focus();
    }
  }, [composerMode]);

  const filteredGroups = useMemo(
    () => filterGroups(groups, searchQuery),
    [groups, searchQuery],
  );

  const openComposer = async (mode: Exclude<ComposerMode, null>) => {
    setComposerError(null);
    setGroupNameInput('');
    setComposerMode(mode);
    if (mode === 'save-tabs') {
      const freshTabs = await getCurrentWindowTabs();
      setOpenTabs(freshTabs);
    }
  };

  const closeComposer = () => {
    setComposerMode(null);
    setGroupNameInput('');
    setComposerError(null);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composerMode || busy) return;

    if (composerMode === 'save-tabs') {
      const freshTabs = await getCurrentWindowTabs();
      setOpenTabs(freshTabs);
      if (freshTabs.length === 0) {
        setComposerError(t.noOpenTabsError);
        return;
      }
      const name = groupNameInput.trim() || formatDefaultGroupName();
      setBusy(true);
      try {
        const next = await createTabGroup(name, freshTabs);
        setGroups(next);
        closeComposer();
        showStatus(t.statusSavedTabs(freshTabs.length, name));
      } finally {
        setBusy(false);
      }
      return;
    }

    const customName = groupNameInput.trim();
    if (!customName) {
      setComposerError(t.emptyNameError);
      return;
    }

    setBusy(true);
    try {
      const next = await createTabGroup(customName, []);
      setGroups(next);
      closeComposer();
      showStatus(t.statusCreatedGroup(customName));
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreGroup = async (group: TabGroup) => {
    const { opened } = await restoreTabGroup(group.tabs);
    if (opened > 0) {
      showStatus(t.statusOpenedTabs(opened, group.name));
    } else {
      showStatus(t.statusNoRestorable);
    }
  };

  const handleUpdateGroup = async (
    groupId: string,
    patch: { name?: string; tabs?: SavedTab[] },
  ) => {
    const next = await updateTabGroup(groupId, patch);
    setGroups(next);
    showStatus(t.statusGroupSaved);
  };

  const handleDeleteGroup = async (groupId: string) => {
    const next = await deleteTabGroup(groupId);
    setGroups(next);
    showStatus(t.statusGroupDeleted);
  };

  const handleOpenSingleTab = async (url: string) => {
    await openSingleTab(url);
  };

  const themeLabel = t.themeTooltip(preference);

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="flex h-[540px] w-[400px] flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
    >
      {/* Header */}
      <header className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="/icon/48.png"
            alt="TabKeep"
            className="h-8 w-8 shrink-0 rounded-lg shadow-xs"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                TabKeep
              </h1>
              <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {groups.length}
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {t.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={toggleLanguage}
            title={t.switchLangLabel}
            aria-label={t.switchLangLabel}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{t.langBadge}</span>
          </button>

          <button
            type="button"
            onClick={cycleTheme}
            title={themeLabel}
            aria-label={themeLabel}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ThemeIcon preference={preference} />
            <span>{t.themeNames[preference]}</span>
          </button>
        </div>
      </header>

      {/* Primary actions & search */}
      <section className="space-y-2.5 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              composerMode === 'save-tabs'
                ? closeComposer()
                : openComposer('save-tabs')
            }
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            <BookmarkPlus className="h-4 w-4" />
            <span>{t.saveOpenTabs(openTabs.length)}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              composerMode === 'empty-group'
                ? closeComposer()
                : openComposer('empty-group')
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <FolderPlus className="h-4 w-4" />
            <span>{t.newGroup}</span>
          </button>
        </div>

        {composerMode && (
          <form
            onSubmit={handleCreateSubmit}
            className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/60 p-2.5 dark:border-indigo-900/70 dark:bg-indigo-950/30"
          >
            <div className="flex items-center justify-between text-[11px] font-medium text-indigo-900 dark:text-indigo-200">
              <span>
                {composerMode === 'save-tabs'
                  ? t.composerSaveLabel(openTabs.length)
                  : t.composerEmptyLabel}
              </span>
              <button
                type="button"
                onClick={closeComposer}
                aria-label={t.closeLabel}
                className="rounded p-0.5 text-slate-500 hover:bg-white/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex gap-1.5">
              <input
                ref={composerInputRef}
                type="text"
                value={groupNameInput}
                onChange={(e) => {
                  setGroupNameInput(e.target.value);
                  setComposerError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    closeComposer();
                  }
                }}
                placeholder={
                  composerMode === 'save-tabs'
                    ? t.composerSavePlaceholder
                    : t.composerEmptyPlaceholder
                }
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={busy}
                className="shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600"
              >
                {composerMode === 'save-tabs' ? t.saveBtn : t.createBtn}
              </button>
            </div>

            {composerError && (
              <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                {composerError}
              </p>
            )}
          </form>
        )}

        {/* Search input */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 start-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchAriaLabel}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 ps-8 pe-8 text-xs text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-800"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={t.clearSearchLabel}
              className="absolute top-1/2 end-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </section>

      {/* Group list */}
      <main className="tabkeep-scroll flex-1 overflow-y-auto px-4 py-3">
        {loading ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-500 dark:text-slate-400">
            {t.loadingGroups}
          </div>
        ) : groups.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-200/70 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <Layers className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {t.emptyTitle}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {t.emptyDescriptionPrefix}
              <strong>{t.emptyDescriptionHighlight}</strong>
              {t.emptyDescriptionSuffix}
            </p>
          </div>
        ) : filteredGroups.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t.noMatchesTitle}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t.noMatchesDescription(searchQuery)}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredGroups.map((group) => (
              <GroupCard
                key={group.id}
                group={group}
                language={language}
                t={t}
                onRestore={handleRestoreGroup}
                onUpdate={handleUpdateGroup}
                onDelete={handleDeleteGroup}
                onOpenTab={handleOpenSingleTab}
              />
            ))}
          </div>
        )}
      </main>

      {/* Status toast & developer footer */}
      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="border-t border-slate-200 bg-indigo-50/70 px-4 py-1.5 text-center text-xs font-medium text-indigo-700 dark:border-slate-800 dark:bg-indigo-950/40 dark:text-indigo-300"
        >
          {statusMessage}
        </div>
      )}

      <footer className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span className="truncate font-medium text-slate-700 dark:text-slate-300">
          {t.developerName}
        </span>
        <div className="flex shrink-0 items-center gap-2.5">
          <a
            href="mailto:Hossam.Majrashi@gmail.com"
            title="Hossam.Majrashi@gmail.com"
            className="inline-flex items-center gap-1 transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            <Mail className="h-3 w-3" />
            <span>{t.emailLabel}</span>
          </a>
          <a
            href="https://hossam-majrashi.github.io/Works/"
            target="_blank"
            rel="noopener noreferrer"
            title="https://hossam-majrashi.github.io/Works/"
            className="inline-flex items-center gap-1 transition-colors hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            <Globe className="h-3 w-3" />
            <span>{t.worksLabel}</span>
          </a>
        </div>
      </footer>
    </div>
  );
}

export default App;
