/**
 * Motion modes — Classic vs Smooth (user request, 2026-12-21).
 *
 * Classic (default): the pixel-parity Filament behaviour, byte-
 * identical. Nothing in this module runs and no rule in
 * motion.css matches, because every smooth rule is scoped under
 * `html[data-motion='smooth']`.
 *
 * Smooth (وضع سلس): everything animated — page transitions via
 * the View Transitions API, sliding tab/sidebar indicators
 * (FLIP + WAAPI), modal/dropdown/toast enter-exit, table rows,
 * skeleton shimmer, input focus/caret, button press, group
 * expand, chart draw-in. Implemented with pure CSS + WAAPI +
 * View Transitions: framer-motion (~35-50 kB gzip) and GSAP
 * (~25 kB gzip) were evaluated and rejected — the same effects
 * cost ~0 kB JS here and no layout shift (transform/opacity
 * only). See docs/ARCHITECTURE.md § Motion modes.
 *
 * Persisted in localStorage['filament:motion:mode'].
 * prefers-reduced-motion always wins: smooth is disabled.
 */

import { useCallback, useEffect, useState } from 'react';

export type MotionMode = 'classic' | 'smooth';

export const MOTION_STORAGE_KEY = 'filament:motion:mode';
const MOTION_EVENT = 'filament:motion-change';

export function readStoredMotionMode(): MotionMode {
  try {
    return window.localStorage.getItem(MOTION_STORAGE_KEY) === 'smooth'
      ? 'smooth'
      : 'classic';
  } catch {
    return 'classic';
  }
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Smooth is only ever active when chosen AND motion is allowed. */
export function isSmoothActive(): boolean {
  return (
    typeof document !== 'undefined' &&
    document.documentElement.dataset.motion === 'smooth' &&
    !prefersReducedMotion()
  );
}

export function applyMotionMode(mode: MotionMode, persist = true): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.motion = mode;
  }
  if (persist) {
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, mode);
    } catch {
      // Storage unavailable — visual mode still applied.
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MOTION_EVENT, { detail: mode }));
  }
}

/** React binding: current mode + setter, synced across toggles. */
export function useMotionMode(): [MotionMode, (mode: MotionMode) => void] {
  const [mode, setMode] = useState<MotionMode>(() =>
    typeof window !== 'undefined' ? readStoredMotionMode() : 'classic',
  );

  useEffect(() => {
    applyMotionMode(readStoredMotionMode(), false);
    const onChange = (event: Event) => {
      setMode((event as CustomEvent<MotionMode>).detail);
    };
    window.addEventListener(MOTION_EVENT, onChange);
    return () => window.removeEventListener(MOTION_EVENT, onChange);
  }, []);

  const update = useCallback((next: MotionMode) => {
    applyMotionMode(next);
    setMode(next);
  }, []);

  return [mode, update];
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (
    update: (() => void) | { update: () => void; types?: string[] },
  ) => { finished: Promise<void> };
};

export type NavDirection = 'forward' | 'back' | 'sibling';

const RECORD_ACTION_SEGMENTS = new Set(['create', 'edit', 'view']);

function pathSegments(path: string): string[] {
  return path.split('?')[0].split('/').filter(Boolean);
}

function isRecordPage(path: string): boolean {
  const segments = pathSegments(path);
  const last = segments[segments.length - 1];
  if (!last) return false;
  if (RECORD_ACTION_SEGMENTS.has(last)) return true;
  // View page: /{panel}/{group}/{resource}/{id} — an id-like tail
  // (numeric or long token) under a resource list.
  return segments.length >= 4 && (/^\d+$/.test(last) || /^[0-9a-f-]{16,}$/i.test(last));
}

/**
 * Mobile-app navigation direction (Smooth mode). Pure — tested.
 * - popstate / explicit back: 'back'
 * - list -> create/edit/view record page: 'forward'
 * - record page -> its list/parent: 'back'
 * - sidebar siblings, dashboards, auth: 'sibling' (crossfade+rise)
 */
export function navDirection(
  from: string,
  to: string,
  options: { pop?: boolean } = {},
): NavDirection {
  if (from === to) return 'sibling';
  if (options.pop) return 'back';
  const fromRecord = isRecordPage(from);
  const toRecord = isRecordPage(to);
  if (toRecord && !fromRecord) return 'forward';
  if (fromRecord && !toRecord) return 'back';
  const fromSegs = pathSegments(from);
  const toSegs = pathSegments(to);
  const isPrefix = (a: string[], b: string[]) =>
    a.length < b.length && a.every((seg, i) => seg === b[i]);
  if (fromRecord && toRecord) {
    if (isPrefix(toSegs, fromSegs)) return 'back';
    if (isPrefix(fromSegs, toSegs)) return 'forward';
  }
  return 'sibling';
}

/**
 * Run a route change inside a View Transition when Smooth is on
 * and the browser supports it; otherwise run it immediately
 * (Classic / reduced-motion / unsupported = unchanged behaviour).
 * Directional: forward slides in from the inline-end while the old
 * page parallaxes toward the inline-start (mobile-app style);
 * back reverses; sibling crossfades with a rise. RTL mirrors via
 * CSS. Without View Transitions, WAAPI slides the new main in.
 */
export function withPageTransition(
  update: () => void,
  direction: NavDirection = 'sibling',
): void {
  const doc = document as ViewTransitionDocument;
  if (!isSmoothActive()) {
    update();
    return;
  }
  if (typeof doc.startViewTransition !== 'function') {
    update();
    animateMainIn(direction);
    return;
  }
  const root = document.documentElement;
  root.dataset.navDirection = direction;
  let transition: { finished: Promise<void> };
  try {
    transition = doc.startViewTransition({
      update,
      types: [`fi-nav-${direction}`],
    });
  } catch {
    transition = doc.startViewTransition(update);
  }
  transition.finished
    .catch(() => {})
    .finally(() => {
      if (root.dataset.navDirection === direction) {
        delete root.dataset.navDirection;
      }
    });
}

function animateMainIn(direction: NavDirection): void {
  const main = document.querySelector<HTMLElement>(
    '#fi-main-content, .fi-layout-main-ctn main, main',
  );
  if (!main || typeof main.animate !== 'function') return;
  const rtl = document.documentElement.dir === 'rtl';
  const sign = direction === 'forward' ? 1 : direction === 'back' ? -1 : 0;
  const x = sign * (rtl ? -1 : 1) * 48;
  main.animate(
    [
      { opacity: 0, transform: `translateX(${x}px) scale(0.995)` },
      { opacity: 1, transform: 'translateX(0) scale(1)' },
    ],
    { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  );
}

/**
 * Theme light/dark circular reveal from the toggle button
 * (Smooth only): the new theme expands as a clip-path circle
 * from the button centre. Classic/reduced-motion: instant.
 */
export function withThemeTransition(
  update: () => void,
  origin?: { x: number; y: number },
): void {
  const doc = document as ViewTransitionDocument;
  if (!isSmoothActive() || typeof doc.startViewTransition !== 'function') {
    update();
    return;
  }
  const root = document.documentElement;
  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );
  root.style.setProperty('--fi-theme-x', `${x}px`);
  root.style.setProperty('--fi-theme-y', `${y}px`);
  root.style.setProperty('--fi-theme-r', `${radius}px`);
  root.dataset.themeTransition = 'circle';
  const transition = doc.startViewTransition(update);
  transition.finished
    .catch(() => {})
    .finally(() => {
      delete root.dataset.themeTransition;
    });
}

/**
 * Shared-element morph: clicking a table row / record card names
 * its title (and image/avatar) as view-transition elements so
 * they morph into the edit/view page header. The header heading
 * carries the same name in motion.css; on row click we suppress
 * the current page's heading name to keep names unique in the
 * old snapshot. Capture phase: runs before React navigation.
 */
export function initSharedElementMorph(): () => void {
  if (typeof document === 'undefined') return () => {};
  const onClick = (event: MouseEvent) => {
    if (!isSmoothActive()) return;
    const target = event.target as Element;
    if (target.closest('button, input, select, textarea, label')) return;
    const row = target.closest('.fi-ta-row, .fi-ta-record-card');
    if (!row) return;
    const heading = document.querySelector<HTMLElement>(
      '.fi-layout-header-heading, .fi-page-heading',
    );
    if (heading) heading.style.viewTransitionName = 'none';
    const title =
      row.querySelector<HTMLElement>('[data-shared-title]') ??
      row.querySelector<HTMLElement>('a, .fi-ta-text, td span, td');
    if (title) title.style.viewTransitionName = 'fi-shared-record';
    const media = row.querySelector<HTMLElement>('img');
    if (media) media.style.viewTransitionName = 'fi-shared-media';
    window.setTimeout(() => {
      if (heading) heading.style.viewTransitionName = '';
      if (title) title.style.viewTransitionName = '';
      if (media) media.style.viewTransitionName = '';
    }, 900);
  };
  document.addEventListener('click', onClick, true);
  return () => document.removeEventListener('click', onClick, true);
}

/**
 * Sliding active indicator for tabs and sidebar nav (FLIP).
 * On click we remember the currently-active item's box, then on
 * the next frame animate a temporary pill from the old box to
 * the newly-active item's box with WAAPI. Transform-only, so no
 * layout shift; RTL-safe because rects are physical.
 * Returns a cleanup function. No-op outside Smooth mode.
 */
export function initSlidingIndicators(): () => void {
  if (typeof document === 'undefined') return () => {};
  const ITEM = '.fi-tabs-item, .fi-sidebar-item-main, .fi-sub-navigation-item';
  let pending: { from: DOMRect; container: Element } | null = null;

  const onClick = (event: MouseEvent) => {
    if (!isSmoothActive()) return;
    const target = (event.target as Element).closest?.(ITEM);
    if (!target) return;
    const container =
      target.closest('.fi-tabs, .fi-sidebar, .fi-sub-navigation') ??
      target.parentElement;
    if (!container) return;
    const active = container.querySelector(
      '.fi-tabs-item.fi-active, .fi-sidebar-item.fi-active .fi-sidebar-item-main, .fi-sub-navigation-item.fi-active',
    );
    if (active && active !== target) {
      pending = { from: active.getBoundingClientRect(), container };
      requestAnimationFrame(() => {
        if (!pending) return;
        const { from } = pending;
        pending = null;
        const next = container.querySelector(
          '.fi-tabs-item.fi-active, .fi-sidebar-item.fi-active .fi-sidebar-item-main, .fi-sub-navigation-item.fi-active',
        );
        if (!next || typeof next.animate !== 'function') return;
        const to = next.getBoundingClientRect();
        const dx = from.left - to.left;
        const dy = from.top - to.top;
        if (dx === 0 && dy === 0) return;
        next.animate(
          [
            { transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width}, ${from.height / to.height})` },
            { transform: 'translate(0, 0) scale(1, 1)' },
          ],
          { duration: 320, easing: 'cubic-bezier(0.22, 1.2, 0.36, 1)' },
        );
      });
    }
  };

  document.addEventListener('click', onClick, true);
  return () => document.removeEventListener('click', onClick, true);
}
