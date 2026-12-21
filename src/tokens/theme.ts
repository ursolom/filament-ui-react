/**
 * Theme & Dark Mode Helpers — DARK_MODE.md §1 & §4
 *
 * Parity key: localStorage['filament:theme:mode']
 * Default mode: 'system' (TOKEN-DEFAULT-THEME-MODE — HasTheme.php#L22)
 * Default theme variant: 'demo' (Blue primary, Albert Sans; 'production' Amber/Inter alternate)
 */

export type ThemeVariant = 'demo' | 'production';
export type ThemeMode = 'system' | 'light' | 'dark';
export type TextDirection = 'ltr' | 'rtl';

/** VERIFIED — SOURCE CONFIRMED (base.blade.php#L111) */
export const THEME_MODE_STORAGE_KEY = 'filament:theme:mode';

export function readStoredThemeMode(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_MODE_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') {
      return raw;
    }
  } catch {
    // Storage unavailable — fall back to documented default 'system'
  }
  return 'system';
}

export function resolveIsDark(mode: ThemeMode): boolean {
  if (mode === 'dark') {
    return true;
  }
  if (mode === 'light') {
    return false;
  }
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

export function applyThemeMode(mode: ThemeMode, persist = true): boolean {
  const isDark = resolveIsDark(mode);
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }
  if (persist) {
    try {
      window.localStorage.setItem(THEME_MODE_STORAGE_KEY, mode);
    } catch {
      // Storage unavailable — visual class still updated
    }
  }
  return isDark;
}

export function applyThemeVariant(variant: ThemeVariant): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', variant);
  }
}

export function applyTextDirection(dir: TextDirection): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('dir', dir);
  }
}
