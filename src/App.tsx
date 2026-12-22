/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Route switcher:
 * - `/admin/*` mounts the Demo admin shell (no topbar, Blue/Albert
 *   Sans, Cmd+K, database notifications).
 * - `/app/*` mounts the app/tenancy shell (production defaults,
 *   topbar shown, tenant menu).
 * - Everything else (`/`, the retired `/gallery*`, unknown paths)
 *   goes to the documentation at `/docs` — component docs live
 *   there now (app/(docs)), not in a gallery. Next also redirects
 *   `/gallery*` server-side (next.config.ts); this covers SPA
 *   navigation that never reaches the server.
 *
 * SPA navigation is history.pushState + popstate (no router
 * library present); see src/layout/router.ts.
 */

import { lazy, Suspense, useEffect, type ComponentType } from 'react';
import { panelIdForPath, usePathname, type Navigate } from './layout/router';
import { applyMotionMode, initSharedElementMorph, initSlidingIndicators, readStoredMotionMode } from './layout/motion';

/**
 * Route-level code splitting: the Demo app loads on demand so the
 * initial chunk carries only the shell and tokens.
 */
function lazyPage<P extends object>(
  load: () => Promise<Record<string, unknown>>,
  name: string,
): ComponentType<P> {
  return lazy(() =>
    load().then((m) => ({ default: m[name] as ComponentType<P> })),
  );
}

const DemoApp = lazyPage<{ pathname: string; navigate: Navigate }>(() => import('./demo/DemoRoot'), 'DemoRoot');

/**
 * Lazy-chunk fallback: visible skeleton bars from the first paint
 * (never a blank/black page while the Demo/edit chunk loads).
 * Inline styles only — no root/container or shell CSS changes; the
 * gray-500 mix stays visible on both light and dark surfaces.
 */
export function PageFallback() {
  const bar = (width: string, height = '1rem') => (
    <span
      data-testid="page-skeleton-bar"
      aria-hidden="true"
      style={{
        display: 'block',
        width,
        height,
        borderRadius: '0.375rem',
        background:
          'color-mix(in oklch, var(--gray-500, #71717a) 38%, transparent)',
      }}
    />
  );
  return (
    <div
      role="status"
      aria-label="Loading page"
      aria-busy="true"
      data-testid="page-skeleton"
      style={{
        minHeight: '12rem',
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        boxSizing: 'border-box',
      }}
    >
      {bar('38%', '2rem')}
      {bar('24%')}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          boxShadow:
            'inset 0 0 0 1px color-mix(in oklch, var(--gray-500, #71717a) 28%, transparent)',
        }}
      >
        {bar('55%')}
        {bar('100%', '2.25rem')}
        {bar('45%')}
        {bar('100%', '2.25rem')}
        {bar('70%')}
        {bar('100%', '2.25rem')}
      </div>
    </div>
  );
}

export default function App() {
  const [pathname, navigate] = usePathname();

  // Motion mode: apply persisted Classic/Smooth + sliding indicators.
  useEffect(() => {
    applyMotionMode(readStoredMotionMode(), false);
    const stopIndicators = initSlidingIndicators();
    const stopMorph = initSharedElementMorph();
    return () => {
      stopIndicators();
      stopMorph();
    };
  }, []);

  const panelId = panelIdForPath(pathname);

  // Page title names the screen.
  useEffect(() => {
    if (!panelId) return;
    const segment = pathname.split('/').filter(Boolean).pop() ?? 'dashboard';
    const label = segment
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    document.title = `${label} - Filament Demo`;
  }, [pathname, panelId]);

  // Non-panel routes belong to the docs (a separate Next route
  // group); leave the SPA shell for them.
  useEffect(() => {
    if (!panelId) {
      window.location.replace('/docs');
    }
  }, [panelId]);

  if (!panelId) {
    return <PageFallback />;
  }

  return (
    <Suspense fallback={<PageFallback />}>
      <DemoApp pathname={pathname} navigate={navigate} />
    </Suspense>
  );
}
