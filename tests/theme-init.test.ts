/** Pre-paint theme init: official light default, stored choice
 *  wins, system only when explicitly chosen. */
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
  it('defaults light even when OS is dark (no menu-open flip)', () => {
    const el = run(null, true);
    expect(el.classList.contains('dark')).toBe(false);
    expect(el.dataset.themeMode).toBe('light');
  });
  it('honours stored dark before paint', () => {
    expect(run('dark', false).classList.contains('dark')).toBe(true);
  });
  it('system follows OS only when explicitly stored', () => {
    expect(run('system', true).classList.contains('dark')).toBe(true);
    expect(run('system', false).classList.contains('dark')).toBe(false);
  });
  it('invalid stored value falls back to default', () => {
    expect(run('bogus', true).dataset.themeMode).toBe('light');
    expect(themeInitScript('system')).toContain("m='system'");
  });
});
