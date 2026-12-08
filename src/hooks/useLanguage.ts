import { useCallback, useEffect, useState } from 'react';
import type { Language } from '@/src/types/tabkeep';
import {
  detectDefaultLanguage,
  loadLanguage,
  saveLanguage,
} from '@/src/lib/storage';

export function useLanguage() {
  const [language, setLanguage] = useState<Language>(detectDefaultLanguage);

  useEffect(() => {
    let active = true;
    loadLanguage().then((saved) => {
      if (active) setLanguage(saved);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const isRtl = language === 'ar';
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [language]);

  const toggleLanguage = useCallback(async () => {
    const next: Language = language === 'en' ? 'ar' : 'en';
    setLanguage(next);
    await saveLanguage(next);
  }, [language]);

  return {
    language,
    isRtl: language === 'ar',
    toggleLanguage,
  };
}
