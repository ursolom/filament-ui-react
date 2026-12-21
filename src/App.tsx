/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Route switcher (Phase 4 layout):
 * - `/` redirects to `/gallery` (unchanged).
 * - `/gallery*` renders the component gallery with the docs-style
 *   top navigation (DocsTopNav untouched).
 * - `/admin/*` mounts the Demo admin shell (DEMO-PANEL-001:
 *   no topbar, Blue/Albert Sans, Cmd+K, database notifications).
 * - `/app/*` mounts the app/tenancy shell (DEMO-PANEL-002:
 *   production defaults, topbar shown, tenant menu).
 * Phase 6: shell routes render the full Demo recreation
 * (src/demo/DemoApp.tsx) on the centralized store.
 *
 * SPA navigation is history.pushState + popstate (no router
 * library present); see src/layout/router.ts.
 */

import { lazy, Suspense, useEffect, type ComponentType } from 'react';
import { DocsTopNav, GALLERY_LINKS, type GalleryPath } from './gallery/DocsTopNav';
import { panelIdForPath, usePathname, type Navigate } from './layout/router';
import { applyMotionMode, initSharedElementMorph, initSlidingIndicators, readStoredMotionMode } from './layout/motion';

/**
 * Phase 7 QA — route-level code splitting. Gallery pages and the
 * Demo app load on demand so the initial chunk carries only the
 * shell, tokens and docs navigation (heavy editors split further
 * in components/forms/lazyEditors.tsx).
 */
function lazyPage<P extends object>(
  load: () => Promise<Record<string, unknown>>,
  name: string,
): ComponentType<P> {
  return lazy(() =>
    load().then((m) => ({ default: m[name] as ComponentType<P> })),
  );
}

const ActionsGalleryPage = lazyPage<{ onNavigate: Navigate }>(() => import('./gallery/ActionsGalleryPage'), 'ActionsGalleryPage');
const ComponentsGalleryPage = lazyPage<{ onNavigate: Navigate }>(() => import('./gallery/ComponentsGalleryPage'), 'ComponentsGalleryPage');
const FormsGalleryPage = lazyPage<{ onNavigate: Navigate }>(() => import('./gallery/FormsGalleryPage'), 'FormsGalleryPage');
const InfolistsGalleryPage = lazyPage<{ onNavigate: Navigate }>(() => import('./gallery/InfolistsGalleryPage'), 'InfolistsGalleryPage');
const NavigationGalleryPage = lazyPage<Record<string, never>>(() => import('./gallery/NavigationGalleryPage'), 'NavigationGalleryPage');
const NotificationsGalleryPage = lazyPage<{ onNavigate: Navigate }>(() => import('./gallery/NotificationsGalleryPage'), 'NotificationsGalleryPage');
const PanelsGalleryPage = lazyPage<Record<string, never>>(() => import('./gallery/PanelsGalleryPage'), 'PanelsGalleryPage');
const SchemasGalleryPage = lazyPage<{ onNavigate: Navigate }>(() => import('./gallery/SchemasGalleryPage'), 'SchemasGalleryPage');
const TablesGalleryPage = lazyPage<Record<string, never>>(() => import('./gallery/TablesGalleryPage'), 'TablesGalleryPage');
const TokensPreviewPage = lazyPage<Record<string, never>>(() => import('./gallery/TokensPreviewPage'), 'TokensPreviewPage');
const WidgetsGalleryPage = lazyPage<Record<string, never>>(() => import('./gallery/WidgetsGalleryPage'), 'WidgetsGalleryPage');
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

function normalizeGalleryPath(pathname: string): GalleryPath {
  const match = GALLERY_LINKS.find((link) => link.path === pathname);
  return match ? match.path : '/gallery';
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

  // Phase 7 QA (ACCESSIBILITY §7): page title names the screen.
  useEffect(() => {
    const segment = pathname.split('/').filter(Boolean).pop() ?? 'gallery';
    const label = segment
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    document.title =
      pathname.startsWith('/admin') || pathname.startsWith('/app')
        ? `${label} - Filament Demo`
        : `${label} · filament-ui-react`;
  }, [pathname]);

  useEffect(() => {
    if (window.location.pathname === '/' || window.location.pathname === '') {
      window.history.replaceState(null, '', '/gallery');
      navigate('/gallery');
    }
  }, [navigate]);

  const panelId = panelIdForPath(pathname);

  // Phase 6: /admin/* and /app/* mount the full Demo recreation
  // (dashboards, 15 resources, auth, tenancy) on the Phase 5 store.
  if (panelId) {
    return (
      <Suspense fallback={<PageFallback />}>
        <DemoApp pathname={pathname} navigate={navigate} />
      </Suspense>
    );
  }

  const path = normalizeGalleryPath(pathname);
  return (
    <>
      <DocsTopNav path={path} onNavigate={navigate} />
      <Suspense fallback={<PageFallback />}>      {path === '/gallery/tokens' && <TokensPreviewPage />}
      {path === '/gallery/schemas' && <SchemasGalleryPage onNavigate={navigate} />}
      {path === '/gallery/forms' && <FormsGalleryPage onNavigate={navigate} />}
      {path === '/gallery/infolists' && <InfolistsGalleryPage onNavigate={navigate} />}
      {path === '/gallery/notifications' && (
        <NotificationsGalleryPage onNavigate={navigate} />
      )}
      {path === '/gallery/actions' && <ActionsGalleryPage onNavigate={navigate} />}
      {path === '/gallery/tables' && <TablesGalleryPage />}
      {path === '/gallery/widgets' && <WidgetsGalleryPage />}
      {path === '/gallery/navigation' && <NavigationGalleryPage />}
      {path === '/gallery/panels' && <PanelsGalleryPage />}
      {path === '/gallery' && <ComponentsGalleryPage onNavigate={navigate} />}
      </Suspense>
    </>
  );
}
