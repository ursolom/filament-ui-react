# Architecture & reuse guide

This repo is the **filament-ui-react package + its documentation
site**. The live demo is a separate repository
([filament-ui-react-demo](https://github.com/ursolom/filament-ui-react-demo))
that consumes the published package the way an external user would —
nothing demo-specific lives here.

## Layers

| Layer | Path | What lives there | May import |
| --- | --- | --- | --- |
| Tokens | `src/tokens/` | CSS custom properties (`tokens.css`), typed token registry, theme helpers, icon strategy | nothing |
| Components | `src/components/<category>/` | 185 components in 10 categories (`actions`, `forms`, `infolists`, `navigation`, `notifications`, `panels`, `primitives`, `schemas`, `tables`, `widgets`); one CSS sheet per category | tokens |
| Layout | `src/layout/` | App shell: sidebar/topbar chrome, panel layout | components, tokens |
| Adapters & hooks | `src/adapters.ts`, `src/hooks.ts` | The any-backend contracts (upload, table, form, options, actions) and their headless React hooks | components (types) |
| State | `src/state/` | Optional generic store with persistence; bring your own seed builder (`createStore({ buildSeed })`), no demo data ships | nothing (React only in `react.tsx`) |
| Docs site | `app/`, `src/docs/` | Next.js documentation: guides + one page per component | everything (consumer) |

The rule everything follows: **library layers never import the docs
site, and components never import demo/app data.** If a component
needs data, it takes a prop or an adapter. That is what lets a
single component be copied out by the CLI or imported by subpath
without dragging the rest along.

## Package entries

`src/index.ts` is the root entry (components + adapters + hooks +
layout + tokens). Every component also has a generated entry under
`src/entries/` backing its subpath
(`filament-ui-react/components/<category>/<slug>`, plus a flat
`filament-ui-react/components/<slug>` alias when unambiguous), and
there are category barrels plus `./layout`, `./tokens`, `./state`,
`./state/react`, `./adapters`, `./hooks` and `./icons` entries.
`scripts/generate-entries.mjs` regenerates the entries and the
`exports` map in `package.json` from the component inventory in
`src/docs/components-data.ts` — rerun it (or `bun run build:package`,
which does) after adding or renaming a component; never hand-edit
generated entries.

`bun run build:package` produces `dist/` with tsup: ESM + CJS +
TypeScript declarations per entry, `'use client'` banners on
component/category/layout entries (server-safe entries like
`./tokens` and `./state` have none), and the CSS sheets copied
verbatim — they use Tailwind v4 `@apply`, so the consumer's Tailwind
pipeline processes them (see the README styles section).

## Icons

Icons are named the Filament way (`o-bolt`, `s-eye`,
`heroicon-m-pencil`) and resolved through the registry in
`src/components/primitives/Icon.tsx`. Each library module registers
exactly the Heroicons it hard-codes (generated blocks, see
`scripts/generate-icon-registry.mjs`), so importing one component
does not bundle the whole set. Consumer-passed names are registered
with `registerIcons()` — the value may be a Heroicon or any other
package's SVG component (Lucide, Tabler, Phosphor, react-icons,
custom) — or opt into every library glyph with
`import 'filament-ui-react/icons'` (`src/icons.ts`, generated).
`sideEffects` in `package.json` marks CSS and the icons entry so
bundlers do not tree-shake the registration away.

## Backend adapters

Data-driven components never fetch hard-coded URLs. They accept an
endpoint object (`{ url, method, headers, mapData, mapResponse, … }`)
or a handler function; `src/adapters.ts` holds the shared transport
(header factories, `AdapterHttpError`, validation-error mapping for
Laravel/Rails/DRF/FastAPI shapes, upload/options/form contracts) and
`src/hooks.ts` wraps the same contracts headlessly (`useResource`,
`useTableQuery`, `useForm`, `useUpload`, `useAsyncOptions`).
Server-side search/filter/sort/pagination is the backend's job: the
table data source sends the full query and renders one page.

## CLI registry

`bin/cli.mjs` is the shadcn-style CLI (`init`, `add`, `list`). It
copies from `registry/`, a generated payload
(`scripts/generate-registry.mjs`, run by `prepack`, git-ignored but
shipped in the npm tarball) containing component source with barrel
imports rewritten to direct modules, so `add button` pulls only
Button's transitive dependencies. The CLI prints the exact
stylesheet imports for the copied categories and installs missing
npm dependencies with the detected package manager.

## Docs & AI docs

The docs site (`app/(docs)/docs`, content in `src/docs/`) renders
guides (installation, CLI, icons, backend adapters, hooks) and a
page per component with live preview, code, props and backend
examples. Machine-readable docs are generated, never hand-maintained:
`scripts/generate-ai-docs.mjs` writes `llms.txt`, `llms-full.txt`
and `public/ai/<slug>.md` from component metadata; `SKILL.md` at the
repo root is the hand-written agent summary shipped in the package.

## Theming

Two theme variants ship as token sets: `demo` (Blue primary, Albert
Sans — the look of the live demo) and `production` (Amber, Inter —
Filament's defaults). `applyThemeVariant('demo' | 'production')` and
`applyThemeMode('light' | 'dark' | 'system')` from
`filament-ui-react/tokens` switch them; mode persists and toggles the
`dark` class on `<html>`. Components use tokens and logical
properties only — no hard-coded colors — so RTL and dark mode work
without per-component overrides.

## Where new code goes

- New **reusable UI** → `src/components/<category>/`, exported from
  the category barrel, documented in `src/docs/components-data.ts`,
  then `bun run generate:entries && bun run generate:ai-docs`.
- New **backend behaviour** → an adapter contract in
  `src/adapters.ts` (+ hook in `src/hooks.ts`), consumed via props;
  never a fetch inside a component.
- New **glyphs a component hard-codes** → `bun run generate:icons`
  refreshes the registration blocks and `src/icons.ts`.
- **Demo-only** screens, seed data or API routes → the demo repo,
  not here.
