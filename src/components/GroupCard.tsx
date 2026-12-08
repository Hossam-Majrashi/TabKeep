import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { Language, SavedTab, TabGroup } from '@/src/types/tabkeep';
import type { Translations } from '@/src/lib/i18n';
import {
  formatDateTimeLabel,
  generateId,
  getDomainLabel,
  normalizeUserUrl,
} from '@/src/lib/url';
import { TabFavicon } from '@/src/components/TabFavicon';

interface GroupCardProps {
  group: TabGroup;
  language: Language;
  t: Translations;
  defaultExpanded?: boolean;
  onRestore: (group: TabGroup) => void;
  onUpdate: (
    groupId: string,
    patch: { name?: string; tabs?: SavedTab[] },
  ) => Promise<void>;
  onDelete: (groupId: string) => Promise<void>;
  onOpenTab: (url: string) => void;
}

export function GroupCard({
  group,
  language,
  t,
  defaultExpanded = false,
  onRestore,
  onUpdate,
  onDelete,
  onOpenTab,
}: GroupCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [draftName, setDraftName] = useState(group.name);
  const [draftTabs, setDraftTabs] = useState<SavedTab[]>(group.tabs);
  const [newTabTitle, setNewTabTitle] = useState('');
  const [newTabUrl, setNewTabUrl] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setDraftName(group.name);
      setDraftTabs(group.tabs);
    }
  }, [group.name, group.tabs, isEditing]);

  const startEditing = () => {
    setDraftName(group.name);
    setDraftTabs(group.tabs.map((tab) => ({ ...tab })));
    setNewTabTitle('');
    setNewTabUrl('');
    setEditError(null);
    setConfirmDelete(false);
    setIsEditing(true);
    setExpanded(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditError(null);
  };

  const handleAddDraftLink = () => {
    const normalized = normalizeUserUrl(newTabUrl);
    if (!normalized) {
      setEditError(t.invalidUrlError);
      return;
    }
    const title = newTabTitle.trim() || getDomainLabel(normalized);
    setDraftTabs((prev) => [
      ...prev,
      { id: generateId(), title, url: normalized },
    ]);
    setNewTabTitle('');
    setNewTabUrl('');
    setEditError(null);
  };

  const handleSaveEdit = async () => {
    const trimmedName = draftName.trim();
    if (!trimmedName) {
      setEditError(t.groupNameRequiredError);
      return;
    }

    const sanitizedTabs: SavedTab[] = [];
    for (const tab of draftTabs) {
      const normalized = normalizeUserUrl(tab.url);
      if (!normalized) {
        setEditError(t.invalidTabUrlError(tab.title || t.untitledTab));
        return;
      }
      sanitizedTabs.push({
        ...tab,
        title: tab.title.trim() || getDomainLabel(normalized),
        url: normalized,
      });
    }

    setSaving(true);
    try {
      await onUpdate(group.id, { name: trimmedName, tabs: sanitizedTabs });
      setIsEditing(false);
      setEditError(null);
    } finally {
      setSaving(false);
    }
  };

  const locale = language === 'ar' ? 'ar' : undefined;

  return (
    <article className="rounded-xl border border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex min-w-0 flex-1 items-center gap-2 text-start"
          aria-expanded={expanded}
        >
          {expanded ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 rtl:rotate-180 dark:text-slate-500" />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {group.name}
              </h2>
              {group.source === 'auto' && (
                <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                  {t.autoBadge}
                </span>
              )}
              <span className="shrink-0 rounded-full bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {group.tabs.length}
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {t.tabCount(group.tabs.length)} ·{' '}
              {formatDateTimeLabel(group.updatedAt, locale)}
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onDelete(group.id)}
                className="rounded-lg bg-rose-600 px-2 py-1 text-xs font-medium text-white transition-colors hover:bg-rose-700"
              >
                {t.confirmDeleteBtn}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                aria-label={t.cancelDeleteLabel}
                className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onRestore(group)}
                disabled={group.tabs.length === 0}
                title={t.openAllTitle}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-indigo-500 dark:hover:bg-indigo-600"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{t.openBtn}</span>
              </button>
              <button
                type="button"
                onClick={isEditing ? cancelEditing : startEditing}
                aria-label={isEditing ? t.cancelEditLabel : t.editGroupLabel}
                title={isEditing ? t.cancelEditLabel : t.editGroupLabel}
                className={`rounded-lg p-1.5 transition-colors ${
                  isEditing
                    ? 'bg-slate-100 text-indigo-600 dark:bg-slate-800 dark:text-indigo-400'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label={t.deleteGroupLabel}
                title={t.deleteGroupLabel}
                className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {expanded && !isEditing && (
        <div className="border-t border-slate-100 px-2 py-1.5 dark:border-slate-800/80">
          {group.tabs.length === 0 ? (
            <div className="flex items-center justify-between px-2 py-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{t.noLinksYet}</span>
              <button
                type="button"
                onClick={startEditing}
                className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                {t.addLinksBtn}
              </button>
            </div>
          ) : (
            <ul className="space-y-0.5">
              {group.tabs.map((tab) => (
                <li key={tab.id}>
                  <button
                    type="button"
                    onClick={() => onOpenTab(tab.url)}
                    title={tab.url}
                    className="group flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-start transition-colors hover:bg-slate-100/80 dark:hover:bg-slate-800/70"
                  >
                    <TabFavicon src={tab.favIconUrl} />
                    <span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-700 group-hover:text-slate-950 dark:text-slate-200 dark:group-hover:text-white">
                      {tab.title}
                    </span>
                    <span className="shrink-0 text-[11px] text-slate-400 dark:text-slate-500">
                      {getDomainLabel(tab.url)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {expanded && isEditing && (
        <div className="space-y-2.5 border-t border-slate-100 p-3 dark:border-slate-800">
          <div>
            <label
              htmlFor={`group-name-${group.id}`}
              className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400"
            >
              {t.groupNameLabel}
            </label>
            <input
              id={`group-name-${group.id}`}
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder={t.groupNamePlaceholder}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-indigo-400"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t.linksCountLabel(draftTabs.length)}
            </span>
            {draftTabs.map((tab, index) => (
              <div
                key={tab.id}
                className="flex items-start gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50/70 p-1.5 dark:border-slate-700/70 dark:bg-slate-800/50"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <input
                    type="text"
                    value={tab.title}
                    aria-label={`Tab ${index + 1} title`}
                    placeholder={t.titleOptionalPlaceholder}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftTabs((prev) =>
                        prev.map((item) =>
                          item.id === tab.id ? { ...item, title: val } : item,
                        ),
                      );
                    }}
                    className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={tab.url}
                    aria-label={`Tab ${index + 1} URL`}
                    placeholder={t.urlPlaceholder}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftTabs((prev) =>
                        prev.map((item) =>
                          item.id === tab.id ? { ...item, url: val } : item,
                        ),
                      );
                    }}
                    className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraftTabs((prev) =>
                      prev.filter((item) => item.id !== tab.id),
                    )
                  }
                  aria-label={t.removeLinkLabel}
                  title={t.removeLinkLabel}
                  className="rounded p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-dashed border-slate-300 p-2 dark:border-slate-700">
            <span className="mb-1.5 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {t.addLinkHeading}
            </span>
            <div className="space-y-1.5">
              <input
                type="text"
                dir="ltr"
                aria-label={t.addLinkHeading}
                value={newTabUrl}
                onChange={(e) => setNewTabUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddDraftLink();
                  }
                }}
                placeholder={t.urlPlaceholder}
                className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newTabTitle}
                  onChange={(e) => setNewTabTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddDraftLink();
                    }
                  }}
                  placeholder={t.titleOptionalPlaceholder}
                  className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={handleAddDraftLink}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t.addBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {editError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {editError}
            </p>
          )}

          <div className="flex items-center justify-end gap-1.5 pt-1">
            <button
              type="button"
              onClick={cancelEditing}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {t.cancelBtn}
            </button>
            <button
              type="button"
              onClick={handleSaveEdit}
              disabled={saving}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{t.saveChangesBtn}</span>
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
