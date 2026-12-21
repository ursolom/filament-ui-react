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

## Simulated data latency

Demo data reads simulate a ~100 ms backend response so table skeletons
and widget loading placeholders briefly show before data arrives.
Central config: `src/demo/latency.ts` (`SIMULATED_LATENCY_MS`, default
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

## Docs

- `IMPLEMENTATION_PROGRESS.md` — phase inventory, gate reports, TODO-VERIFY
- `docs/visual-audit/` — pixel-parity audit vs demo.filamentphp.com
- `docs/visual-parity/` — earlier per-area parity notes (superseded by audit)
