/**
 * Theme persistence across reload/open (2026-12-23): dark chosen
 * anywhere must survive a reload; light is only the no-stored-
 * choice default. Regression: SimpleThemeSwitcher (login/auth
 * header) never persisted its click, so dark reverted to light
 * on reload, and mounted switchers never followed choices made
 * by another switcher/tab.
 */
import { readFileSync } from 'node:fs';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SimpleThemeSwitcher } from '../src/components/panels/CustomPage';
import { ThemeControls } from '../src/layout/ThemeControls';
import {
  THEME_INIT_SCRIPT,
  THEME_MODE_STORAGE_KEY,
} from '../src/tokens/theme';

const KEY = 'filament:theme:mode';

function resetPage() {
  localStorage.clear();
  document.documentElement.className = '';
  document.documentElement.removeAttribute('style');
  delete document.documentElement.dataset.themeMode;
}

/** Simulate a fresh page load: pre-paint init, then React mount. */
function simulateReload() {
  document.documentElement.className = '';
  document.documentElement.removeAttribute('style');
  delete document.documentElement.dataset.themeMode;
  // eslint-disable-next-line no-eval
  eval(THEME_INIT_SCRIPT);
}

beforeEach(resetPage);
afterEach(resetPage);

describe('theme persistence', () => {
  it('storage key is the shared package/demo/docs key', () => {
    expect(THEME_MODE_STORAGE_KEY).toBe(KEY);
    expect(THEME_INIT_SCRIPT).toContain(`localStorage.getItem('${KEY}')`);
  });

  it('SimpleThemeSwitcher dark click persists and survives reload', async () => {
    const user = userEvent.setup();
    const first = render(<SimpleThemeSwitcher />);
    await user.click(screen.getByRole('button', { name: 'Dark theme' }));
    expect(localStorage.getItem(KEY)).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    first.unmount();

    simulateReload();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.dataset.themeMode).toBe('dark');
    render(<SimpleThemeSwitcher />);
    expect(screen.getByRole('button', { name: 'Dark theme' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('ThemeControls explicit light/system choices persist verbatim', async () => {
    const user = userEvent.setup();
    localStorage.setItem(KEY, 'dark');
    simulateReload();
    const view = render(<ThemeControls labeled />);
    await user.click(screen.getByRole('button', { name: 'Light theme' }));
    expect(localStorage.getItem(KEY)).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    await user.click(screen.getByRole('button', { name: 'System theme' }));
    expect(localStorage.getItem(KEY)).toBe('system');
    view.unmount();

    simulateReload();
    // Stored 'system' is honoured as system, not flattened to the
    // resolved light/dark value.
    expect(document.documentElement.dataset.themeMode).toBe('system');
    render(<ThemeControls labeled />);
    expect(
      screen.getByRole('button', { name: 'System theme' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('no stored choice: defaults light and mount writes nothing', () => {
    simulateReload();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    render(
      <>
        <ThemeControls labeled />
        <SimpleThemeSwitcher />
      </>,
    );
    // Mount sync must never persist the default over a choice the
    // user is about to make (or made in another tab meanwhile).
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('a second mounted switcher follows an explicit choice', async () => {
    const user = userEvent.setup();
    render(
      <>
        <div data-testid="menu">
          <ThemeControls labeled />
        </div>
        <SimpleThemeSwitcher />
      </>,
    );
    const darkButtons = screen.getAllByRole('button', { name: 'Dark theme' });
    await user.click(darkButtons[0]);
    for (const button of screen.getAllByRole('button', {
      name: 'Dark theme',
    })) {
      expect(button).toHaveAttribute('aria-pressed', 'true');
    }
    expect(localStorage.getItem(KEY)).toBe('dark');
  });

  it('follows a choice made in another tab (storage event)', () => {
    render(<ThemeControls labeled />);
    act(() => {
      localStorage.setItem(KEY, 'dark');
      window.dispatchEvent(
        new StorageEvent('storage', { key: KEY, newValue: 'dark' }),
      );
    });
    expect(screen.getByRole('button', { name: 'Dark theme' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('docs root layout inlines the pre-paint init script', () => {
    const layout = readFileSync('app/layout.tsx', 'utf8');
    expect(layout).toContain('THEME_INIT_SCRIPT');
    expect(layout).toContain('suppressHydrationWarning');
    // Script sits in <head>, before <body> content can paint.
    expect(layout.indexOf('<head>')).toBeLessThan(
      layout.indexOf('THEME_INIT_SCRIPT', layout.indexOf('<head>')),
    );
    expect(layout.indexOf('</head>')).toBeLessThan(layout.indexOf('<body>'));
  });
});
