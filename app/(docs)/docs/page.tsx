import Link from 'next/link';
import { CodeBlock } from '../../../src/docs/CodeBlock';
import { InstallSection, PrevNext } from '../../../src/docs/page-parts';
import { DocsToc } from '../../../src/docs/ui-client';
import {
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  componentsInCategory,
} from '../../../src/docs/nav';
import { COMPONENT_DOCS } from '../../../src/docs/components-data';

export const revalidate = 3600;

const TOC = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'screenshots', label: 'See it running' },
  { id: 'how', label: 'How it was built' },
  { id: 'installation', label: 'Installation' },
  { id: 'components', label: 'Components' },
  { id: 'backend', label: 'Any backend' },
  { id: 'ai', label: 'For AI agents' },
  { id: 'demo', label: 'Live demo' },
];

export default function DocsIntroduction() {
  return (
    <div className="docs-page">
      <article className="docs-article">
        <p className="docs-eyebrow">Getting Started</p>
        <h1 className="docs-title">Introduction</h1>
        <p className="docs-lede">
          The Filament UI system and official Demo, recreated in React +
          TypeScript. {COMPONENT_DOCS.length} components, each with
          multiple live examples, a full feature matrix generated from
          the source, installation commands and state/API integration
          guides — plus a working dashboard demo behind them.
        </p>

        <div className="docs-callout">
          Pixel-matched to the official Filament demo. Toggle light/dark
          from the header of this page, or press{' '}
          <kbd>⌘K</kbd> to search the docs.
        </div>

        <h2 id="introduction">What is filament-ui-react?</h2>
        <p>
          A production component library (<code>src/components</code>,{' '}
          <code>src/tokens</code>, <code>src/layout</code>) themed with the
          Demo overrides — Blue primary, Albert Sans, no admin topbar, SPA
          navigation, database notifications and Cmd+K global search —
          together with the full Demo recreation: Shop and HR dashboards,
          15 resources, 12 relation managers and tenancy.
        </p>
        <p>
          Every value comes from design tokens measured against Filament
          5.x production sources. Components are controlled, RTL-safe
          (logical properties throughout) and keyboard operable with
          visible focus rings.
        </p>

        <h2 id="screenshots">See it running</h2>
        <p>
          The{' '}
          <a href="https://filament-ui-react-demo.vercel.app/admin">
            live demo
          </a>{' '}
          is the official Filament Demo rebuilt with this package —
          Next.js front end, Go API routes, Prisma Postgres-ready (the
          public instance currently runs on seeded in-memory data until
          its DATABASE_URL is configured) — consuming{' '}
          <code>filament-ui-react</code> from npm like any external user.
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/screenshots/dashboard-light.webp"
          alt="filament-ui-react demo dashboard in light mode with sidebar, welcome widget and features overview"
          width={1280}
          height={800}
          loading="lazy"
          style={{ width: '100%', height: 'auto', borderRadius: 12 }}
        />
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))',
            gap: 12,
            marginTop: 12,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/screenshots/dashboard-dark.webp"
            alt="Demo dashboard in dark mode"
            width={1280}
            height={800}
            loading="lazy"
            style={{ width: '100%', height: 'auto', borderRadius: 12 }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/screenshots/products-table-light.webp"
            alt="Products table with stat widgets, server search, filters, sorting and pagination"
            width={1280}
            height={800}
            loading="lazy"
            style={{ width: '100%', height: 'auto', borderRadius: 12 }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/screenshots/product-form-light.webp"
            alt="Create product form with rich text editor, image upload and status sidebar"
            width={1280}
            height={800}
            loading="lazy"
            style={{ width: '100%', height: 'auto', borderRadius: 12 }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/screenshots/orders-table-dark.webp"
            alt="Orders table in dark mode"
            width={1280}
            height={800}
            loading="lazy"
            style={{ width: '100%', height: 'auto', borderRadius: 12 }}
          />
        </div>

        <h2 id="how">How it was built</h2>
        <p>
          Evidence-based recreation: components, tokens and interactions
          measured against the pinned Filament 5.x production sources and
          the official Demo, then translated to React idioms — typed
          props instead of PHP builders, controlled state and adapter
          props instead of Livewire round-trips. Data components are
          server-first: search, filters, sorting and pagination run on
          your backend over the whole dataset, never client-side over a
          dumped page. Requirements: React 18/19 and Tailwind CSS v4;
          install the package tree-shakeably per component, or copy
          only what you need with the shadcn-style CLI.
        </p>

        <h2 id="installation">Installation</h2>
        <InstallSection
          importLine={`import { Button } from 'filament-ui-react/components/primitives';`}
        />
        <p>Import the styles once in your CSS entry (Tailwind v4 first):</p>
        <CodeBlock
          title="app/globals.css"
          language="css"
          code={`@import "tailwindcss";
@import "filament-ui-react/tokens.css";
@import "filament-ui-react/components/primitives/primitives.css";
/* or everything: @import "filament-ui-react/styles.css"; */`}
        />
        <p>
          Full setup — theme variant, dark mode and per-category subpaths —
          is on the <Link href="/docs/installation">Installation</Link>{' '}
          page.
        </p>

        <h2 id="components">Components</h2>
        <div className="docs-card-grid">
          {CATEGORY_ORDER.map((category) => (
            <Link
              key={category}
              className="docs-card"
              href={`/docs/components#${category}`}
            >
              <h3>
                {CATEGORY_LABELS[category]}{' '}
                <span className="docs-muted">
                  {componentsInCategory(category).length}
                </span>
              </h3>
              <p>{CATEGORY_DESCRIPTIONS[category]}</p>
            </Link>
          ))}
        </div>

        <h2 id="backend">Works with any backend</h2>
        <p>
          Install one component, a category, or everything — then wire
          it to your API with adapter props: upload endpoints, table
          data sources, form submit, async options and action
          requests, plus headless hooks for the same contracts.
        </p>
        <div className="docs-card-grid">
          <Link className="docs-card" href="/docs/backend-adapters">
            <h3>Backend adapters</h3>
            <p>
              FileUpload upload endpoint, DataTable dataSource, Form
              endpoint, Select optionsEndpoint, Action request — any
              REST or custom transport.
            </p>
          </Link>
          <Link className="docs-card" href="/docs/hooks">
            <h3>Hooks</h3>
            <p>
              useResource, useTableQuery, useForm, useUpload and
              useAsyncOptions with typed state and props bundles.
            </p>
          </Link>
          <Link className="docs-card" href="/docs/cli">
            <h3>CLI — add only what you need</h3>
            <p>
              npx filament-ui-react add button copies just that
              component and its dependencies into your project,
              shadcn-style. Or use tree-shakeable package subpaths.
            </p>
          </Link>
        </div>

        <h2 id="ai">For AI agents</h2>
        <p>
          Machine-readable docs are generated from the same metadata
          as these pages: <a href="/llms.txt">llms.txt</a>,{' '}
          <a href="/llms-full.txt">llms-full.txt</a> (every component
          and prop), and per-component markdown at{' '}
          <code>/ai/&lt;slug&gt;.md</code> — or use the Copy for AI
          button on any component page.
        </p>

        <h2 id="demo">Live demo</h2>
        <p>
          The <Link href="/admin">admin dashboard</Link> is the demo itself,
          not a screenshot: sidebar, global search, database notifications,
          Shop and HR dashboards. The tenancy{' '}
          <Link href="/app">app panel</Link> shows the topbar layout.
        </p>

        <PrevNext href="/docs" />
      </article>
      <DocsToc items={TOC} />
    </div>
  );
}
