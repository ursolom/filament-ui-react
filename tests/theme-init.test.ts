/** Pre-paint theme init: system default respects OS, stored explicit choice wins. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { THEME_INIT_SCRIPT, themeInitScript } from '../src/tokens/theme';

function run(stored: string | null, systemDark: boolean) {
  document.documentElement.className = '';
  delete document.documentElement.dataset.themeMode;
  if (stored) localStorage.setItem('filament:theme:mode', stored);
  else localStorage.removeItem('filament:theme:mode');
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: systemDark, media: q, addEventListener() {}, removeEventListener() {} }));
  // eslint-disable-next-line no-eval
  eval(THEME_INIT_SCRIPT);
  return document.documentElement;
}

afterEach(() => vi.unstubAllGlobals());

describe('theme init script', () => {
  it('defaults system: OS dark before paint (no menu-open flip)', () => {
    const el = run(null, true);
    expect(el.classList.contains('dark')).toBe(true);
    expect(el.dataset.themeMode).toBe('system');
  });
  it('honours stored dark before paint', () => {
    expect(run('dark', false).classList.contains('dark')).toBe(true);
  });
  it('system follows OS', () => {
    expect(run('system', true).classList.contains('dark')).toBe(true);
    expect(run('system', false).classList.contains('dark')).toBe(false);
  });
  it('invalid stored value falls back to default', () => {
    expect(run('bogus', true).dataset.themeMode).toBe('system');
    expect(themeInitScript('system')).toContain("m='system'");
  });
});
