/**
 * Theme & Dark Mode Helpers — DARK_MODE.md §1 & §4
 *
 * Parity key: localStorage['filament:theme:mode']
 * Default mode: 'light' (official demo walk; stored choice wins)
 * Default theme variant: 'production' (Amber primary, Zinc gray,
 * Inter). 'demo' (Blue primary, Albert Sans) is the Demo admin
 * panel's explicit override — a consumer importing defaults gets
 * production Filament, never Demo branding.
 */

export type ThemeVariant = 'demo' | 'production';

/** Production is the package default; demo is opt-in per panel. */
export const DEFAULT_THEME_VARIANT: ThemeVariant = 'production';
export type ThemeMode = 'system' | 'light' | 'dark';
export type TextDirection = 'ltr' | 'rtl';

/** VERIFIED — SOURCE CONFIRMED (base.blade.php#L111) */
export const THEME_MODE_STORAGE_KEY = 'filament:theme:mode';

export function readStoredThemeMode(fallback: ThemeMode = 'light'): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_MODE_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') {
      return raw;
    }
  } catch {
    // Storage unavailable — fall back to the default mode.
  }
  return fallback;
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
    document.documentElement.dataset.themeMode = mode;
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

export function applyThemeVariant(
  variant: ThemeVariant = DEFAULT_THEME_VARIANT,
): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', variant);
  }
}

/**
 * Pre-paint theme init: inline this in <head> (before CSS paint /
 * hydration) so the stored mode — or the official light default —
 * is applied on first paint. 'system' is honoured only when the
 * user explicitly chose it; opening the user menu must never be
 * what flips the page dark. Sets data-theme-mode for React to
 * read back without a mismatch.
 */
export function themeInitScript(defaultMode: ThemeMode = 'light'): string {
  return `(function(){try{var m=localStorage.getItem('${THEME_MODE_STORAGE_KEY}');if(m!=='light'&&m!=='dark'&&m!=='system')m='${defaultMode}';var d=m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var e=document.documentElement;e.classList.toggle('dark',d);e.style.colorScheme=d?'dark':'light';e.dataset.themeMode=m;}catch(_){}})();`;
}

export const THEME_INIT_SCRIPT = themeInitScript('light');

export function applyTextDirection(dir: TextDirection): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('dir', dir);
  }
}
