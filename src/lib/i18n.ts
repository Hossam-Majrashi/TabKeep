import type { Language, ThemePreference } from '@/src/types/tabkeep';

export interface Translations {
  subtitle: string;
  themeNames: Record<ThemePreference, string>;
  themeTooltip: (theme: ThemePreference) => string;
  switchLangLabel: string;
  langBadge: string;
  saveOpenTabs: (count: number) => string;
  newGroup: string;
  composerSaveLabel: (count: number) => string;
  composerEmptyLabel: string;
  composerSavePlaceholder: string;
  composerEmptyPlaceholder: string;
  saveBtn: string;
  createBtn: string;
  closeLabel: string;
  noOpenTabsError: string;
  emptyNameError: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  clearSearchLabel: string;
  loadingGroups: string;
  emptyTitle: string;
  emptyDescriptionPrefix: string;
  emptyDescriptionHighlight: string;
  emptyDescriptionSuffix: string;
  noMatchesTitle: string;
  noMatchesDescription: (query: string) => string;
  autoBadge: string;
  tabCount: (count: number) => string;
  openBtn: string;
  openAllTitle: string;
  editGroupLabel: string;
  cancelEditLabel: string;
  deleteGroupLabel: string;
  confirmDeleteBtn: string;
  cancelDeleteLabel: string;
  noLinksYet: string;
  addLinksBtn: string;
  groupNameLabel: string;
  groupNamePlaceholder: string;
  linksCountLabel: (count: number) => string;
  removeLinkLabel: string;
  addLinkHeading: string;
  urlPlaceholder: string;
  titleOptionalPlaceholder: string;
  addBtn: string;
  cancelBtn: string;
  saveChangesBtn: string;
  invalidUrlError: string;
  groupNameRequiredError: string;
  invalidTabUrlError: (title: string) => string;
  untitledTab: string;
  statusSavedTabs: (count: number, name: string) => string;
  statusCreatedGroup: (name: string) => string;
  statusOpenedTabs: (count: number, name: string) => string;
  statusNoRestorable: string;
  statusGroupSaved: string;
  statusGroupDeleted: string;
  developerName: string;
  emailLabel: string;
  worksLabel: string;
}

const en: Translations = {
  subtitle: 'Local tab groups · Auto-saved',
  themeNames: {
    system: 'System',
    light: 'Light',
    dark: 'Dark',
  },
  themeTooltip: (theme) => `Theme: ${en.themeNames[theme]} (click to switch)`,
  switchLangLabel: 'Switch language to Arabic',
  langBadge: 'AR',
  saveOpenTabs: (count) => `Save Open Tabs (${count})`,
  newGroup: 'New Group',
  composerSaveLabel: (count) =>
    `Save ${count} open ${count === 1 ? 'tab' : 'tabs'}`,
  composerEmptyLabel: 'Create empty group',
  composerSavePlaceholder: 'Name (optional, auto-named if empty)',
  composerEmptyPlaceholder: 'Group name (e.g. Research)',
  saveBtn: 'Save',
  createBtn: 'Create',
  closeLabel: 'Close',
  noOpenTabsError: 'No web tabs open in this window to save.',
  emptyNameError: 'Please enter a group name.',
  searchPlaceholder: 'Search groups or links...',
  searchAriaLabel: 'Search saved groups',
  clearSearchLabel: 'Clear search',
  loadingGroups: 'Loading saved groups...',
  emptyTitle: 'No saved tab groups yet',
  emptyDescriptionPrefix: 'Click ',
  emptyDescriptionHighlight: 'Save Open Tabs',
  emptyDescriptionSuffix:
    ' to store your current session, or create a custom group to organize links.',
  noMatchesTitle: 'No matching groups',
  noMatchesDescription: (query) => `Nothing matched "${query}".`,
  autoBadge: 'Auto',
  tabCount: (count) => (count === 1 ? '1 tab' : `${count} tabs`),
  openBtn: 'Open',
  openAllTitle: 'Open all tabs in this group',
  editGroupLabel: 'Edit group',
  cancelEditLabel: 'Cancel editing group',
  deleteGroupLabel: 'Delete group',
  confirmDeleteBtn: 'Delete',
  cancelDeleteLabel: 'Cancel delete',
  noLinksYet: 'No links in this group yet.',
  addLinksBtn: 'Add links',
  groupNameLabel: 'Group Name',
  groupNamePlaceholder: 'Group name',
  linksCountLabel: (count) => `Links (${count})`,
  removeLinkLabel: 'Remove link',
  addLinkHeading: 'Add Link',
  urlPlaceholder: 'https://example.com',
  titleOptionalPlaceholder: 'Title (optional)',
  addBtn: 'Add',
  cancelBtn: 'Cancel',
  saveChangesBtn: 'Save Changes',
  invalidUrlError: 'Enter a valid URL (e.g. https://example.com)',
  groupNameRequiredError: 'Group name cannot be empty.',
  invalidTabUrlError: (title) => `Invalid URL for "${title}"`,
  untitledTab: 'Untitled',
  statusSavedTabs: (count, name) =>
    `Saved ${count} ${count === 1 ? 'tab' : 'tabs'} to "${name}"`,
  statusCreatedGroup: (name) => `Created group "${name}"`,
  statusOpenedTabs: (count, name) =>
    `Opened ${count} ${count === 1 ? 'tab' : 'tabs'} from "${name}"`,
  statusNoRestorable: 'No restorable links in this group',
  statusGroupSaved: 'Group saved',
  statusGroupDeleted: 'Group deleted',
  developerName: 'Hossam Hassan Majrashi',
  emailLabel: 'Email',
  worksLabel: 'Works',
};

const ar: Translations = {
  subtitle: 'مجموعات محلية · حفظ تلقائي',
  themeNames: {
    system: 'تلقائي',
    light: 'فاتح',
    dark: 'داكن',
  },
  themeTooltip: (theme) => `المظهر: ${ar.themeNames[theme]} (اضغط للتبديل)`,
  switchLangLabel: 'Switch language to English',
  langBadge: 'EN',
  saveOpenTabs: (count) => `حفظ التبويبات (${count})`,
  newGroup: 'مجموعة جديدة',
  composerSaveLabel: (count) =>
    count === 1
      ? 'حفظ تبويب واحد مفتوح'
      : `حفظ ${count} تبويبات مفتوحة`,
  composerEmptyLabel: 'إنشاء مجموعة فارغة',
  composerSavePlaceholder: 'اسم المجموعة (اختياري، يُسمّى تلقائياً)',
  composerEmptyPlaceholder: 'اسم المجموعة (مثلاً: عمل)',
  saveBtn: 'حفظ',
  createBtn: 'إنشاء',
  closeLabel: 'إغلاق',
  noOpenTabsError: 'لا توجد تبويبات ويب مفتوحة لحفظها.',
  emptyNameError: 'يرجى إدخال اسم المجموعة.',
  searchPlaceholder: 'ابحث في المجموعات أو الروابط...',
  searchAriaLabel: 'البحث في المجموعات المحفوظة',
  clearSearchLabel: 'مسح البحث',
  loadingGroups: 'جارٍ تحميل المجموعات...',
  emptyTitle: 'لا توجد مجموعات محفوظة بعد',
  emptyDescriptionPrefix: 'اضغط على ',
  emptyDescriptionHighlight: 'حفظ التبويبات',
  emptyDescriptionSuffix:
    ' لحفظ جلستك الحالية، أو أنشئ مجموعة مخصصة لتنظيم روابطك.',
  noMatchesTitle: 'لا توجد نتائج مطابقة',
  noMatchesDescription: (query) => `لم يتم العثور على نتائج لـ "${query}".`,
  autoBadge: 'تلقائي',
  tabCount: (count) =>
    count === 0
      ? '0 تبويبات'
      : count === 1
        ? 'تبويب واحد'
        : count === 2
          ? 'تبويبان'
          : count <= 10
            ? `${count} تبويبات`
            : `${count} تبويباً`,
  openBtn: 'فتح',
  openAllTitle: 'فتح جميع تبويبات هذه المجموعة',
  editGroupLabel: 'تعديل المجموعة',
  cancelEditLabel: 'إلغاء تعديل المجموعة',
  deleteGroupLabel: 'حذف المجموعة',
  confirmDeleteBtn: 'حذف',
  cancelDeleteLabel: 'إلغاء الحذف',
  noLinksYet: 'لا توجد روابط في هذه المجموعة بعد.',
  addLinksBtn: 'إضافة روابط',
  groupNameLabel: 'اسم المجموعة',
  groupNamePlaceholder: 'اسم المجموعة',
  linksCountLabel: (count) => `الروابط (${count})`,
  removeLinkLabel: 'إزالة الرابط',
  addLinkHeading: 'إضافة رابط',
  urlPlaceholder: 'https://example.com',
  titleOptionalPlaceholder: 'العنوان (اختياري)',
  addBtn: 'إضافة',
  cancelBtn: 'إلغاء',
  saveChangesBtn: 'حفظ التعديلات',
  invalidUrlError: 'أدخل رابطاً صحيحاً (مثل https://example.com)',
  groupNameRequiredError: 'لا يمكن ترك اسم المجموعة فارغاً.',
  invalidTabUrlError: (title) => `رابط غير صالح لـ "${title}"`,
  untitledTab: 'بدون عنوان',
  statusSavedTabs: (count, name) =>
    `تم حفظ ${count} ${count === 1 ? 'تبويب' : 'تبويبات'} في "${name}"`,
  statusCreatedGroup: (name) => `تم إنشاء مجموعة "${name}"`,
  statusOpenedTabs: (count, name) =>
    `تم فتح ${count} ${count === 1 ? 'تبويب' : 'تبويبات'} من "${name}"`,
  statusNoRestorable: 'لا توجد روابط صالحة للفتح في هذه المجموعة',
  statusGroupSaved: 'تم حفظ التعديلات',
  statusGroupDeleted: 'تم حذف المجموعة',
  developerName: 'حسام حسن مجرشي',
  emailLabel: 'البريد',
  worksLabel: 'الموقع',
};

const DICTIONARIES: Record<Language, Translations> = { en, ar };

export function getTranslations(language: Language): Translations {
  return DICTIONARIES[language];
}
