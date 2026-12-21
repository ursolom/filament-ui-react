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
 * Shell routes render a placeholder dashboard/page inside the
 * shell; Phase 6 fills in the Demo resources.
 *
 * SPA navigation is history.pushState + popstate (no router
 * library present); see src/layout/router.ts.
 */

import { useEffect, useMemo } from 'react';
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
import {
  AppShell,
  PlaceholderPage,
  adminPanelLayout,
  buildAppPanelLayout,
  panelIdForPath,
  placeholderChromeData,
  tenantIdForPath,
  usePathname,
} from './layout';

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
  const tenantId = tenantIdForPath(pathname) ?? 'team';
  const panel = useMemo(
    () =>
      panelId === 'admin'
        ? adminPanelLayout
        : panelId === 'app'
          ? buildAppPanelLayout(tenantId)
          : null,
    [panelId, tenantId],
  );
  const chrome = useMemo(
    () => (panel ? placeholderChromeData(panel) : null),
    [panel],
  );

  if (panel && chrome) {
    return (
      <AppShell
        key={panel.id}
        panel={panel}
        pathname={pathname}
        onNavigate={navigate}
        chrome={chrome}
      >
        <PlaceholderPage
          panel={panel}
          pathname={pathname}
          onNavigate={navigate}
        />
      </AppShell>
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
