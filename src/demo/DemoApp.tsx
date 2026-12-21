/**
 * Phase 6 — Demo application mount.
 *
 * Routes (admin panel prefixed /admin per Phase 4 routing decision;
 * original slugs preserved exactly — DEMO-NAV-001):
 * - /admin/login, /admin (Welcome), /admin/shop, /admin/hr dashboards
 * - /admin/{slug}[/create|/{id}|/{id}/edit|/{id}/comments] resources
 * - /admin/profile (edit profile)
 * - /app/login|register|password-reset[/{token}]|email-verification
 * - /app/new (RegisterTeam), /app/{tenant}/settings (empty per spec)
 *
 * Chrome data is live from the store: nav badges (DEMO-NAV-001
 * predicates), global search over the 5 searchable resources
 * (DEMO_RESOURCE_INDEX §3), database notifications, session user,
 * tenants. Seed/reset is exposed in the user menu.
 */

import { useEffect } from 'react';
import type { Navigate } from '../layout/router';
import { usePersistenceStatus, useStore } from '../state/react';
import { useDemoCtx } from './hooks/useDemoCtx';
import { AdminPanel } from './panels/admin/AdminPanel';
import { AppPanel } from './panels/app/AppPanel';

export function DemoApp({
  pathname,
  navigate,
}: {
  pathname: string;
  navigate: Navigate;
}) {
  const ctx = useDemoCtx(navigate);
  const persistence = usePersistenceStatus();
  const store = useStore();

  useEffect(() => {
    const onPageHide = () => store.flush();
    const onStorage = () => store.reloadFromStorage();
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('storage', onStorage);
    };
  }, [store]);

  const notice = persistence.notice ? (
    <div className="fi-demo-notice" role="status">
      {persistence.notice}
    </div>
  ) : null;

  if (pathname === '/app' || pathname.startsWith('/app/')) {
    return (
      <AppPanel ctx={ctx} pathname={pathname} navigate={navigate} notice={notice} />
    );
  }
  return (
    <AdminPanel ctx={ctx} pathname={pathname} navigate={navigate} notice={notice} />
  );
}
