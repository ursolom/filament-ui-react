import type { ReactNode } from 'react';
import Link from 'next/link';
import { DOC_SECTIONS } from '../../../src/docs/sections';
import { DOC_CATEGORIES } from '../../../src/docs/components-data';

export const revalidate = 3600;

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100dvh', fontFamily: 'var(--font-family, system-ui)' }}>
      <aside style={{ width: 260, flexShrink: 0, padding: 24, borderInlineEnd: '1px solid var(--role-border, #e4e4e7)' }}>
        <Link href="/docs" style={{ fontWeight: 700, fontSize: 18 }}>filament-ui-react</Link>
        <nav aria-label="Docs" style={{ marginTop: 24, display: 'grid', gap: 4 }}>
          <Link href="/docs">Getting started</Link>
          {DOC_SECTIONS.map((s) => (
            <Link key={s.slug} href={`/docs/${s.slug}`}>{s.title}</Link>
          ))}
          <p style={{ marginTop: 16, fontWeight: 600 }}>Components</p>
          {DOC_CATEGORIES.map((c) => (
            <Link key={c} href={`/docs/components#${c}`} style={{ textTransform: 'capitalize' }}>{c}</Link>
          ))}
          <p style={{ marginTop: 16, fontWeight: 600 }}>App</p>
          <Link href="/admin">Dashboard</Link>
          <Link href="/gallery">Gallery</Link>
        </nav>
      </aside>
      <main style={{ flex: 1, padding: '32px 40px', maxWidth: 860 }}>{children}</main>
    </div>
  );
}
