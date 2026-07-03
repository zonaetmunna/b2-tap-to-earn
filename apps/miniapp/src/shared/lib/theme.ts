import { tg } from '@/shared/lib/telegram';

export type ThemeMode = 'system' | 'light' | 'dark';

const KEY = 'tap_theme_mode';

export function getThemeMode(): ThemeMode {
  const v = localStorage.getItem(KEY);
  return v === 'light' || v === 'dark' ? v : 'system';
}

export function setThemeMode(mode: ThemeMode): void {
  if (mode === 'system') localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, mode);
}

export function systemPrefersDark(): boolean {
  if (tg) return tg.colorScheme === 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveDark(mode: ThemeMode = getThemeMode()): boolean {
  return mode === 'system' ? systemPrefersDark() : mode === 'dark';
}

/** Toggle the `.dark` class the shadcn tokens key off, for the current mode. */
export function applyTheme(): void {
  document.documentElement.classList.toggle('dark', resolveDark());
}
