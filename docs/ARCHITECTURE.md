# Architecture & reuse guide

This repo is two things in one tree:

1. A **reusable Filament-style UI library** (`tokens`, `components`,
   `layout`, and optionally the generic `state` store).
2. Two **consumers** of that library: the official-Demo recreation
   (`demo`) and the component documentation gallery (`gallery`),
   composed by the app shell (`src/App.tsx`, `src/main.tsx`).

The library layers never import the consumers. That is the rule
everything below follows, so the library can be lifted into another
dashboard without dragging the demo along.

## Layers

| Layer | Path | What lives there | May import |
| --- | --- | --- | --- |
| Tokens | `src/tokens/` | CSS custom properties (`tokens.css`), typed token registry, theme/dark-mode helpers, Heroicon strategy | nothing |
| Components | `src/components/<category>/` | `actions`, `forms`, `infolists`, `navigation`, `notifications`, `panels`, `primitives`, `schemas`, `tables`, `widgets`; one CSS sheet per category | tokens |
| Layout | `src/layout/` | App shell, page layout, sidebar/topbar chrome data, router helpers, theme controls | components, tokens |
| State | `src/state/` | Generic domain store, LocalStorage persistence (versioned envelope, backup/quarantine recovery), queries, relationships, React binding | nothing (React only in `react.tsx`) |
| Demo | `src/demo/` | The Demo recreation: panels, resources, pages, widgets, auth, engine, **seed data** (`lib/seed.ts`) | components, layout, tokens, state |
| Gallery | `src/gallery/` | Component docs pages | components, tokens |
| App shell | `src/App.tsx`, `src/main.tsx`, `src/index.css` | Route switcher (`/gallery`, `/admin`, `/app`), global CSS assembly | everything |

Library entry points: `src/index.ts` (components + layout + tokens),
`src/components/index.ts` (all categories), `src/layout/index.ts`,
`src/tokens/index.ts`, `src/state/index.ts`, `src/styles.css`
(aggregate stylesheet). The Vite app entry stays `src/main.tsx`.

### Import-direction audit

Verified by grepping every relative import (including CSS `@import`
and dynamic `import()`) under `src/` and classifying by layer.
Cross-layer edge counts at the time of writing:

| From ↓ / To → | tokens | components | layout | state | demo | gallery |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| tokens | – | 0 | 0 | 0 | 0 | 0 |
| components | 17 | – | 0 | 0 | 0 | 0 |
| layout | 3 | 10 | – | 0 | 0 | 0 |
| state | 0 | 0 | 0 | – | 0 | 0 |
| demo | 1 | 93 | 15 | 48 | – | 0 |
| gallery | 13 | 37 | 0 | 0 | 0 | – |
| app shell | 3 | 22 | 5 | 0 | 2 | 12 |

No lower layer imports `demo` or `gallery`, and `components` does
not import `state` (components are data-agnostic; hosts pass props).
Keep it that way: if a component needs demo data, the data belongs
in the demo and the component needs a prop.

### Root-barrel name collisions

Categories reuse some names. `src/components/index.ts` resolves all
17 colliding names with explicit exports (category barrels are
unchanged, so category imports keep their original names):

| Bare name (root barrel) | Aliased variant |
| --- | --- |
| primitives `Actions`, `Callout`, `EmptyState`, `Fieldset`, `Icon`, `Section`, `Tabs` | schemas versions as `SchemaActions`, `SchemaCallout`, `SchemaEmptyState`, `SchemaFieldset`, `SchemaIcon`, `SchemaSection`, `SchemaTabs` |
| forms `Toggle` (+ `ToggleProps`) | primitive switch as `PrimitiveToggle` (+ `PrimitiveToggleProps`) |
| widgets `WidgetGrid` | panels slot wrapper as `PanelWidgetGrid` |
| schemas `resolveVisibility` (also `resolveSchemaVisibility`) | navigation helper as `resolveNavigationVisibility` |
| `InputWrapper`, `ColumnSpan`/`ColumnStart`/`ColumnsConfig`, `SubNavigationPosition` | identical re-exports/duplicated union pinned to one source; panels union also as `PanelSubNavigationPosition` |

At the library entry (`src/index.ts`) one more pair exists: layout
keeps bare `SimpleLayout`, the panels frame is `PanelSimpleLayout`.

## Using the components in another dashboard

The package is `private` and source-distributed: consumers compile
the TypeScript source with their own Vite + Tailwind v4 setup
(`package.json` `exports` points at `src/`). Add it as a workspace
package or a `file:` dependency, then:

```bash
# runtime deps the components actually import
bun add react react-dom @heroicons/react
# styling pipeline (component CSS uses Tailwind v4 @apply)
bun add -d tailwindcss @tailwindcss/vite
# only if you use the rich/markdown/file/slider fields:
bun add @tiptap/core @tiptap/react @tiptap/extensions easymde \
  filepond filepond-plugin-file-validate-size \
  filepond-plugin-file-validate-type \
  filepond-plugin-image-exif-orientation \
  filepond-plugin-image-preview nouislider
# (plus the individual @tiptap/extension-* packages listed in
#  this repo's package.json — the editors lazy-load them)
```

CSS: import Tailwind first, then the token sheet and the component
sheets you use (or the aggregate). Order matters — tokens define
the custom properties every sheet consumes.

```css
/* your app's CSS entry */
@import "tailwindcss";
@import "filament-ui-react/tokens.css";
@import "filament-ui-react/components/primitives/primitives.css";
@import "filament-ui-react/components/forms/forms.css";
/* …or everything at once: @import "filament-ui-react/styles.css"; */
```

Theme: two axes, both on `<html>` (see `src/tokens/theme.ts`).

- `data-theme="demo"` — Blue primary, Albert Sans (the Demo look).
  `data-theme="production"` (or no attribute) — Amber primary,
  Inter (Filament defaults). Use `applyThemeVariant('demo' | 'production')`.
- Dark mode is the `dark` class on `<html>`; `applyThemeMode('system' | 'light' | 'dark')`
  toggles it, sets `color-scheme`, and persists the choice.
  For no flash of wrong theme, inline the pre-paint snippet from
  this repo's `index.html` in your own HTML head.
- Fonts are not bundled: load Albert Sans / Inter yourself
  (the app uses Bunny Fonts, see `index.html`).

Components: import from a category subpath to keep bundles small,
or from the root for convenience. Deep file imports
(`.../components/forms/Toggle`) are not part of the public API —
the `exports` map only exposes category barrels and CSS.

```tsx
import { Button, Section } from 'filament-ui-react/components/primitives';
import { TextInput, Toggle } from 'filament-ui-react/components/forms';
import { applyThemeVariant, applyThemeMode } from 'filament-ui-react/tokens';

applyThemeVariant('demo');
applyThemeMode('system');

export function SettingsCard() {
  return (
    <Section heading="Settings">
      <TextInput
        label="Name"
        value={name}
        onChange={(value) => setName(String(value ?? ''))}
      />
      <Toggle label="Enabled" checked={enabled} onChange={setEnabled} />
      <Button onClick={save}>Save</Button>
    </Section>
  );
}
```

(Check each component's props in its category barrel / gallery page;
the snippet shows import shape, not a full form.)

## State store & seed injection

`src/state/` is a generic store: normalised entity maps, typed
CRUD, relationships, queries, and LocalStorage persistence with
recovery. It ships **no seed data**. Fresh, corrupt, or
storage-unavailable loads — and `resetDemoData()` / `factoryReset()`
— build their starting envelope through an injected builder:

```ts
import { createStore } from 'filament-ui-react/state';
// or in React: <StoreProvider buildSeed={...}> from the same entry

const store = createStore({
  // (profile, appVersion) => AppState
  buildSeed: (profile, appVersion) => myInitialState(profile, appVersion),
});
```

Without `buildSeed`, the store starts from `buildEmptyState()`: a
valid envelope with every collection empty and no session user.
`loadEnvelope(adapter, { buildSeed })` accepts the same option.

The demo injects its deterministic seed this way
(`src/demo/DemoRoot.tsx` passes `buildSeedState` from
`src/demo/lib/seed.ts`), which is why demo behaviour is unchanged
while the state layer stays reusable. Tests/scripts that need demo
data import the seed from `src/demo/lib/seed` and pass it the same
way (`tests/store.test.ts`, `scripts/state-smoke.ts`).

Note the entity types in `src/state/types.ts` are the Demo's 23
models; reusing the store for a different domain means replacing
that type layer (and `relationships.ts`/`enums.ts`) — the store,
persistence, and query machinery are domain-agnostic.

## Where new demo code goes

```
src/demo/
  DemoApp.tsx / DemoRoot.tsx   panel routing; store + notification providers
  auth/                        login/register/password routes
  components/                  demo-only shared bits (404, missing record)
  engine/                      resource engine: list/form/view pages,
                               relation managers, actions, save-record
  hooks/                       useDemoCtx, simulated-latency loading
  lib/                         seed.ts, latency.ts, formatting, metrics
  panels/
    admin/
      AdminPanel.tsx           panel definition / route table
      pages/                   dashboards & custom pages (Welcome, Shop, HR)
      widgets/                 dashboard widgets (shop/, hr/)
      resources/<Name>/        one folder per resource, e.g. Product/
        <Name>Resource.tsx     resource definition (nav, routes, config)
        index.ts               barrel
        pages/                 List<Name>s, Create<Name>, Edit<Name>, View<Name>
        relation-managers/     relation manager definitions
        schemas/               form/infolist schema builders
        tables/                table definition (columns, filters, actions)
        actions/               resource-specific actions
        widgets/               resource widgets (header/footer stats)
    app/                       tenancy panel
    shared/                    shell chrome shared by both panels
  styles/demo.css              demo-only CSS (never imported by library)
  types/                       demo engine/context/resource types
```

Rules of thumb:

- New **resource** → `panels/admin/resources/<Name>/` with the
  subfolders above (only the ones it needs); register it in the
  admin panel definition.
- New **dashboard/custom page** → `panels/admin/pages/`; its
  widgets → `panels/admin/widgets/`.
- New **reusable UI** (no demo data, no store access) →
  `src/components/<category>/` + export from the category barrel +
  a gallery page. If it needs demo entities, it is not reusable
  yet — parameterise it or keep it in `src/demo/`.
- New **seed data** → `src/demo/lib/seed.ts` only; never back into
  `src/state/`.

## Motion modes: Classic vs Smooth (وضع سلس)

Two dashboard modes, toggled in the user-menu dropdown (next to
the theme switcher) and in the gallery docs top nav, persisted
in `localStorage['filament:motion:mode']` and applied as
`data-motion="classic|smooth"` on `<html>`
(`src/layout/motion.ts`, `MotionControls.tsx`, `motion.css`).

- **Classic (default)** — the pixel-parity Filament behaviour,
  unchanged. Every smooth rule is scoped under
  `html[data-motion='smooth']`, and `motion.css` is imported
  last, so Classic rendering is byte-identical.
- **Smooth** — everything animated: page transitions via the
  View Transitions API (`document.startViewTransition`, instant
  fallback), sliding tab/sidebar active indicator (FLIP + WAAPI
  in `initSlidingIndicators`), modal/dropdown/toast enter-exit,
  table-row stagger + hover, skeleton shimmer, input focus
  lift/caret/label, button press, sidebar group expand, chart
  draw-in. Transform/opacity only — no layout shift, RTL-safe
  (physical rects + `[dir='rtl']` keyframe variants).
- **Smooth, deepened** — Word-style gliding caret in text
  inputs/textareas (`components/forms/SmoothCaret.tsx`: canvas
  measurement, mask dots for passwords, wrap/scroll/RTL, native
  fallback); mobile-app directional page slides (forward from
  inline-end with parallax background, back reversed, siblings
  crossfade — `navDirection` + history stack in `router.ts`,
  named `fi-main` element, WAAPI fallback); shared-element
  morph from table row title/image into the page header
  (`initSharedElementMorph`); KPI numbers count up/down
  (`AnimatedStatValue`); theme toggle circular reveal from the
  button (`withThemeTransition` clip-path circle); command
  palette morphs expanding from the sidebar search box; search
  results (global + table) fade out, stagger in, height FLIP,
  shimmer while loading; tab panels slide by index direction;
  badge counts pop on change; deleted rows collapse with an
  undo-toast progress bar; skeletons blur-morph into content;
  drag-reorder rows lift with shadow while siblings FLIP-slide.
- **Reduced motion** — `prefers-reduced-motion: reduce` always
  wins: smooth animations/transitions and view transitions are
  disabled even when Smooth is selected.

Implementation choice: pure CSS + WAAPI + View Transitions.
framer-motion (~35–50 kB gzip) and GSAP (~25 kB gzip) were
evaluated and rejected — the same effects cost ~0 kB JS here,
keeping the code-split initial bundle unchanged.

## Next.js + Go + Prisma layout (2026-12-21)

Monorepo-style areas in one repo (no workspace tooling needed yet):

| Area | Path | Notes |
| --- | --- | --- |
| Library | `src/components`, `src/tokens`, `src/layout`, `src/state` | reusable, never imports consumers |
| Dashboard (standalone) | `src/demo` + `app/(demo)` | admin/app panels, separate from docs |
| Docs | `app/(docs)/docs`, `src/docs`, `src/gallery` | Filament-style sections + shadcn-style component pages, SSG/ISR 1h + cache headers |
| Go API | `app/api/**/route.go`, `internal/` | Next experimental goRoutes, net/http, pgx |
| Prisma | `prisma/` | schema (23 models), migrations, seed |
| Design/summary | `docs/NEXTJS_GO_PRISMA_DESIGN.md`, `docs/OVERNIGHT_SUMMARY.md` | decisions + per-page status |

Both modes: Classic = pixel parity surface; Smooth = motion layer
scoped under `html[data-motion='smooth']`, documented at /docs/modes.
