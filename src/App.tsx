/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Gallery route switcher with docs-style top navigation on every page.
 * Full Panel Shell & Demo SPA routes arrive in Phase 4 / Phase 6.
 */

import { useCallback, useEffect, useState } from 'react';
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

function normalizePath(pathname: string): GalleryPath {
  const match = GALLERY_LINKS.find((link) => link.path === pathname);
  return match ? match.path : '/gallery';
}

export default function App() {
  const [path, setPath] = useState<GalleryPath>(() =>
    typeof window !== 'undefined'
      ? normalizePath(window.location.pathname)
      : '/gallery'
  );

  const navigate = useCallback((nextPath: string) => {
    const normalized = normalizePath(nextPath);
    if (typeof window !== 'undefined' && window.location.pathname !== normalized) {
      window.history.pushState(null, '', normalized);
    }
    setPath(normalized);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    if (window.location.pathname === '/' || window.location.pathname === '') {
      window.history.replaceState(null, '', '/gallery');
    }
    const onPopState = () => {
      setPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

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
