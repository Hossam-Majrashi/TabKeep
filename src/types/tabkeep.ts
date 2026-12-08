export interface SavedTab {
  id: string;
  title: string;
  url: string;
  favIconUrl?: string;
}

export type TabGroupSource = 'manual' | 'auto';

export interface TabGroup {
  id: string;
  name: string;
  tabs: SavedTab[];
  createdAt: number;
  updatedAt: number;
  source?: TabGroupSource;
}

export interface LiveSessionSnapshot {
  bootId: string;
  updatedAt: number;
  tabs: SavedTab[];
}

export type ThemePreference = 'system' | 'light' | 'dark';

export type Language = 'en' | 'ar';
