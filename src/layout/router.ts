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

import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { navDirection, withPageTransition } from './motion';
import type { LayoutPanelId } from './types';

export type Navigate = (path: string) => void;

/** Current pathname, kept in sync with pushState/popstate. */
export function usePathname(): [string, Navigate] {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/',
  );

  // History stack for mobile-app direction detection (Smooth):
  // explicit navigation to the previous entry reads as 'back'.
  const stackRef = useRef<string[]>([pathname]);
  const indexRef = useRef(0);

  const navigate = useCallback<Navigate>(
    (path) => {
      const from = stackRef.current[indexRef.current] ?? pathname;
      const isBackTarget =
        indexRef.current > 0 &&
        stackRef.current[indexRef.current - 1] === path;
      const direction = isBackTarget
        ? 'back'
        : navDirection(from, path);
      // Smooth mode: directional View Transition between pages.
      // Classic/reduced-motion/unsupported: instant, as before.
      withPageTransition(() => {
        if (typeof window !== 'undefined' && window.location.pathname !== path) {
          window.history.pushState(null, '', path);
        }
        flushSync(() => setPathname(path));
        if (typeof window !== 'undefined') {
          window.scrollTo(0, 0);
        }
      }, direction);
      if (path !== from) {
        stackRef.current = [
          ...stackRef.current.slice(0, indexRef.current + 1),
          path,
        ];
        indexRef.current = stackRef.current.length - 1;
      }
    },
    [pathname],
  );

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const onPopState = () => {
      const next = window.location.pathname;
      const from = stackRef.current[indexRef.current] ?? next;
      const prevIndex = stackRef.current.lastIndexOf(
        next,
        indexRef.current - 1,
      );
      const isBack = prevIndex >= 0;
      if (isBack) {
        indexRef.current = prevIndex;
      } else {
        stackRef.current = [
          ...stackRef.current.slice(0, indexRef.current + 1),
          next,
        ];
        indexRef.current = stackRef.current.length - 1;
      }
      withPageTransition(
        () => flushSync(() => setPathname(next)),
        navDirection(from, next, { pop: isBack }),
      );
    };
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
