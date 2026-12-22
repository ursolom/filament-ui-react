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
       └─ app/api/**/route.go     Go net/http handlers (package route)
            └─ internal/ shared Go packages (store, seed, http helpers)
                 ├─ DATABASE_URL set  -> pgx -> Prisma Postgres
                 └─ unset             -> in-memory seed (local fallback)
prisma/schema.prisma  23 domain models + records/app_state tables;
                      migrations are the DB source of truth.
```

Why client shell inside Next pages: the component library, classic
parity and smooth-mode motion were verified as a client SPA. Next owns
routing/SSR shell/API; pages delegate to the same components, so no
visual regression. Route files exist per section (not one catch-all
only): `/`, `/gallery/[[...slug]]`, `/admin/[[...slug]]`,
`/app/[[...slug]]`, each rendering the shell with the initial path.

## Go routes (all API in Go, no route.ts)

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
- `POST /api/auth/login`       demo auth (prefilled demo user)
- `POST /api/auth/logout`, `GET /api/auth/session`

Dynamic segments via `r.PathValue`. Shared code in `internal/`
(module root `go.mod` committed). Prisma Go client is deprecated and
unmaintained, so Go data access is `pgx` (documented decision); Prisma
owns schema/migrations/seed tooling from the JS side.

## Data model

`prisma/schema.prisma`: the 23 demo models (users, teams, brands,
productCategories, products, customers, orders, orderItems,
orderAddresses, payments, addresses, authors, postCategories, posts,
comments, departments, employees, leaveRequests, projects, tasks,
timesheets, expenses, expenseLines) + databaseNotifications, plus
`records` (collection/id/data jsonb) and `app_state` tables the Go API
reads/writes generically — the UI envelope is a document; relational
tables are migrated and seeded for inspection/future typed queries.
This split is explicit, not hidden.

## Connection (one step, user's account)

1. console.prisma.io -> create Prisma Postgres database.
2. Copy its connection string into `.env` as `DATABASE_URL=...`
   (see `.env.example`; never commit real credentials).
3. `bunx prisma migrate deploy && bun run db:seed`
4. `bun run build && bun run start` — Go routes use Postgres.
Without `DATABASE_URL` everything runs on the in-memory seed.

## Deploy

- Self-host (verified path): `next build` (Go 1.24+ on PATH or
  `TURBOPACK_GO`) + `next start`; Go routes compile to a native
  executable, no Go needed at runtime.
- Vercel: route.go adapter runtime support is experimental and must be
  verified on the user's Vercel project before relying on it; until
  then Vercel serves the frontend and `NEXT_PUBLIC_API_BASE` can point
  at a self-hosted Go/Next instance. Documented, not assumed.

## Parity

Classic mode is the parity surface; smooth mode scoped under
`html[data-motion='smooth']`. Pixel work continues per
docs/visual-audit/*; status per page in docs/OVERNIGHT_SUMMARY.md.
100% is never claimed without recapture evidence.
