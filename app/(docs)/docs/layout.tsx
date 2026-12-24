import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import '../../../src/docs/docs.css';
import {
  DocsControls,
  DocsSearch,
  MobileNav,
  SidebarNav,
} from '../../../src/docs/ui-client';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: {
    default: 'Documentation · filament-ui-react',
    template: '%s · filament-ui-react docs',
  },
  description:
    'Filament UI system recreated in React + TypeScript: live component previews, installation, usage and props for every component.',
};

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="docs-shell">
      <header className="docs-topbar">
        <div className="docs-topbar-inner">
          <MobileNav />
          <Link href="/docs" className="docs-logo">
            <img className="docs-logo-mark" src="/logo.svg" alt="" width={28} height={28} />
            filament-ui-react
          </Link>
          <nav className="docs-topnav" aria-label="Primary">
            <Link href="/docs">Docs</Link>
            <Link href="/docs/components">Components</Link>
            <Link href="/docs/backend-adapters">Backend</Link>
            <Link href="/docs/hooks">Hooks</Link>
            <Link href="/docs/cli">CLI</Link>
            <a href="/llms.txt">llms.txt</a>
            <Link href="/admin" prefetch={false}>
              Dashboard
            </Link>
          </nav>
          <div className="docs-topbar-actions">
            <a className="docs-github-link" href="https://github.com/ursolom/filament-ui-react" target="_blank" rel="noreferrer" aria-label="filament-ui-react on GitHub" title="GitHub"><svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg></a>
            <DocsSearch />
            <DocsControls />
          </div>
        </div>
      </header>
      <div className="docs-layout">
        <aside className="docs-sidebar">
          <SidebarNav />
        </aside>
        <main className="docs-main">{children}</main>
      </div>
    </div>
  );
}
