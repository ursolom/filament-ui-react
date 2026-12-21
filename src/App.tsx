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

import { useEffect } from 'react';
import { ActionsGalleryPage } from './gallery/ActionsGalleryPage';
import { ComponentsGalleryPage } from './gallery/ComponentsGalleryPage';
import { DocsTopNav, GALLERY_LINKS, type GalleryPath } from './gallery/DocsTopNav';
import { FormsGalleryPage } from './gallery/FormsGalleryPage';
import { InfolistsGalleryPage } from './gallery/InfolistsGalleryPage';
import { NavigationGalleryPage } from './gallery/NavigationGalleryPage';
import { NotificationsGalleryPage } from './gallery/NotificationsGalleryPage';
import { PanelsGalleryPage } from './gallery/PanelsGalleryPage';
import { SchemasGalleryPage } from './gallery/SchemasGalleryPage';
import { TablesGalleryPage } from './gallery/TablesGalleryPage';
import { TokensPreviewPage } from './gallery/TokensPreviewPage';
import { WidgetsGalleryPage } from './gallery/WidgetsGalleryPage';
import { panelIdForPath, usePathname } from './layout';
import { NotificationProvider } from './components/notifications';
import { StoreProvider } from './state/react';
import { DemoApp } from './demo/DemoApp';

function normalizeGalleryPath(pathname: string): GalleryPath {
  const match = GALLERY_LINKS.find((link) => link.path === pathname);
  return match ? match.path : '/gallery';
}

export default function App() {
  const [pathname, navigate] = usePathname();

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
      <StoreProvider>
        <NotificationProvider>
          <DemoApp pathname={pathname} navigate={navigate} />
        </NotificationProvider>
      </StoreProvider>
    );
  }

  const path = normalizeGalleryPath(pathname);
  return (
    <>
      <DocsTopNav path={path} onNavigate={navigate} />
      {path === '/gallery/tokens' && <TokensPreviewPage />}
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
    </>
  );
}
