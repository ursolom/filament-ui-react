/**
 * Docs-style top navigation shown on every gallery page.
 * Project mark + links to all gallery pages, active-route state,
 * overflow menu on small screens. Tokens only; cursor contract applied.
 */

import { useEffect, useRef, useState } from 'react';
import { MotionControls } from '../layout/MotionControls';

export const GALLERY_LINKS = [
  { path: '/gallery/tokens', label: 'Tokens' },
  { path: '/gallery', label: 'Primitives' },
  { path: '/gallery/schemas', label: 'Schemas' },
  { path: '/gallery/forms', label: 'Forms' },
  { path: '/gallery/infolists', label: 'Infolists' },
  { path: '/gallery/notifications', label: 'Notifications' },
  { path: '/gallery/actions', label: 'Actions' },
  { path: '/gallery/tables', label: 'Tables' },
  { path: '/gallery/widgets', label: 'Widgets' },
  { path: '/gallery/navigation', label: 'Navigation' },
  { path: '/gallery/panels', label: 'Panels' },
] as const;

export type GalleryPath = (typeof GALLERY_LINKS)[number]['path'];

function linkClass(active: boolean): string {
  return [
    'cursor-pointer rounded-md px-2.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors',
    active
      ? 'bg-primary-50 text-primary-700 dark:bg-primary-400/10 dark:text-primary-300'
      : 'text-fi-muted hover:text-fi-text hover:bg-fi-hover',
  ].join(' ');
}

export function DocsTopNav({
  path,
  onNavigate,
}: {
  path: GalleryPath;
  onNavigate: (path: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const go = (next: string) => {
    setMenuOpen(false);
    onNavigate(next);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-fi-border bg-fi-surface/95 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-3 px-4 md:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => go('/gallery')}
          className="flex cursor-pointer items-center gap-2.5 shrink-0"
          aria-label="filament-ui-react gallery home"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-sm font-bold text-white dark:bg-primary-500"
          >
            F
          </span>
          <span className="text-sm font-semibold text-fi-text">
            filament-ui-react
          </span>
        </button>

        <nav aria-label="Gallery" className="ms-2 hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto lg:flex">
          {GALLERY_LINKS.map((link) => (
            <button
              key={link.path}
              type="button"
              onClick={() => go(link.path)}
              aria-current={path === link.path ? 'page' : undefined}
              className={linkClass(path === link.path)}
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="ms-auto hidden shrink-0 md:block"><MotionControls /></div>
        <div ref={menuRef} className="relative ms-auto lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="cursor-pointer rounded-md px-2.5 py-1.5 text-sm font-medium text-fi-muted hover:bg-fi-hover hover:text-fi-text"
          >
            {GALLERY_LINKS.find((link) => link.path === path)?.label ?? 'Gallery'}
            <span aria-hidden="true" className="ms-1.5">▾</span>
          </button>
          {menuOpen && (
            <div
              role="menu"
              className="absolute end-0 top-full z-50 mt-1.5 w-52 rounded-xl border border-fi-border bg-fi-surface p-1.5 shadow-lg"
            >
              {GALLERY_LINKS.map((link) => (
                <button
                  key={link.path}
                  type="button"
                  role="menuitem"
                  onClick={() => go(link.path)}
                  aria-current={path === link.path ? 'page' : undefined}
                  className={`${linkClass(path === link.path)} block w-full text-start`}
                >
                  {link.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
