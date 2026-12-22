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
            <span className="docs-logo-mark" aria-hidden="true">
              F
            </span>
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
