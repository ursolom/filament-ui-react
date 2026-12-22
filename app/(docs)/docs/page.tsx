import Link from 'next/link';

export const revalidate = 3600;

const TOC = ['Introduction', 'Resources', 'Widgets', 'Custom pages', 'Modes', 'Next steps'];

export default function GettingStarted() {
  return (
    <article>
      <h1 style={{ fontSize: 32, fontWeight: 700 }}>Getting started</h1>
      <nav aria-label="On this page" style={{ margin: '16px 0', opacity: 0.8 }}>
        On this page: {TOC.join(' · ')}
      </nav>
      <div role="note" style={{ border: '1px solid var(--primary-500, #3b82f6)', borderRadius: 12, padding: 16 }}>
        Note: this is the Filament UI system and official Demo recreated in
        React + TypeScript on Next.js, with a Go route.go API and Prisma
        Postgres. Classic mode is pixel-matched to the official demo;
        Smooth mode adds motion.
      </div>
      <h2 id="introduction" style={{ fontSize: 24, fontWeight: 600, marginTop: 32 }}>Introduction</h2>
      <p>Open the live <Link href="/admin">dashboard</Link> — it is the demo
      itself, not a screenshot: sidebar, global search, database
      notifications, Shop and HR dashboards.</p>
      <h2 id="resources" style={{ fontSize: 24, fontWeight: 600, marginTop: 32 }}>Resources</h2>
      <p>Resources provide List, Create, Edit and View pages with tables,
      forms, infolists, actions and relation managers. Try{' '}
      <Link href="/admin/shop/products">Products</Link>,{' '}
      <Link href="/admin/shop/orders">Orders</Link> and{' '}
      <Link href="/admin/hr/employees">Employees</Link>.</p>
      <h2 id="widgets" style={{ fontSize: 24, fontWeight: 600, marginTop: 32 }}>Widgets</h2>
      <p>Stats, charts and tables on the <Link href="/admin/shop">Shop
      dashboard</Link> and <Link href="/admin/hr">HR dashboard</Link>.</p>
      <h2 id="custom-pages" style={{ fontSize: 24, fontWeight: 600, marginTop: 32 }}>Custom pages</h2>
      <p>Welcome, auth pages and the tenancy <Link href="/app">app panel</Link>.</p>
      <h2 id="modes" style={{ fontSize: 24, fontWeight: 600, marginTop: 32 }}>Modes</h2>
      <p>Classic for pixel parity, Smooth for motion. See{' '}
      <Link href="/docs/modes">Classic &amp; Smooth modes</Link>.</p>
      <h2 id="next-steps" style={{ fontSize: 24, fontWeight: 600, marginTop: 32 }}>Next steps</h2>
      <p><Link href="/docs/installation">Installation</Link> ·{' '}
      <Link href="/docs/components">Components</Link> ·{' '}
      <Link href="/gallery">Gallery</Link></p>
    </article>
  );
}
