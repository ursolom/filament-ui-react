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
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

/**
 * Run a route change inside a View Transition when Smooth is on
 * and the browser supports it; otherwise run it immediately
 * (Classic / reduced-motion / unsupported = unchanged behaviour).
 */
export function withPageTransition(update: () => void): void {
  const doc = document as ViewTransitionDocument;
  if (!isSmoothActive() || typeof doc.startViewTransition !== 'function') {
    update();
    return;
  }
  doc.startViewTransition(update);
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
