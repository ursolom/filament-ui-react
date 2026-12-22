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
    // Another tab toggling the mode writes localStorage; without
    // this listener this tab kept showing/using the stale mode
    // until reload.
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== MOTION_STORAGE_KEY) return;
      applyMotionMode(readStoredMotionMode(), false);
    };
    window.addEventListener(MOTION_EVENT, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(MOTION_EVENT, onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const update = useCallback((next: MotionMode) => {
    applyMotionMode(next);
    setMode(next);
  }, []);

  return [mode, update];
}

/** Live prefers-reduced-motion, for toggle UI that must explain
 * why Smooth is chosen but not actually animating. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() =>
    prefersReducedMotion(),
  );
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(media.matches);
    onChange();
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, []);
  return reduced;
}

type ViewTransition = {
  finished: Promise<void>;
  ready?: Promise<void>;
  updateCallbackDone?: Promise<void>;
};

type ViewTransitionDocument = Document & {
  startViewTransition?: (
    update: (() => void) | { update: () => void; types?: string[] },
  ) => ViewTransition;
};

export type NavDirection = 'forward' | 'back' | 'sibling';

const RECORD_ACTION_SEGMENTS = new Set(['create', 'edit', 'view']);

function pathSegments(path: string): string[] {
  return path.split(/[?#]/)[0].split('/').filter(Boolean);
}

function isRecordPage(path: string): boolean {
  const segments = pathSegments(path);
  const last = segments[segments.length - 1];
  if (!last) return false;
  if (RECORD_ACTION_SEGMENTS.has(last)) return true;
  // View page: /{panel}/{group}/{resource}/{id} — an id-like tail
  // (numeric or long token) under a resource list.
  return (
    segments.length >= 4 &&
    (/^\d+$/.test(last) ||
      /^[0-9a-f-]{16,}$/i.test(last) ||
      // ULID / cuid / nanoid-style opaque ids (a 20+ char single
      // token is not a resource slug in this route scheme).
      /^[0-9a-z_-]{20,}$/i.test(last))
  );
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
 * Monotonic token for the transition that currently owns the
 * html[data-nav-direction] / [data-theme-transition] attributes.
 * Rapid navigation used to let the first transition's cleanup
 * delete the second transition's direction mid-flight (same
 * direction = the equality check passed), flipping it to the
 * default root animation.
 */
let transitionToken = 0;

/**
 * Duplicate view-transition-names make the browser skip the
 * whole transition. Two headings (layout header + page heading)
 * or a leftover shared-element name can produce duplicates, so
 * suppress extras for the duration and restore them after.
 * Returns a restore function.
 */
function dedupeViewTransitionNames(): () => void {
  const named = new Map<string, HTMLElement[]>();
  const collect = (selector: string, name: string) => {
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      const list = named.get(name) ?? [];
      list.push(el);
      named.set(name, list);
    });
  };
  collect('#fi-main-content', 'fi-main');
  collect('.fi-layout-header-heading, .fi-page-heading', 'fi-shared-record');
  const suppressed: { el: HTMLElement; previous: string }[] = [];
  named.forEach((elements) => {
    elements.slice(1).forEach((el) => {
      suppressed.push({ el, previous: el.style.viewTransitionName });
      el.style.viewTransitionName = 'none';
    });
  });
  return () => {
    suppressed.forEach(({ el, previous }) => {
      el.style.viewTransitionName = previous;
    });
  };
}

function settleTransition(
  transition: ViewTransition,
  cleanup: () => void,
): void {
  // A skipped/interrupted transition rejects ready and
  // updateCallbackDone as well as finished; catching only
  // finished left unhandled AbortError rejections in console.
  transition.ready?.catch(() => {});
  transition.updateCallbackDone?.catch(() => {});
  transition.finished
    .catch(() => {})
    .finally(cleanup);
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
  const token = ++transitionToken;
  delete root.dataset.themeTransition;
  root.dataset.navDirection = direction;
  const restoreNames = dedupeViewTransitionNames();
  let ran = false;
  const runOnce = () => {
    if (ran) return;
    ran = true;
    update();
  };
  let transition: ViewTransition;
  try {
    transition = doc.startViewTransition({
      update: runOnce,
      types: [`fi-nav-${direction}`],
    });
  } catch {
    // Older engines reject the dictionary form. Only retry when
    // the update has not run yet, or navigation would run twice.
    if (ran) {
      restoreNames();
      return;
    }
    try {
      transition = doc.startViewTransition(runOnce);
    } catch {
      // Transition machinery unavailable: navigate instantly
      // rather than leaving the user on the old page.
      delete root.dataset.navDirection;
      restoreNames();
      runOnce();
      return;
    }
  }
  settleTransition(transition, () => {
    restoreNames();
    if (token === transitionToken) {
      delete root.dataset.navDirection;
    }
  });
}

function animateMainIn(direction: NavDirection): void {
  const main = document.querySelector<HTMLElement>(
    '#fi-main-content, .fi-layout-main-ctn main, main',
  );
  if (!main || typeof main.animate !== 'function') return;
  // Rapid navigation stacked WAAPI animations on the same main;
  // cancel the previous slide so only the latest runs.
  main.getAnimations?.().forEach((animation) => animation.cancel());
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
  const finite = (value: number | undefined, fallback: number) =>
    value !== undefined && Number.isFinite(value) ? value : fallback;
  const x = Math.min(
    Math.max(finite(origin?.x, window.innerWidth / 2), 0),
    window.innerWidth,
  );
  const y = Math.min(
    Math.max(finite(origin?.y, window.innerHeight / 2), 0),
    window.innerHeight,
  );
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );
  const token = ++transitionToken;
  delete root.dataset.navDirection;
  root.style.setProperty('--fi-theme-x', `${x}px`);
  root.style.setProperty('--fi-theme-y', `${y}px`);
  root.style.setProperty('--fi-theme-r', `${radius}px`);
  root.dataset.themeTransition = 'circle';
  let ran = false;
  const runOnce = () => {
    if (ran) return;
    ran = true;
    update();
  };
  let transition: ViewTransition;
  try {
    transition = doc.startViewTransition(runOnce);
  } catch {
    // Never let a transition failure swallow the theme change.
    delete root.dataset.themeTransition;
    runOnce();
    return;
  }
  settleTransition(transition, () => {
    if (token === transitionToken) {
      delete root.dataset.themeTransition;
      root.style.removeProperty('--fi-theme-x');
      root.style.removeProperty('--fi-theme-y');
      root.style.removeProperty('--fi-theme-r');
    }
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
  let cleanupTimer: number | null = null;
  let clearNames: (() => void) | null = null;
  const onClick = (event: MouseEvent) => {
    if (!isSmoothActive()) return;
    // Modified/middle clicks open a new tab or window: naming
    // elements here would leave duplicate view-transition-names
    // behind for the next in-page transition.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const target = event.target as Element;
    if (target.closest('button, input, select, textarea, label')) return;
    const row = target.closest('.fi-ta-row, .fi-ta-record-card');
    if (!row || row.getAttribute('aria-hidden') === 'true') return;
    if (row.classList.contains('fi-ta-row-exit')) return;
    // A second row click supersedes the first: clear its names
    // now instead of letting its timer clear this click's names.
    if (cleanupTimer !== null) window.clearTimeout(cleanupTimer);
    clearNames?.();
    const heading = document.querySelector<HTMLElement>(
      '.fi-layout-header-heading, .fi-page-heading',
    );
    if (heading) heading.style.viewTransitionName = 'none';
    // Sequential queries: a selector list returns document order,
    // so 'td' would win over the title span inside it.
    const title =
      row.querySelector<HTMLElement>('[data-shared-title]') ??
      row.querySelector<HTMLElement>('.fi-ta-text') ??
      row.querySelector<HTMLElement>('a') ??
      row.querySelector<HTMLElement>('td span') ??
      row.querySelector<HTMLElement>('td');
    if (title) title.style.viewTransitionName = 'fi-shared-record';
    const media = row.querySelector<HTMLElement>('img');
    if (media) media.style.viewTransitionName = 'fi-shared-media';
    clearNames = () => {
      if (heading) heading.style.viewTransitionName = '';
      if (title) title.style.viewTransitionName = '';
      if (media) media.style.viewTransitionName = '';
      clearNames = null;
    };
    cleanupTimer = window.setTimeout(() => {
      cleanupTimer = null;
      clearNames?.();
    }, 900);
  };
  document.addEventListener('click', onClick, true);
  return () => {
    document.removeEventListener('click', onClick, true);
    if (cleanupTimer !== null) window.clearTimeout(cleanupTimer);
    clearNames?.();
  };
}

/**
 * Sliding active indicator for tabs and sidebar nav (FLIP).
 * On click we remember the currently-active item's box, then
 * animate the newly-active item from the old box to its own
 * with WAAPI. Transform-only, so no layout shift; positions are
 * container-relative so page scroll between click and paint
 * does not add a phantom offset, and transform-origin is the
 * top-left corner the FLIP maths assumes (the default centre
 * origin landed scaled tab items in the wrong place).
 * Returns a cleanup function. No-op outside Smooth mode.
 */
export function initSlidingIndicators(): () => void {
  if (typeof document === 'undefined') return () => {};
  const ITEM = '.fi-tabs-item, .fi-sidebar-item-main, .fi-sub-navigation-item';
  const ACTIVE =
    '.fi-tabs-item.fi-active, .fi-sidebar-item.fi-active .fi-sidebar-item-main, .fi-sub-navigation-item.fi-active';
  const disposers = new Set<() => void>();

  const onClick = (event: MouseEvent) => {
    if (!isSmoothActive()) return;
    const target = (event.target as Element).closest?.(ITEM);
    if (!target) return;
    const container =
      target.closest('.fi-tabs, .fi-sidebar, .fi-sub-navigation') ??
      target.parentElement;
    if (!container) return;
    const active = container.querySelector(ACTIVE);
    if (!active || active === target) return;
    // Capture per click, not in shared state: rapid clicks on
    // two different navs used to cross-wire rect and container.
    const containerRect = container.getBoundingClientRect();
    const fromRect = active.getBoundingClientRect();
    const from = {
      left: fromRect.left - containerRect.left,
      top: fromRect.top - containerRect.top,
      width: fromRect.width,
      height: fromRect.height,
    };
    if (from.width === 0 || from.height === 0) return;

    let done = false;
    let observer: MutationObserver | null = null;
    let timer: number | null = null;
    const dispose = () => {
      if (done) return;
      done = true;
      observer?.disconnect();
      if (timer !== null) window.clearTimeout(timer);
      disposers.delete(dispose);
    };
    disposers.add(dispose);

    const tryAnimate = (): boolean => {
      if (!isSmoothActive()) {
        dispose();
        return true;
      }
      const next = container.querySelector(ACTIVE);
      // Active class has not moved yet (React state, route
      // change): keep waiting briefly instead of animating the
      // old item onto itself and giving up after one frame.
      if (!next || next === active) return false;
      dispose();
      if (typeof next.animate !== 'function') return true;
      const rect = container.getBoundingClientRect();
      const toRect = next.getBoundingClientRect();
      const to = {
        left: toRect.left - rect.left,
        top: toRect.top - rect.top,
        width: toRect.width,
        height: toRect.height,
      };
      // Hidden/collapsed target: scale would be Infinity/NaN.
      if (to.width === 0 || to.height === 0) return true;
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (dx === 0 && dy === 0 && from.width === to.width && from.height === to.height) {
        return true;
      }
      next.getAnimations?.().forEach((animation) => animation.cancel());
      next.animate(
        [
          {
            transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width}, ${from.height / to.height})`,
            transformOrigin: '0 0',
          },
          { transform: 'translate(0, 0) scale(1, 1)', transformOrigin: '0 0' },
        ],
        { duration: 320, easing: 'cubic-bezier(0.22, 1.2, 0.36, 1)' },
      );
      return true;
    };

    requestAnimationFrame(() => {
      if (done || tryAnimate()) return;
      if (typeof MutationObserver === 'function') {
        observer = new MutationObserver(() => {
          tryAnimate();
        });
        observer.observe(container, {
          attributes: true,
          attributeFilter: ['class'],
          subtree: true,
        });
      }
      timer = window.setTimeout(dispose, 350);
    });
  };

  document.addEventListener('click', onClick, true);
  return () => {
    document.removeEventListener('click', onClick, true);
    disposers.forEach((dispose) => dispose());
  };
}
