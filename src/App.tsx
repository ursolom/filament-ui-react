/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Phase 2 — Route switcher between /gallery (Batch 1 primitives) and /gallery/tokens (Phase 1 tokens).
 * Full Panel Shell & Demo SPA routes arrive in Phase 4 / Phase 6.
 */

import { useCallback, useEffect, useState } from 'react';
import { ActionsGalleryPage } from './gallery/ActionsGalleryPage';
import { ComponentsGalleryPage } from './gallery/ComponentsGalleryPage';
import { FormsGalleryPage } from './gallery/FormsGalleryPage';
import { InfolistsGalleryPage } from './gallery/InfolistsGalleryPage';
import { NotificationsGalleryPage } from './gallery/NotificationsGalleryPage';
import { SchemasGalleryPage } from './gallery/SchemasGalleryPage';
import { TablesGalleryPage } from './gallery/TablesGalleryPage';
import { TokensPreviewPage } from './gallery/TokensPreviewPage';

type GalleryRoute =
  | '/gallery'
  | '/gallery/tokens'
  | '/gallery/schemas'
  | '/gallery/forms'
  | '/gallery/infolists'
  | '/gallery/notifications'
  | '/gallery/actions'
  | '/gallery/tables';

function normalizePath(pathname: string): GalleryRoute {
  if (pathname === '/gallery/tokens') {
    return '/gallery/tokens';
  }
  if (pathname === '/gallery/schemas') {
    return '/gallery/schemas';
  }
  if (pathname === '/gallery/forms') {
    return '/gallery/forms';
  }
  if (pathname === '/gallery/infolists') {
    return '/gallery/infolists';
  }
  if (pathname === '/gallery/notifications') {
    return '/gallery/notifications';
  }
  if (pathname === '/gallery/actions') {
    return '/gallery/actions';
  }
  if (pathname === '/gallery/tables') {
    return '/gallery/tables';
  }
  return '/gallery';
}

export default function App() {
  const [path, setPath] = useState<GalleryRoute>(() =>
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

  if (path === '/gallery/tokens') {
    return (
      <>
        <div className="border-b border-fi-border bg-fi-surface">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-2 text-xs md:px-6 lg:px-8">
            <span className="font-mono text-fi-muted">/gallery/tokens</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/gallery')}
                className="cursor-pointer font-medium text-primary-600 hover:underline dark:text-primary-400"
              >
                Primitives (/gallery)
              </button>
              <button
                type="button"
                onClick={() => navigate('/gallery/schemas')}
                className="cursor-pointer font-medium text-primary-600 hover:underline dark:text-primary-400"
              >
                Schemas (/gallery/schemas)
              </button>
              <button
                type="button"
                onClick={() => navigate('/gallery/forms')}
                className="cursor-pointer font-medium text-primary-600 hover:underline dark:text-primary-400"
              >
                Forms (/gallery/forms)
              </button>
              <button
                type="button"
                onClick={() => navigate('/gallery/infolists')}
                className="cursor-pointer font-medium text-primary-600 hover:underline dark:text-primary-400"
              >
                Infolists (/gallery/infolists)
              </button>
              <button
                type="button"
                onClick={() => navigate('/gallery/notifications')}
                className="cursor-pointer font-medium text-primary-600 hover:underline dark:text-primary-400"
              >
                Notifications (/gallery/notifications)
              </button>
            </div>
          </div>
        </div>
        <TokensPreviewPage />
      </>
    );
  }

  if (path === '/gallery/schemas') {
    return <SchemasGalleryPage onNavigate={navigate} />;
  }

  if (path === '/gallery/forms') {
    return <FormsGalleryPage onNavigate={navigate} />;
  }

  if (path === '/gallery/infolists') {
    return <InfolistsGalleryPage onNavigate={navigate} />;
  }

  if (path === '/gallery/notifications') {
    return <NotificationsGalleryPage onNavigate={navigate} />;
  }

  if (path === '/gallery/actions') {
    return <ActionsGalleryPage onNavigate={navigate} />;
  }

  if (path === '/gallery/tables') {
    return <TablesGalleryPage />;
  }

  return <ComponentsGalleryPage onNavigate={navigate} />;
}
