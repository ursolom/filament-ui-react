# filament-ui-react

Filament 5.x production UI system and the official Filament Demo, recreated
in React 19 + TypeScript (frontend-only). Production components
(`packages/*` @ `5a081a5`) themed with Demo overrides (Blue primary,
Albert Sans, no admin topbar, SPA navigation, database notifications,
global search Cmd+K/Ctrl+K). The experimental `ui/` package is reference
only and its values are never substituted.

## Routes

- `/gallery` — component docs with top navigation
  (`/gallery/tokens`, `schemas`, `forms`, `infolists`, `notifications`,
  `actions`, `tables`, `widgets`, `navigation`, `panels`)
- `/admin` — Demo admin panel (Welcome/Shop/HR dashboards, 15 resources,
  12 relation managers); `/admin/login` (prefilled demo account)
- `/app` — tenancy panel (`/app/login`, `/app/register`, `/app/new`,
  `/app/{tenant}/settings`)

State is centralized in `src/state/` with LocalStorage persistence
(versioned envelope, backup/quarantine recovery, seed/reset/factory
reset in the user menu). No backend; uploads are client-side only.

## Motion modes

Classic (default, pixel-parity Filament) vs Smooth (وضع سلس —
animated page/tab/modal/toast/table/input transitions via CSS +
View Transitions). Toggle in the user menu or gallery top nav;
persisted in localStorage; `prefers-reduced-motion` disables
Smooth. See `docs/ARCHITECTURE.md` § Motion modes.

## Simulated data latency

Demo data reads simulate a ~100 ms backend response so table skeletons
and widget loading placeholders briefly show before data arrives.
Central config: `src/demo/lib/latency.ts` (`SIMULATED_LATENCY_MS`, default
100; override with `VITE_SIMULATED_LATENCY_MS` or
`setSimulatedLatencyMs(ms)`). Mutations are not delayed. Gallery demos
are unaffected. Tests set latency to 0.

## Scripts (bun)

```bash
bun install
bun run dev        # vite dev server, port 3000
bun run build      # production build (route + editor code-splitting)
bun run preview    # preview production build
bun run test       # vitest + React Testing Library
bun run smoke      # state smoke script
bun run lint       # tsc --noEmit
```

## Reusing the UI library in another dashboard

`src/tokens/`, `src/components/` and `src/layout/` form a reusable
library (entry `src/index.ts`); `src/demo/` and `src/gallery/` are
consumers and are never imported by the library layers. The package
is private and source-distributed via the `exports` map in
`package.json` — a consuming Vite + Tailwind v4 app imports the
TypeScript source directly:

```css
/* CSS entry: Tailwind first, then tokens + component sheets */
@import "tailwindcss";
@import "filament-ui-react/tokens.css";
@import "filament-ui-react/components/primitives/primitives.css";
/* or everything: @import "filament-ui-react/styles.css"; */
```

```tsx
import { Button } from 'filament-ui-react/components/primitives';
import { TextInput } from 'filament-ui-react/components/forms';
import { applyThemeVariant, applyThemeMode } from 'filament-ui-react/tokens';

applyThemeVariant('demo'); // 'demo' = Blue/Albert Sans, 'production' = Amber/Inter
applyThemeMode('system');  // toggles the `dark` class on <html>
```

The generic store in `src/state/` ships no demo data: pass your own
seed builder (`createStore({ buildSeed })` /
`<StoreProvider buildSeed={...}>`), or it starts from an empty
envelope. The demo injects `buildSeedState` from
`src/demo/lib/seed.ts` this way. Full layer map, import-direction
audit, collision aliases, dependency list and "where does new code
go" guide: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Docs

- `docs/ARCHITECTURE.md` — layers, import direction, reuse guide
- `IMPLEMENTATION_PROGRESS.md` — phase inventory, gate reports, TODO-VERIFY
- `docs/visual-audit/` — pixel-parity audit vs demo.filamentphp.com
- `docs/visual-parity/` — earlier per-area parity notes (superseded by audit)
