import { useCallback, useEffect, useState } from 'react';
import type { ThemePreference } from '@/src/types/tabkeep';
import { loadTheme, saveTheme } from '@/src/lib/storage';

function resolveIsDark(pref: ThemePreference): boolean {
  if (pref === 'dark') return true;
  if (pref === 'light') return false;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
}

export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>('system');

  useEffect(() => {
    let active = true;
    loadTheme().then((saved) => {
      if (active) setPreference(saved);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const applyClass = () => {
      const isDark = resolveIsDark(preference);
      document.documentElement.classList.toggle('dark', isDark);
      document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    };

    applyClass();

    if (preference !== 'system' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', applyClass);
    return () => media.removeEventListener('change', applyClass);
  }, [preference]);

  const cycleTheme = useCallback(async () => {
    const order: ThemePreference[] = ['system', 'light', 'dark'];
    const next = order[(order.indexOf(preference) + 1) % order.length] ?? 'system';
    setPreference(next);
    await saveTheme(next);
  }, [preference]);

  return { preference, cycleTheme };
}
