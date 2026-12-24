/**
 * Regression (2026-12-24): stored collapsed sidebar + dark theme
 * caused React #418 on hydration; recovery wiped the pre-paint
 * dark class, dashboard opened light, opening user menu flipped
 * dark, refresh reverted. Root cause: localStorage/matchMedia
 * read in useState initializers (client first render != SSR).
 * Also: apiSync diffed a reloaded store against the pre-reload
 * baseline, PATCHing every record incl. cross-tenant team_2
 * (PATCH 404 -> POST 409, retrying forever).
 */
import { readFileSync } from 'node:fs';
import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeControls } from '../src/layout/ThemeControls';
import { createApiClient } from '../src/state/apiSync';
import { COLLECTION_NAMES } from '../src/state/types';
import type { Store } from '../src/state/store';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = '';
});
afterEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
});

describe('hydration-safe initial state', () => {
  it('ThemeControls hydrates stored dark without mismatch and keeps dark', async () => {
    const html = renderToString(<ThemeControls labeled />);
    localStorage.setItem('filament:theme:mode', 'dark');
    document.documentElement.classList.add('dark');
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.appendChild(container);
    const errors: unknown[] = [];
    const spy = vi.spyOn(console, 'error').mockImplementation((...a) => errors.push(a));
    let root: ReturnType<typeof hydrateRoot> | undefined;
    await act(async () => {
      root = hydrateRoot(container, <ThemeControls labeled />);
    });
    spy.mockRestore();
    expect(errors.flat().join(' ')).not.toMatch(/418|hydrat/i);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    const dark = container.querySelector('[aria-label="Dark theme"]');
    expect(dark?.getAttribute('aria-pressed')).toBe('true');
    await act(async () => root?.unmount());
  });

  it('shell/group/router do not read storage/media in initializers', () => {
    for (const file of [
      'src/layout/AppShell.tsx',
      'src/layout/ThemeControls.tsx',
      'src/layout/router.ts',
      'src/components/navigation/SidebarNavigationGroup.tsx',
      'src/components/navigation/SubNavigation.tsx',
      'src/components/panels/CustomPage.tsx',
    ]) {
      const src = readFileSync(file, 'utf8');
      expect(src, file).not.toMatch(/useState[^(]*\(\(\) =>\s*typeof window/);
      expect(src, file).not.toMatch(/useState[^(]*\(\(\) =>[^)]*localStorage/);
    }
  });
});

function fakeStore(teams: Record<string, unknown>) {
  const entities = Object.fromEntries(
    COLLECTION_NAMES.map((n) => [n, n === 'teams' ? teams : {}]),
  );
  const state = { entities, databaseNotifications: {} };
  const listeners = new Set<() => void>();
  return {
    state,
    store: {
      getState: () => state,
      subscribe: (fn: () => void) => {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
    } as unknown as Store,
    emit: () => listeners.forEach((fn) => fn()),
  };
}

describe('apiSync baseline + cross-tenant conflict', () => {
  it('resetBaseline after reload sends no mutations', async () => {
    const { state, store } = fakeStore({
      team_2: { id: 'team_2', name: 'Team 2', createdAt: 'a' },
    });
    const fetchFn = vi.fn(async () => new Response('{}', { status: 200 }));
    const client = createApiClient(store, { fetchFn: fetchFn as never, debounceMs: 1 });
    // External reload rebuilds seed with new timestamps.
    (state.entities.teams as Record<string, unknown>).team_2 = {
      id: 'team_2', name: 'Team 2', createdAt: 'b',
    };
    client.resetBaseline();
    await client.flushMutations();
    expect(fetchFn).not.toHaveBeenCalled();
    client.stop();
  });

  it('PATCH 404 -> POST 409 (other tenant) settles, no retry loop', async () => {
    const { state, store } = fakeStore({
      team_2: { id: 'team_2', name: 'Team 2', createdAt: 'a' },
    });
    const statuses = [404, 409];
    const fetchFn = vi.fn(async () =>
      new Response('{}', { status: statuses.shift() ?? 200 }),
    );
    const client = createApiClient(store, { fetchFn: fetchFn as never, debounceMs: 1 });
    (state.entities.teams as Record<string, unknown>).team_2 = {
      id: 'team_2', name: 'Team 2', createdAt: 'b',
    };
    await client.flushMutations();
    expect(fetchFn).toHaveBeenCalledTimes(2);
    // Second flush: marked synced, nothing resent.
    await client.flushMutations();
    expect(fetchFn).toHaveBeenCalledTimes(2);
    client.stop();
  });
});
