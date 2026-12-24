<div align="center">

<img src="public/logo.svg" alt="filament-ui-react logo" width="128" height="128" />

# filament-ui-react

**The Filament UI system, recreated in React + TypeScript — 185 components, any backend.**

[![npm version](https://img.shields.io/npm/v/filament-ui-react.svg)](https://www.npmjs.com/package/filament-ui-react)
[![npm downloads](https://img.shields.io/npm/dm/filament-ui-react.svg)](https://www.npmjs.com/package/filament-ui-react)
[![license](https://img.shields.io/npm/l/filament-ui-react.svg)](https://github.com/ursolom/filament-ui-react/blob/main/LICENSE)
[![types](https://img.shields.io/npm/types/filament-ui-react.svg)](https://www.npmjs.com/package/filament-ui-react)
[![CI](https://github.com/ursolom/filament-ui-react/actions/workflows/ci.yml/badge.svg)](https://github.com/ursolom/filament-ui-react/actions/workflows/ci.yml)
[![GitHub stars](https://img.shields.io/github/stars/ursolom/filament-ui-react?style=social)](https://github.com/ursolom/filament-ui-react/stargazers)

[**Documentation**](https://filament-ui-react.vercel.app/docs) ·
[**Live demo**](https://filament-ui-react-demo.vercel.app/admin) ·
[**npm**](https://www.npmjs.com/package/filament-ui-react) ·
[**Changelog**](https://github.com/ursolom/filament-ui-react/blob/main/CHANGELOG.md)

```bash
npm install filament-ui-react
```

</div>

**The Filament UI system, recreated in React + TypeScript.**
185 admin/dashboard components across 10 categories — forms, tables,
infolists, actions, panels, widgets, notifications, navigation,
schemas and primitives — with Filament's design tokens, layout shell,
light/dark/system themes and RTL support. Wire every data-driven
component to **any backend** through adapter props and hooks, install
the package tree-shakeably, or copy only the components you need with
the shadcn-style CLI.

- 📚 **Documentation:** https://filament-ui-react.vercel.app/docs
- 🚀 **Live demo** (the official Filament Demo rebuilt with this
  package — Next.js + Go API, Prisma Postgres-ready; the public
  demo currently runs on seeded in-memory data until its
  `DATABASE_URL` is configured):
  https://filament-ui-react-demo.vercel.app
- 🐙 **GitHub:** https://github.com/ursolom/filament-ui-react
- 📦 **npm:** https://www.npmjs.com/package/filament-ui-react
  · current version **0.1.10** · [changelog](https://github.com/ursolom/filament-ui-react/blob/main/CHANGELOG.md)

> Independent React recreation of the Filament design system.
> Not affiliated with the Filament team; if you run Laravel, use
> [Filament](https://filamentphp.com) itself.

## Screenshots

The live demo — the official Filament Demo rebuilt with this package
(Next.js + Go API routes, Prisma Postgres-ready — the public
instance currently runs on seeded in-memory data until its
`DATABASE_URL` is configured), consuming
`filament-ui-react` from npm exactly like any external user:
**https://filament-ui-react-demo.vercel.app/admin**

![filament-ui-react demo dashboard in light mode with sidebar, welcome widget and features overview](https://raw.githubusercontent.com/ursolom/filament-ui-react/main/public/screenshots/dashboard-light.webp)

| Dark mode dashboard | Products table (server search, filters, sort, pagination) |
|---|---|
| ![Demo dashboard in dark mode](https://raw.githubusercontent.com/ursolom/filament-ui-react/main/public/screenshots/dashboard-dark.webp) | ![Products list table with stat widgets, search and sortable columns](https://raw.githubusercontent.com/ursolom/filament-ui-react/main/public/screenshots/products-table-light.webp) |

| Create form (rich editor, file upload, sections) | Orders table in dark mode |
|---|---|
| ![Create product form with rich text editor, image upload and status sidebar](https://raw.githubusercontent.com/ursolom/filament-ui-react/main/public/screenshots/product-form-light.webp) | ![Orders table in dark mode](https://raw.githubusercontent.com/ursolom/filament-ui-react/main/public/screenshots/orders-table-dark.webp) |

![HR dashboard with charts and widgets](https://raw.githubusercontent.com/ursolom/filament-ui-react/main/public/screenshots/hr-dashboard-light.webp)

## Why

- **Complete admin surface** — list/create/edit/view record pages,
  server tables with search/filters/sort/pagination, form builder
  fields (rich & markdown editors, file upload, repeater, builder,
  wizard), infolists, actions with confirmation/form modals, stats &
  chart widgets, database notifications, Cmd+K global search.
- **Any backend** — Laravel, Rails, Django/DRF, FastAPI, Go, Node,
  GraphQL-through-a-handler: every component takes an endpoint object
  or a handler function. Auth-header factories, response/data/error
  mapping, and validation errors (`{errors:{field:[msg]}}`) land on
  the right fields automatically.
- **Install only what you use** — per-component subpath imports
  (`filament-ui-react/components/primitives/button`), category
  barrels, or the CLI that copies source + only its transitive
  dependencies into your project, shadcn-style. You own the code.
- **Small by default** — modules register only their own hard-coded
  icons; heavy editors (TipTap, EasyMDE, FilePond, noUiSlider,
  Chart.js) load lazily behind dynamic imports.
- **Typed & controlled** — React 18/19, TypeScript declarations for
  every entry, `'use client'` banners for Next.js Server Components,
  controlled `value`/`onChange` everywhere.

## Installation

```bash
npm install filament-ui-react
```

```bash
bun add filament-ui-react
```

```bash
pnpm add filament-ui-react
```

```bash
yarn add filament-ui-react
```

React 18 or 19 is a peer dependency. Styles are Tailwind CSS v4
source sheets (they use `@apply`), processed by your Tailwind
pipeline (`@tailwindcss/vite` or `@tailwindcss/postcss`) — import
them after Tailwind itself:

```css
/* app/globals.css */
@import "tailwindcss";
/* Tailwind v4 automatic content detection skips node_modules, so
   without this the utility classes used inside filament-ui-react
   components are not generated. Adjust the relative path to your
   CSS entry's location. */
@source "../node_modules/filament-ui-react/dist";
@import "filament-ui-react/styles.css"; /* everything */
/* …or only what you use:
@import "filament-ui-react/tokens.css";
@import "filament-ui-react/components/primitives.css";
@import "filament-ui-react/components/forms.css";
*/
```

## Quick start

```tsx
import { useState } from 'react';
import { Button } from 'filament-ui-react/components/primitives/button';
import { TextInput } from 'filament-ui-react/components/forms/text-input';
import { Card } from 'filament-ui-react/components/primitives/card';

export function CreateProduct() {
  const [name, setName] = useState('');
  return (
    <Card>
      <TextInput name="name" label="Name" required
        value={name} onChange={(v) => setName(String(v ?? ''))} />
      <Button icon="o-check" onClick={() => save({ name })}>
        Create
      </Button>
    </Card>
  );
}
```

Import a single component, a whole category, or everything — each of
the 185 components has its own subpath, plus a flat alias:

```tsx
import { Button } from 'filament-ui-react/components/primitives/button';
import { Badge } from 'filament-ui-react/components/badge';       // flat alias
import { TextInput, Select } from 'filament-ui-react/components/forms';
import { Card } from 'filament-ui-react';                          // everything
import { SimpleLayout } from 'filament-ui-react/layout';
import { applyThemeVariant, applyThemeMode } from 'filament-ui-react/tokens';

applyThemeVariant('demo');       // 'demo' = Blue/Albert Sans (demo look)
                                 // 'production' = Amber/Inter (Filament defaults)
applyThemeMode('system');        // 'light' | 'dark' | 'system'
```

Component, category and layout entries carry a `'use client'` banner,
so they import cleanly from React Server Components in Next.js.
`filament-ui-react/tokens` and `filament-ui-react/state` are
server-safe; the store's React bindings live in
`filament-ui-react/state/react` and ship no demo data — pass your own
seed builder or start from an empty envelope.

## Or copy only what you need (CLI)

shadcn-style: copies component source + only its transitive
dependencies into your project (default
`src/components/filament-ui-react/`); missing npm dependencies install
with your detected package manager, and re-running never overwrites
your edits without `--overwrite`.

```bash
npx filament-ui-react init
npx filament-ui-react add button
npx filament-ui-react add text-input file-upload select
npx filament-ui-react add forms   # a whole category
npx filament-ui-react add hooks   # hooks + adapters
npx filament-ui-react list        # browse the registry
```

`bunx filament-ui-react …` and `pnpm dlx filament-ui-react …` work
the same way. Guide: https://filament-ui-react.vercel.app/docs/cli

## Any backend: adapters + hooks

Every data-driven component accepts an **endpoint object** or a
**handler function** — never fork a component to change transport.
Headers can be a factory for fresh auth tokens; non-2xx responses
throw `AdapterHttpError` with status + body.

```tsx
// File upload → your endpoint + database (persist item.path)
<FileUpload name="avatar" label="Avatar" image avatar
  value={file} onChange={setFile}
  upload={{
    url: '/api/uploads', fieldName: 'image',
    headers: () => ({ Authorization: 'Bearer ' + getToken() }),
    deleteUrl: '/api/uploads/{id}',
  }}
  onUploadError={(e) => toast.error(e.message)} />
// Handler form for presigned S3/tus, plus resumable chunked uploads:
// upload={async ({ file, onProgress, signal }) => ({ path, url })}

// Server table — search/filter/sort/pagination run on your backend
<DataTable searchable columns={columns} filters={filters}
  dataSource={createTableDataSource({ url: '/api/products' })} />
// GET ?search&page&per_page&sort&direction&filter[status]=
// -> { data: [...], total: n }  (Laravel/DRF shapes also map)

// Form create/update — schema state is the payload, 422s map to fields
<Schema state={data} onStateChange={setData}>
  <Form endpoint={{ url: '/api/products/' + id, method: 'PATCH' }}
    onSubmitSuccess={() => toast.success('Saved')}>
    <TextInput name="name" label="Name" required />
  </Form>
</Schema>

// Async select options
<Select name="brand_id" label="Brand" searchable
  value={brandId} onChange={setBrandId}
  optionsEndpoint={{ url: '/api/brands' }} />

// Action backend call (before -> request -> onRun -> after)
const deleteAction: ActionDef<Product> = {
  name: 'delete', label: 'Delete', icon: 'o-trash', color: 'danger',
  requiresConfirmation: true,
  request: { url: '/api/products/{id}', method: 'DELETE', noBody: true },
  successNotificationTitle: 'Deleted',
};
```

Headless equivalents live in `filament-ui-react/hooks` —
`useResource`, `useTableQuery`, `useForm`, `useUpload` (incl.
resumable), `useAsyncOptions` — and the shared contracts in
`filament-ui-react/adapters`. Cloudinary direct uploads are built in
(`createCloudinaryUploadAdapter`, chunked resumable variant); see
[docs/CLOUDINARY.md](docs/CLOUDINARY.md) for the signing contract.

Guides:
[backend adapters](https://filament-ui-react.vercel.app/docs/backend-adapters) ·
[hooks](https://filament-ui-react.vercel.app/docs/hooks)

> Always re-validate and re-authorize on the server — client
> adapters are UX, not security.

## Icons: Heroicons by default, any package you like

Icons are named the Filament way (`o-bolt`, `s-eye`,
`heroicon-m-pencil`) and resolved through a small registry. Library
modules register exactly the Heroicons they hard-code, so bundles
stay small. Names you pass yourself are yours to register once —
from `@heroicons/react`, or from **any other icon package**: the
registry accepts any component that renders an `<svg>` with the
usual SVG props, including the `forwardRef` components Lucide,
Tabler and Phosphor ship.

```tsx
import { registerIcons, Icon, Button } from 'filament-ui-react';
import { RocketLaunchIcon } from '@heroicons/react/24/outline';
import { Rocket, FlaskConical } from 'lucide-react';
import { IconHome } from '@tabler/icons-react';

registerIcons({
  outline: {
    RocketLaunchIcon,                 // Heroicon (default set)
    BeakerIcon: FlaskConical,         // Lucide, under a Filament name
    HomeIcon: IconHome,               // Tabler — replaces the built-in
  },
});

<Button icon="o-rocket-launch">Deploy</Button>
<Icon name="o-beaker" size="lg" />
```

- Keys are component names (PascalCase + `Icon`); sets are `outline`,
  `solid`, `mini`, `micro`. A glyph registered in one set still
  answers names from the other.
- Registering under a built-in name (`HomeIcon`, `ChevronDownIcon`,
  …) replaces that glyph inside library components too.
- The `fi-icon` classes size glyphs on the Filament scale
  (xs 12px → 2xl 32px), whatever a library's default
  width/height say.
- Prefer zero setup? `import 'filament-ui-react/icons'` registers
  every Heroicon the library references, at the cost of bundling
  them all.
- An unregistered name renders a sized placeholder and warns in
  development — layout never collapses.

Guide: https://filament-ui-react.vercel.app/docs/icons

## For AI agents 🤖

Built AI-first: your coding agent can learn the whole library from
machine-readable docs instead of guessing APIs. Point it at any of
these — they are generated from the same source metadata as the
human docs, so they never drift:

| File | What it is | Use it when |
|---|---|---|
| [`SKILL.md`](SKILL.md) (also in the npm tarball) | Agent skill: install, CSS setup, backend wiring patterns, conventions, gotchas | Drop it in your repo / agent skills folder before asking for a dashboard |
| [`llms.txt`](https://filament-ui-react.vercel.app/llms.txt) | Essentials + index of everything | First fetch — small, orients the agent |
| [`llms-full.txt`](https://filament-ui-react.vercel.app/llms-full.txt) | Every component, props, examples, backend wiring (~300 KB) | Agent has a big context window and you want zero guessing |
| `https://filament-ui-react.vercel.app/ai/<slug>.md` | One component per file, e.g. [`/ai/file-upload.md`](https://filament-ui-react.vercel.app/ai/file-upload.md), `/ai/data-table.md` | Targeted work on a single component |
| Copy for AI button (docs site) | Same per-component markdown, one click | Pasting into ChatGPT/Claude by hand |

Example prompt that works well:

> Read https://filament-ui-react.vercel.app/llms.txt and
> https://filament-ui-react.vercel.app/ai/data-table.md, then build
> me a products admin page with filament-ui-react: server-side
> search/filter/pagination against `GET /api/products`, create/edit
> in a form modal, delete with confirmation. Install only the
> components you use.

Tips for agents (also in `SKILL.md`): import per-component
subpaths, add the Tailwind `@source` line for `node_modules`, wire
data through adapter props/hooks instead of client-side filtering,
and register any icon names you pass yourself.

## How it was built

- **Evidence-based recreation** — every component, token and
  interaction was measured against the pinned Filament 5.x
  production sources and the official Demo (DOM/computed-CSS
  comparisons at the same viewport), not eyeballed. Production
  defaults (Amber/Zinc/Inter) and Demo overrides (Blue/Albert Sans,
  no admin topbar) are separate theme variants.
- **React translation, not a port** — PHP fluent builders become
  typed props and composition; Livewire round-trips become
  controlled state + adapter props/hooks; Alpine behaviors become
  keyboard/focus models in React. No Livewire, no PHP at runtime.
- **Server-first data** — tables, selects, uploads and actions
  never filter/sort/paginate client-side over a dumped dataset:
  search, filters, sorting and pagination are query parameters your
  backend answers over the whole dataset (the demo's Go API does
  exactly this, per-resource, with DTO projection and relations
  included in the same query — no N+1, no over-fetching).
- **Verified like a product** — 400+ unit tests, consumer smoke
  tests (Vite + Next.js), axe accessibility checks, Playwright
  visual comparisons against the official demo, and bundle budgets
  per entry point (heavy editors load lazily).

## Architecture & structure

```
src/
  components/   185 components in 10 categories
                (primitives, forms, tables, schemas, actions,
                 infolists, widgets, navigation, panels,
                 notifications) — each with its own subpath export
  layout/       admin/app shells: sidebar, global search,
                database notifications, user menu, theme controls
  tokens/       design tokens + theme variants (production/demo)
                and light/dark/system mode, applied before first paint
  state/        optional versioned store (server-safe core,
                React bindings in state/react)
  adapters.ts   any-backend contracts (endpoint objects / handlers)
  hooks.ts      useResource, useTableQuery, useForm, useUpload,
                useAsyncOptions
  docs/         this documentation site's data + live examples
app/            Next.js docs site (SSG + ISR), /llms.txt, /ai/*.md
registry/       shadcn-style CLI registry (copy-in source)
bin/cli.mjs     npx filament-ui-react init | add | list
```

Two repos, one direction of dependency:

| Repo | What | Stack |
|---|---|---|
| `filament-ui-react` (this one) | npm package + docs + CLI | React 19, TypeScript, Tailwind CSS v4, tsup (ESM+CJS+types) |
| [`filament-ui-react-demo`](https://github.com/ursolom/filament-ui-react-demo) | the live demo, external consumer | Next.js, Go `route.go` API, Prisma Postgres-ready (public demo currently on seeded in-memory data), real auth |

The demo never imports library source relatively — it installs the
published package from npm, so if it works in the demo, it works in
your app.

## Requirements

- **React 18 or 19** (peer dependency) + ReactDOM
- **Tailwind CSS v4** in your pipeline (`@tailwindcss/vite` or
  `@tailwindcss/postcss`) — styles ship as Tailwind source sheets
- TypeScript optional (declarations included); Node/Bun/pnpm/yarn
  all work for install
- A backend of any kind for data-driven components — or none at
  all: every component also works controlled with local state

## Development

This repo is the **package + docs site only**; the demo is a
separate repo consuming the package from outside
([filament-ui-react-demo](https://github.com/ursolom/filament-ui-react-demo)).

```bash
bun install
bun run dev            # docs site (http://localhost:3000/docs)
bun run build          # docs site build
bun run build:package  # package dist (ESM + CJS + types + CSS)
bun run test           # vitest
bun run lint           # tsc --noEmit
```

No environment variables are needed. Architecture and layer rules:
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Contributing:
[CONTRIBUTING.md](CONTRIBUTING.md).

## Community

- 🐛 [Report a bug](https://github.com/ursolom/filament-ui-react/issues/new?template=bug_report.yml)
- 💡 [Request a feature](https://github.com/ursolom/filament-ui-react/issues/new?template=feature_request.yml)
- 🤝 [Contributing guide](CONTRIBUTING.md)
- 🔒 [Security policy](SECURITY.md)

## License

[MIT](https://github.com/ursolom/filament-ui-react/blob/main/LICENSE) © Soliman Ramadan.

Filament is a trademark of its respective owners; Heroicons are by
the Tailwind CSS team. This project is an independent recreation and
is not affiliated with or endorsed by either.
