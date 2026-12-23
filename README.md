# filament-ui-react

[![npm version](https://img.shields.io/npm/v/filament-ui-react.svg)](https://www.npmjs.com/package/filament-ui-react)
[![npm downloads](https://img.shields.io/npm/dm/filament-ui-react.svg)](https://www.npmjs.com/package/filament-ui-react)
[![license](https://img.shields.io/npm/l/filament-ui-react.svg)](LICENSE)
[![types](https://img.shields.io/npm/types/filament-ui-react.svg)](https://www.npmjs.com/package/filament-ui-react)
[![CI](https://github.com/ursolom/filament-ui-react/actions/workflows/ci.yml/badge.svg)](https://github.com/ursolom/filament-ui-react/actions/workflows/ci.yml)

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
  package — Next.js + Go API + Prisma Postgres):
  https://filament-ui-react-demo.vercel.app
- 🐙 **GitHub:** https://github.com/ursolom/filament-ui-react
- 📦 **npm:** https://www.npmjs.com/package/filament-ui-react
  · current version **0.1.0** · [changelog](CHANGELOG.md)

> Independent React recreation of the Filament design system.
> Not affiliated with the Filament team; if you run Laravel, use
> [Filament](https://filamentphp.com) itself.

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

## For AI agents

Machine-readable docs ship with the package and the docs site —
fetch these instead of guessing APIs:

- [`SKILL.md`](SKILL.md) — agent skill: install, backend wiring,
  conventions
- https://filament-ui-react.vercel.app/llms.txt — essentials + index
- https://filament-ui-react.vercel.app/llms-full.txt — every
  component, props, backend wiring
- `https://filament-ui-react.vercel.app/ai/<slug>.md` — one
  component (e.g. `/ai/file-upload.md`)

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

## License

[MIT](LICENSE) © Soliman Ramadan.

Filament is a trademark of its respective owners; Heroicons are by
the Tailwind CSS team. This project is an independent recreation and
is not affiliated with or endorsed by either.
