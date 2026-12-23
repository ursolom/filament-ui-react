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

/**
 * Broadcast on every explicit (persisted) mode choice so every
 * mounted switcher — user menu, auth header, docs topbar — stays
 * in sync. Without it a switcher mounted before the choice kept
 * its stale mode in state and could re-apply light over dark.
 * Cross-tab sync rides the native `storage` event (see
 * subscribeThemeMode).
 */
export const THEME_MODE_CHANGE_EVENT = 'filament:theme-mode-change';

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function readStoredThemeMode(fallback: ThemeMode = 'light'): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_MODE_STORAGE_KEY);
    if (isThemeMode(raw)) {
      return raw;
    }
  } catch {
    // Storage unavailable — fall back to the default mode.
  }
  return fallback;
}

/**
 * Follow explicit theme choices made elsewhere: another switcher
 * in this tab (custom event) or another tab (`storage` event).
 * The listener receives the new mode; applying it must not
 * persist again (applyThemeMode(mode, false)) or tabs would
 * ping-pong writes. Returns an unsubscribe function.
 */
export function subscribeThemeMode(
  listener: (mode: ThemeMode) => void,
  fallback: ThemeMode = 'light',
): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const onChange = (event: Event) => {
    const mode = (event as CustomEvent<unknown>).detail;
    if (isThemeMode(mode)) {
      listener(mode);
    }
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== THEME_MODE_STORAGE_KEY) {
      return;
    }
    listener(readStoredThemeMode(fallback));
  };
  window.addEventListener(THEME_MODE_CHANGE_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(THEME_MODE_CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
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
    // Explicit choice: sync every other mounted switcher in this
    // tab, even if the storage write above failed.
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(THEME_MODE_CHANGE_EVENT, { detail: mode }),
      );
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
 * read back without a mismatch. Read-only: the default is never
 * written to storage, so it can never overwrite (or masquerade
 * as) an explicit choice on a later load. The host <html> needs
 * suppressHydrationWarning so hydration keeps the class/style
 * this script set before paint.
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
