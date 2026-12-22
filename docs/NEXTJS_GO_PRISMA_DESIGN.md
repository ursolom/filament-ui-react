# Next.js + Go route.go + Prisma Postgres — design

User directives (2026-12-21 night): convert to Next.js, Go backend,
Postgres on Prisma Postgres cloud, Prisma schema/migrations as DB
source, every page pixel-perfect vs filamentphp/demo, summary by morning.

## Architecture

```
Browser
  └─ Next.js 16.5 (Turbopack, experimental.goRoutes=true)
       ├─ app/ pages (App Router, route groups)
       │    (gallery)/gallery/*   component gallery (preserved)
       │    (demo)/admin/*        Filament Demo admin panel
       │    (demo)/app/*          tenancy panel
       │    Client shell = existing React app (classic pixel parity
       │    + smooth mode untouched; mounted as client components)
       └─ app/api/[[...path]]/route.go  ONE catch-all Go handler
            └─ internal/api.Dispatch routes /api/* internally;
               internal/ shared Go packages (store, auth, db, httpx)
                 ├─ DATABASE_URL direct postgres:// -> pgx -> Postgres
                 └─ unset/other     -> in-memory seed (local fallback)
       Go is the only backend — no TypeScript/Node API fallback
       (removed 2026-12-22 by user decision; see Deploy).
prisma/schema.prisma  23 domain models + records/app_state/auth_users;
                      migrations are the DB source of truth.
```

Why client shell inside Next pages: the component library, classic
parity and smooth-mode motion were verified as a client SPA. Next owns
routing/SSR shell/API; pages delegate to the same components, so no
visual regression. Route files exist per section (not one catch-all
only): `/`, `/gallery/[[...slug]]`, `/admin/[[...slug]]`,
`/app/[[...slug]]`, each rendering the shell with the initial path.

## API routes (Go only)

- `GET  /api/health`
- `GET  /api/state`            full envelope (seed if empty)
- `PUT  /api/state`            persist envelope (client sync)
- `POST /api/state/reset`      reseed
- `GET  /api/collections/[collection]`            list (search `?q=`)
- `POST /api/collections/[collection]`            create
- `GET|PUT|DELETE /api/collections/[collection]/[id]`
- `GET  /api/search?q=`        global search across resources
- `GET  /api/notifications`    database notifications
- `POST /api/notifications/[id]/read`
- `POST /api/auth/login`       credential auth (PBKDF2, signed cookie)
- `POST /api/auth/register`    create account + sign in
- `POST /api/auth/logout`, `GET /api/auth/session`

Dynamic segments via `r.PathValue`. Shared code in `internal/`
(module root `go.mod` committed). Prisma Go client is deprecated and
unmaintained, so Go data access is `pgx` (documented decision); Prisma
owns schema/migrations/seed tooling from the JS side.

Auth (`internal/auth`): `pbkdf2$210000$saltB64$hashB64` hashes and
`demo_session` tokens `userId.expUnix.hmacSHA256hex(userId.exp,
AUTH_SECRET)` (documented dev fallback secret when unset),
remember-me = 7-day cookie/token, otherwise session cookie +
12-hour token. The seeded demo user is `admin@filamentphp.com`
(documented demo password; `DEMO_USER_PASSWORD` only affects the
Prisma seed). `GET /api/health` reports `backend: "postgres"` or
`"memory-seed"` so the persistence mode is checkable from outside.

Persistence shape (`internal/store` + `internal/db`): one shared,
bounded pgx pool (MaxConns 10, connection lifetimes + health
checks) serves both the demo store and auth users. Reads take a
RWMutex read lock; `List`/`Search` filter by case-insensitive field
search (keys, string/scalar values, nested maps/slices) instead of
marshaling every record. Writes are write-behind and diff-only: a
record write mirrors just that record, a whole-envelope `PUT
/api/state` mirrors only added/changed/removed records, and the
`app_state` document plus record changes flush as one coalesced
pgx batch after a 250 ms window. `POST /api/state/reset` and the
initial seed flush synchronously. Trade-off: a crash inside the
window loses the last sub-second of writes — acceptable for demo
state (the client also keeps a LocalStorage copy).

## Data model

`prisma/schema.prisma`: the 23 demo models (users, teams, brands,
productCategories, products, customers, orders, orderItems,
orderAddresses, payments, addresses, authors, postCategories, posts,
comments, departments, employees, leaveRequests, projects, tasks,
timesheets, expenses, expenseLines) + databaseNotifications, plus
`records` (collection/id/data jsonb) and `app_state` tables the Go API
reads/writes generically — the UI envelope is a document; relational
tables are migrated and seeded for inspection/future typed queries.
This split is explicit, not hidden. `AuthUser` maps to `auth_users`
(id, email unique, name, password_hash, created_at) — byte-identical
DDL to the table the Go auth store creates on first use, so migrating
first or letting Go create it converge on the same schema.

## Connection (one step, user's account)

`DATABASE_URL` must be a **direct** `postgres://` (or `postgresql://`)
URL. A `prisma+postgres://` Accelerate URL will not work: `pgx` cannot
speak the Accelerate protocol, and Prisma migrate/seed in this repo
expect a direct connection too. In the Prisma Postgres console, copy
the direct connection string, not the Accelerate one. (The Go stores
check the scheme and fall back to in-memory for non-postgres URLs;
`prisma/seed.ts` refuses them with an explicit error. The value is
never logged.)

1. console.prisma.io -> create Prisma Postgres database.
2. Copy its **direct** connection string into `.env` as `DATABASE_URL`
   (see `.env.example`; never commit real credentials).
3. `bunx prisma migrate deploy` — applies `0001_init` (domain +
   records/app_state) and `0002_auth_users` (auth_users).
4. `bun run db:seed` — writes `app_state` + `records` from
   `internal/store/seed.json` and upserts the demo auth user with a
   PBKDF2 hash (`DEMO_USER_PASSWORD` or the documented demo password;
   re-running resets that account's password hash).
5. `bun run build && bun run start` — Go routes use Postgres
   (build needs a Go 1.24+ toolchain on PATH; see Deploy).
Without `DATABASE_URL` everything runs on the in-memory seed.

## Deploy

Go is the only backend (user decision 2026-12-22; the earlier
TypeScript Node fallback was removed, not kept as an option).
Consequences, with evidence:

- `next build` always requires a Go 1.24+ toolchain on PATH (or
  `TURBOPACK_GO`): `experimental.goRoutes` is unconditionally on.
  Verified locally 2026-12-22: building without Go fails with
  `Go not found on PATH; install Go 1.24 or newer`.
- Vercel Hobby caps a deployment at 12 Serverless Functions. The
  original twelve individual `app/api/**/route.go` files plus the
  admin/app/gallery dynamic pages (15 functions) failed deploy
  with that limit after a successful build (2026-12-22), so the
  whole API is now ONE catch-all `app/api/[[...path]]/route.go`
  dispatching in `internal/api` — 1 API function, ~4 dynamic
  functions total. Paths/methods/status/JSON/cookies unchanged.
- Vercel `route.go` runtime support is **unverified** until
  `/api/health` returns JSON on the actual project; the build
  installs its own Go toolchain via `scripts/vercel-build.sh`.

Supported shapes:

1. **Self-host standalone (recommended, verified locally).**
   `output: 'standalone'` in `next.config.ts` traces the server
   into `.next/standalone` and copies the compiled Go route
   executable with it (`.next/standalone/.next/server/go-routes-*`
   present after build; `node server.js` smoke-tested:
   `/api/health`, login, collection search, docs cache headers).
   The repo `Dockerfile` packages this: multi-stage bun + Go 1.24
   builder, Node 22 runtime, `DATABASE_URL`/`AUTH_SECRET` as
   runtime env only (never build args), `HEALTHCHECK` on
   `/api/health`, non-root user. (Docker itself was unavailable in
   the authoring environment, so the image build is unverified;
   the standalone layout it copies is the verified part.) Without
   Docker: `bun run build`, copy `.next/static` into
   `.next/standalone/.next/static`, run
   `node .next/standalone/server.js` — or `bun run start`.
2. **Frontend-only host + Go API host (split).** Deploy the pages
   anywhere (e.g. Vercel; `vercel.json` build command is
   `bun run build` — still needs Go at build time, so if the
   host's build image lacks a Go toolchain, build where Go exists
   and deploy prebuilt, e.g. `vercel build` locally then
   `vercel deploy --prebuilt`; whether Vercel's build image ships
   Go is part of the unverified item above) with
   `NEXT_PUBLIC_API_BASE=https://your-go-host` (build-time env,
   redeploy to change), and run shape 1 on a Go-capable host with
   `CORS_ALLOWED_ORIGINS=https://your-frontend` (comma-separated
   exact origins, no wildcards; credentialed CORS). Every
   `route.go` handler applies `internal/httpx.CORS` and exports an
   `OPTIONS` handler for preflights. For allowlisted cross-origin
   HTTPS requests the session cookie is `SameSite=None; Secure`
   (the only combination browsers send cross-site), so the API
   host must be HTTPS; same-origin stays `SameSite=Lax`. The
   frontend `middleware.ts` skips its cookie-presence check when
   `NEXT_PUBLIC_API_BASE` is a different origin (the cookie lives
   on the API origin and would otherwise redirect-loop); the
   client session reconciliation + panel guard enforce login
   there. All client API fetches send `credentials: 'include'`.

Verify either shape with `GET /api/health` ->
`{"ok":true,"backend":"postgres"|"memory-seed",...}` and the
prefilled demo login. Set a real `AUTH_SECRET` in production.

## Parity

Classic mode is the parity surface; smooth mode scoped under
`html[data-motion='smooth']`. Pixel work continues per
docs/visual-audit/*; status per page in docs/OVERNIGHT_SUMMARY.md.
100% is never claimed without recapture evidence.
