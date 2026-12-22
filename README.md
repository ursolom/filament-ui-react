# filament-ui-react

Filament 5.x production UI system and the official Filament Demo, recreated
in React 19 + TypeScript on Next.js 16.5, with a Go `route.go` API
as the only backend (no TypeScript/Node API fallback) and Prisma
Postgres (see docs/NEXTJS_GO_PRISMA_DESIGN.md). Production components
(`packages/*` @ `5a081a5`) themed with Demo overrides (Blue primary,
Albert Sans, no admin topbar, SPA navigation, database notifications,
global search Cmd+K/Ctrl+K). The experimental `ui/` package is reference
only and its values are never substituted.

## Routes

- `/docs` — documentation: getting started, guides, and a page per
  component (`/docs/components/[slug]`) with live preview, code,
  installation, usage and props
- `/admin` — Demo admin panel (Welcome/Shop/HR dashboards, 15 resources,
  12 relation managers); `/admin/login` (prefilled demo account)
- `/app` — tenancy panel (`/app/login`, `/app/register`, `/app/new`,
  `/app/{tenant}/settings`)

State is centralized in `src/state/`, hydrated per resource from
the Go API (`/api/collections/{name}`, see API below) with
LocalStorage as offline fallback. Docs live at
`/docs` (static/ISR; the retired `/gallery` redirects there),
dashboard at `/admin`.

## Authentication

Real credential auth, served by the Go API (`internal/auth/`,
behind the single catch-all `app/api/[[...path]]/route.go`):

- `POST /api/auth/login` — verifies email + password, sets the
  session cookie. Failures are a generic `401`.
- `POST /api/auth/register` — creates an account and signs it in.
- `GET /api/auth/session` — verifies the cookie and returns the
  user (never the password hash), or `{"user": null}`.
- `POST /api/auth/logout` — clears the cookie.

Passwords are hashed with PBKDF2-HMAC-SHA256 (210,000 iterations,
32-byte key, random salt; encoded `pbkdf2$210000$salt$hash`).
Sessions are stateless signed tokens
(`userId.expUnix.hmacSHA256hex`) in the `demo_session` cookie
(HttpOnly, SameSite=Lax — `None; Secure` for allowlisted
cross-origin frontends, see Deploy — Path=/; 7-day MaxAge with
"remember me",
otherwise a browser-session cookie with a 12-hour token). Tokens
are signed with the `AUTH_SECRET` environment variable — set it in
any real deployment; without it a documented public dev fallback
secret is used. `middleware.ts` guards `/admin/*` and `/app/*`
(login/register/password-reset/email-verification stay public) by
cookie presence; signature and expiry are verified by the session
endpoint.

Users are stored in Postgres table `auth_users`
(id, email unique, name, password_hash, created_at), created and
seeded on first use when `DATABASE_URL` is a direct `postgres://`
URL; otherwise an in-memory store seeded the same way is used.

Seeded public demo account (also prefilled on the login page,
mirroring the official Filament demo):

- Email: `admin@filamentphp.com`
- Password: `demo.Filament@2021!`

## API

Per-resource REST, served by the Go handlers in `internal/`. There
is no whole-state dump: `GET`/`PUT /api/state` return **410 Gone**
pointing at the endpoints below (the old response was all 23
collections, ~461 KB of seed; a 10-record page is ~8 KB).

**One function ≠ one endpoint.** Vercel Hobby caps a deployment at
12 Serverless Functions, and twelve individual `route.go` files
plus the panel pages exceeded it. So the whole API is one catch-all
file, `app/api/[[...path]]/route.go` — one function — and
`internal/api.Dispatch` routes internally to every endpoint below.
Adding an endpoint adds a `Dispatch` case, never another function.

| Endpoint | Description |
|---|---|
| `GET /api/health` | `{ok, backend, collections}` |
| `GET /api/collections/{name}` | Paginated listing (below) |
| `POST /api/collections/{name}` | Create record → 201 |
| `GET /api/collections/{name}/{id}` | One record |
| `PATCH /api/collections/{name}/{id}` | Partial merge (`id` immutable) |
| `PUT /api/collections/{name}/{id}` | Replace record |
| `DELETE /api/collections/{name}/{id}` | Delete record |
| `GET /api/collections/{name}/{id}/relations/{relation}` | Related records, paginated |
| `GET /api/stats` | Record count per collection |
| `GET /api/stats/{name}?groupBy=field[&sum=field]` | Group counts (and sums) |
| `GET /api/search?q=&limit=` | Global search, ≤ `limit` (default 10, max 50) per collection |
| `GET /api/notifications?unread=1&limit=` | Newest first; `POST /api/notifications/{id}/read` marks read |
| `POST /api/state/reset` | Reseed → `{ok:true}` |
| `POST /api/auth/login` · `register` · `logout`, `GET /api/auth/session` | Auth (unchanged) |

Listing parameters: `page` (1-based), `perPage` (default 25, max
100), `search` (case-insensitive substring; `q` also accepted),
`sort=field`, `dir=asc|desc`, and exact-match
`filter[field]=value` (repeatable). Response:
`{data, total, page, perPage, totalPages}`. Invalid field names,
directions or page numbers are 400; unknown collections/records
are 404. Numeric sort fields sort numerically, missing values sort
last in both directions.

Relations use a foreign-key convention — `{relation}` is a
collection name, and a record belongs to the parent when any of
these hold: `child.{singular(parent)}Id == id` (e.g.
`orders.customerId`), `child.{singular(parent)}Ids` is an array
containing `id` (e.g. `users.teamIds`), or the parent's
`{singular(relation)}Ids` array lists the child's id (e.g.
`customers.addressIds`). Unknown parent, relation or parent record
→ 404.

With `DATABASE_URL` set, collection queries run in SQL against the
Postgres `records` table (`WHERE collection=$1`,
`filter` → `data->>'field'=$n`, `search` → `data::text ILIKE`,
`ORDER BY`, `LIMIT`/`OFFSET`, `COUNT(*)`; values are always bound
parameters, field names are regex-validated). Without it, the
in-memory seed answers with identical semantics. Record writes
persist only the changed record; the `records` table is
authoritative for collections at boot.

## Motion modes

Classic (default, pixel-parity Filament) vs Smooth (وضع سلس —
animated page/tab/modal/toast/table/input transitions via CSS +
View Transitions). Toggle in the user menu or docs header;
persisted in localStorage; `prefers-reduced-motion` disables
Smooth. See `docs/ARCHITECTURE.md` § Motion modes.

## Simulated data latency

Demo data reads simulate a ~100 ms backend response so table skeletons
and widget loading placeholders briefly show before data arrives.
Central config: `src/demo/lib/latency.ts` (`SIMULATED_LATENCY_MS`, default
100; override with `VITE_SIMULATED_LATENCY_MS` or
`setSimulatedLatencyMs(ms)`). Mutations are not delayed. Docs demos
are unaffected. Tests set latency to 0.

## API runtime & deploy

Go is the only backend: `app/api/**/route.go` (shared code in
`internal/`) serves every `/api/*` route. There is no
TypeScript/Node fallback, so `next build` always requires a Go
1.24+ toolchain on PATH — verified: without one the build fails
with `Go not found on PATH; install Go 1.24 or newer`. Whether
Vercel's runtime can execute `route.go` handlers is **unverified**
(no evidence either way from this repo); do not assume a plain
Vercel deploy serves the API. Two supported shapes:

- **Self-host standalone (recommended)** — `output: 'standalone'`
  traces the server into `.next/standalone`; Next copies the
  compiled Go route executable with it (verified locally:
  `.next/standalone/.next/server/go-routes-*`, health/login/search
  smoke-tested from `node server.js`), so the runtime needs Node
  only. The `Dockerfile` packages exactly this: bun + Go 1.24
  builder, Node 22 runtime, `DATABASE_URL`/`AUTH_SECRET` as runtime
  env, healthcheck on `/api/health`.

  ```bash
  docker build -t filament-ui-react .
  docker run --rm -p 3000:3000 \
    -e DATABASE_URL="postgresql://user:password@host:5432/db?sslmode=require" \
    -e AUTH_SECRET="<random secret>" \
    filament-ui-react
  ```

  Without Docker: `bun run build` (Go on PATH), then
  `node .next/standalone/server.js` with `.next/static` copied to
  `.next/standalone/.next/static` — or plain `bun run start`.
- **Frontend-only host (e.g. Vercel) + Go API elsewhere** — deploy
  the pages with `NEXT_PUBLIC_API_BASE=https://your-go-host`
  (build-time env; `vercel.json` builds with `bun run build`, which
  still needs a Go toolchain at build time even though the API
  runs elsewhere — if the host's build image has no Go, build
  where Go exists and deploy prebuilt, e.g. `vercel build` locally
  then `vercel deploy --prebuilt`), run the standalone/Docker
  image on a Go-capable
  host, and set `CORS_ALLOWED_ORIGINS=https://your-frontend` on the
  API host. The Go handlers answer CORS preflights for allowlisted
  origins with credentials (exact origins, no wildcards), the
  session cookie becomes `SameSite=None; Secure` for those
  cross-origin HTTPS calls (so the API host needs HTTPS), and the
  frontend middleware skips its cookie-presence check since the
  cookie lives on the API origin — the client session check is the
  guard there.

Persistence: with `DATABASE_URL` set to a direct `postgres://` URL
the Go API persists to Postgres (`backend: "postgres"` on
`GET /api/health`); otherwise it runs on the in-memory seed
(`backend: "memory-seed"`, state and registered accounts reset on
restart). Writes are write-behind: only changed records are
mirrored and flushes coalesce over a 250 ms window (reset flushes
synchronously), so a crash can lose the last sub-second of writes.

Database (Go runtime / Prisma): `DATABASE_URL` must be a **direct**
`postgres://`/`postgresql://` URL — a `prisma+postgres://` Accelerate
URL does not work with pgx or with Prisma migrate/seed here. Then:

```bash
bunx prisma migrate deploy   # domain tables + records/app_state/auth_users
bun run db:seed              # app_state + records + hashed demo auth user
```

## Scripts (bun)

```bash
bun install
bun run dev        # next dev, port 3000 (Go API; needs Go on PATH)
bun run build      # next build (Go routes need a Go toolchain on PATH)
bun run start      # next start (production)
bun run test       # vitest + React Testing Library
bun run smoke      # state smoke script
bun run lint       # tsc --noEmit
bun run build:package # library dist/ (ESM + CJS + d.ts + CSS)
bun run db:seed    # seed app_state/records/auth_users (direct DATABASE_URL)
```

## Using filament-ui-react as a package

`src/tokens/`, `src/components/` and `src/layout/` form a reusable
library; the demo and docs are consumers and are never imported by
the library layers. The library builds to a publish-ready npm
package (`bun run build:package`, also run by `prepack`): ESM +
CJS bundles with TypeScript declarations in `dist/`, built by tsup
from the entry manifest in `src/entries/` (generated by
`scripts/generate-entries.mjs` from the component inventory in
`src/docs/components-data.ts` — rerun it after adding a component).

Install (once published; until then use a tarball from `npm pack`):

```bash
npm install filament-ui-react   # or bun / pnpm / yarn add
```

React 18 or 19 is a peer dependency. Tailwind CSS v4 is an
optional peer: the component stylesheets use `@apply`, so they are
processed by your Tailwind pipeline (`@tailwindcss/vite` or
`@tailwindcss/postcss`), imported after Tailwind itself:

```css
/* CSS entry */
@import "tailwindcss";
/* Required: Tailwind v4 automatic content detection skips
   node_modules, so without this the utility classes used inside
   filament-ui-react components are not generated. Adjust the
   relative path to your CSS entry's location. */
@source "../node_modules/filament-ui-react/dist";
@import "filament-ui-react/styles.css"; /* everything */
/* …or only what you use:
@import "filament-ui-react/tokens.css";
@import "filament-ui-react/components/primitives.css";
*/
```

Import a single component, a whole category, or everything —
each of the 189 components has its own subpath:

```tsx
import { Button } from 'filament-ui-react/components/primitives/button';
import { Badge } from 'filament-ui-react/components/badge'; // flat alias
import { TextInput } from 'filament-ui-react/components/forms'; // category
import { Card } from 'filament-ui-react'; // root: components + layout + tokens
import { SimpleLayout } from 'filament-ui-react/layout';
import { applyThemeVariant, applyThemeMode } from 'filament-ui-react/tokens';

applyThemeVariant('demo'); // 'demo' = Blue/Albert Sans, 'production' = Amber/Inter
applyThemeMode('system');  // toggles the `dark` class on <html>
```

Component, category and layout entries carry a `'use client'`
banner, so they can be imported from React Server Components in
Next.js. `filament-ui-react/tokens` and `filament-ui-react/state`
(the DOM-free store core) have no banner and are server-safe; the
React bindings (`StoreProvider`, `useStore`, …) live in
`filament-ui-react/state/react`. The generic store ships no demo
data: pass your own seed builder (`createStore({ buildSeed })` /
`<StoreProvider buildSeed={...}>`), or it starts from an empty
envelope. Heavy editors (TipTap, EasyMDE, FilePond, noUiSlider,
Chart.js) load lazily behind dynamic imports; their upstream
stylesheets load with them, and are also exported directly as
`filament-ui-react/components/forms/filepond-upstream.css` and
`…/nouislider-upstream.css`.

Full layer map, import-direction audit, collision aliases,
dependency list and "where does new code go" guide:
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

### Or copy only what you need (CLI)

shadcn-style: copies component source + only its transitive
dependencies into your project; you own the code.

```bash
npx filament-ui-react init
npx filament-ui-react add button
npx filament-ui-react add text-input file-upload
npx filament-ui-react add forms   # a whole category
npx filament-ui-react add hooks
```

### Any backend: adapters + hooks

Every data-driven component accepts an endpoint object or a
handler function — `FileUpload upload={{ url, fieldName,
deleteUrl }}`, `DataTable dataSource={createTableDataSource({
url })}`, `Form endpoint={{ url, method, mapData }}`,
`Select optionsEndpoint={{ url }}`, `ActionDef.request`.
Headless equivalents live in `filament-ui-react/hooks`:
`useResource`, `useTableQuery`, `useForm`, `useUpload`,
`useAsyncOptions`. Shared helpers: `filament-ui-react/adapters`.
Guides: `/docs/backend-adapters`, `/docs/hooks`, `/docs/cli`.

### For AI agents

`SKILL.md` (repo root, shipped in the package), `/llms.txt`,
`/llms-full.txt`, and per-component markdown at `/ai/<slug>.md`
— generated from component metadata by
`scripts/generate-ai-docs.mjs`, never hand-maintained.

## Docs

- `docs/NEXTJS_GO_PRISMA_DESIGN.md` — Go API, Prisma, deploy
- `docs/ARCHITECTURE.md` — layers, import direction, reuse guide
- `IMPLEMENTATION_PROGRESS.md` — phase inventory, gate reports, TODO-VERIFY
- `docs/visual-audit/` — pixel-parity audit vs demo.filamentphp.com
- `docs/visual-parity/` — earlier per-area parity notes (superseded by audit)
