/**
 * SPA routing for the layout shell.
 *
 * Specs: PANEL_ARCHITECTURE.md §2 (admin spa() mode; app panel has
 * no SPA override — the host SPA still navigates client-side),
 * DEMO-NAV-001 (route slugs), DEMO-PANEL-002 (tenant-scoped
 * `/app/{tenant}/...` URLs, INFERRED convention).
 *
 * No router library is present in package.json, so navigation is
 * history.pushState + popstate (Phase 4 brief). The gallery keeps
 * `/gallery*`; the shells mount at `/admin/*` and `/app/*`; `/`
 * redirects to `/gallery`.
 */

import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { withPageTransition } from './motion';
import type { LayoutPanelId } from './types';

export type Navigate = (path: string) => void;

/** Current pathname, kept in sync with pushState/popstate. */
export function usePathname(): [string, Navigate] {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/',
  );

  const navigate = useCallback<Navigate>((path) => {
    // Smooth mode: View Transitions API cross-fade/slide between
    // pages. Classic/reduced-motion/unsupported: instant, as before.
    withPageTransition(() => {
      if (typeof window !== 'undefined' && window.location.pathname !== path) {
        window.history.pushState(null, '', path);
      }
      flushSync(() => setPathname(path));
      if (typeof window !== 'undefined') {
        window.scrollTo(0, 0);
      }
    });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return [pathname, navigate];
}

/** Which shell (if any) owns a pathname. */
export function panelIdForPath(pathname: string): LayoutPanelId | null {
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return 'admin';
  }
  if (pathname === '/app' || pathname.startsWith('/app/')) {
    return 'app';
  }
  return null;
}

/**
 * Tenant segment of an app-panel URL (`/app/{tenant}/settings`).
 * Auth/registration segments are not tenants (DEMO-NAV-001 §4):
 * login, register, password-reset, email-verification, new.
 * Returns null outside a tenant context.
 */
const APP_NON_TENANT_SEGMENTS = new Set([
  'login',
  'register',
  'password-reset',
  'email-verification',
  'new',
]);

export function tenantIdForPath(pathname: string): string | null {
  const segments = pathname.split('/').filter(Boolean);
  if (segments[0] !== 'app' || segments.length < 2) {
    return null;
  }
  const tenant = segments[1];
  return APP_NON_TENANT_SEGMENTS.has(tenant) ? null : tenant;
}

/** True for same-origin paths the SPA should handle in-place. */
export function isInternalPath(href: string): boolean {
  return href.startsWith('/') && !href.startsWith('//');
}
