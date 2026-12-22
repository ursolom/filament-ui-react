# Overnight summary — 2026-12-21/22

Mission: pixel-perfect every Filament Demo page, Next.js + Go
`route.go` API + Prisma Postgres, docs like Filament/shadcn, cached,
dashboard separate, both modes documented, many logical commits,
local only (parent pushes). **100% pixel-perfect is NOT claimed** —
visual rows are FIXED-PENDING-RECAPTURE until browser evidence lands.

## Commits (local, on top of portal fix 8b1d450)

- `cf254a1` Next.js 16.5 shell, Go route.go API, design doc
- `8dffe55` scripts, env example, strict tsconfig; Go routes verified
- `f54ca53` Prisma schema (23 models), initial migration, seed, Vercel Next
- `3ace018` Go API sync hydration, store.hydrate
- `b4ad8a9` Filament-style docs, 189 component pages, ISR + cache headers
- `11d551c` real Chart.js renderer, Go store tests
- `207552a` architecture layout, modes, README
- `1110286` audit status
- `e0e5efb` Brand toggle visibility, dynamic action colors, descriptor gaps

## Architecture

- Next.js 16.5 Turbopack, `experimental.goRoutes=true`; pages in
  route groups: `app/(demo)` dashboard, `app/(gallery)`, `app/(docs)`.
- All API in Go `app/api/**/route.go` (`package route`, net/http,
  `r.PathValue`): health, state GET/PUT/reset, collections CRUD,
  search, notifications, auth login/logout/session. Shared
  `internal/store` (pgx → Prisma Postgres when `DATABASE_URL` set,
  in-memory seed fallback), `internal/httpx`. `go.mod` committed,
  Go 1.24, pgx pinned for 1.24. Prisma Go client deprecated → pgx.
- Prisma: `prisma/schema.prisma` 23 models + notifications +
  records/app_state, `prisma/migrations/0001_init`, `prisma/seed.ts`.
  One step to connect: put Prisma Postgres `DATABASE_URL` in `.env`
  (already set in Vercel by parent), `bunx prisma migrate deploy &&
  bun run db:seed`. Note: local `@prisma/engines` download failed
  (network reset) so `prisma validate/generate` not verified locally;
  schema/migration/seed are authored and SQL is plain Postgres.
- Docs: `/docs` getting-started (TOC, note callout, Resources/
  Widgets/Custom pages with live previews), 12 sections, 189
  component pages (preview/usage/props/variants/accessibility),
  SSG + ISR 1h + Cache-Control headers. Gallery preserved.
- Modes: Classic pixel-parity default; Smooth motion scoped under
  `html[data-motion='smooth']`, documented at `/docs/modes`.
- Deploy: self-host `next build && next start` verified locally
  (Go routes hit, all pages 200). Vercel `route.go` adapter runtime
  is experimental — verify on the project before relying on it;
  `NEXT_PUBLIC_API_BASE` can point at a self-hosted instance.

## Per-page status

Verified locally: `next build` PASS, `next start` route smoke 31/31
HTTP 200 (docs, gallery, admin dashboards, 15 resource lists, create,
profile, app panel, login, API health), Go API CRUD/search/auth hit
live, `go test ./internal/...` PASS, vitest 97 PASS, tsc PASS.

| Area | Status | Remaining + cause |
| --- | --- | --- |
| Login/auth | PASS (round-7 browser) | eye icon fixed after capture, recapture pending |
| Welcome/home, sidebar | PASS (round-7) | logo is SVG approximation, not official asset |
| Shop/HR dashboards | FIXED-PENDING-RECAPTURE | Chart.js now real; CustomerGrowth filter reactivity P1 open |
| 15 resources list/create/edit/view | descriptor audit done | P1: table grouping (Order/Task/Timesheet), Order ship_and_notify + inline create, Payments RM order scoping, Timesheet task-by-project options, row danger tints, stackedOnMobile |
| Relation managers (12) | mostly PASS | Payments scoping above |
| Widgets/charts | Chart.js renderer landed | recapture palette/legend |
| Modals/dropdowns/popups | portal top layer | recapture |
| Filters | above-content collapsible | QueryBuilder spacing TODO-VERIFY |
| Infolists | PASS-ish | icon/image entry defaults TODO-VERIFY |
| App panel | PASS | — |
| Docs/gallery | SSG/ISR cached | component props tables are source-linked, not extracted |
| Responsive/a11y | OPEN | screenshot set 360/768/1280 + touch targets not measured |

Descriptor audit (read-only child vs spec): P0 Brand row actions
fixed; dynamic action colors fixed; Product filtersLayout/icon
fixed. Relation column labels kept bare ("Brand") because live
official measurement wins over spec text ("Brand name").

## Next steps for parent/user

1. Push + deploy; verify Vercel route.go runtime or self-host.
2. Browser recapture login/home/products/dashboard (Chart.js, portal).
3. `DATABASE_URL` already in Vercel; run migrate + seed once.
4. P1 descriptor gaps above, then responsive/a11y evidence.

## Update — real auth (2026-12-22)

Simulated login replaced with real credential auth (local commit,
not pushed):

- `internal/auth/`: PBKDF2-HMAC-SHA256 password hashes
  (`pbkdf2$210000$saltB64$hashB64`, constant-time verify) and
  HMAC-signed session tokens (`userId.expUnix.hmacSHA256hex`, keyed
  by `AUTH_SECRET` with a documented public dev fallback) in the
  `demo_session` cookie (HttpOnly, SameSite=Lax, Path=/, 7-day
  MaxAge with remember-me, else browser-session + 12 h token).
- Users in Postgres `auth_users` (created/seeded on init when
  `DATABASE_URL` is a direct `postgres://` URL, via pgx), in-memory
  fallback seeded identically. Seeded public demo user
  `admin@filamentphp.com` / prefilled demo password (id `user_1`,
  matching the demo store seed); credentials documented in README.
- Routes: `POST /api/auth/login` (generic 401), `POST
  /api/auth/register` (201 + session cookie, 409 on duplicate),
  `GET /api/auth/session` (verifies signature + expiry, user
  without hash), `POST /api/auth/logout` (clears cookie).
- Client: LoginRoute/RegisterRoute POST to the API with loading +
  error states; DemoApp reconciles the store session with
  `/api/auth/session` on mount and mirrors every logout surface to
  `POST /api/auth/logout`; `middleware.ts` guards `/admin/*` and
  `/app/*` (auth pages public) by cookie presence, redirecting to
  the panel login with `?next=` deep link.
- Verified: `go test ./internal/...` PASS (hash/verify, token
  tamper/expiry, seeded login, register, cookie attributes),
  `tsc --noEmit` PASS, vitest `tests/auth.test.tsx` (7) +
  `tests/demo.test.tsx` PASS. Not yet verified: live Postgres path
  (no direct `postgres://` DATABASE_URL available locally) and
  Vercel `route.go` runtime; set `AUTH_SECRET` before deploying.

## Update — Go is the only backend (2026-12-22)

User confirmed: Go stays, no TypeScript backend replacement. The
Node API fallback added earlier that day (`app/api-node/**`,
`src/server/**`, `API_RUNTIME=node`, `scripts/vercel-build.mjs`)
was removed entirely; `next.config.ts` always enables `goRoutes`
(docs/gallery cache headers kept) and `vercel.json` builds with
`bun run build`. The Prisma `AuthUser` model/migration/seed stay.

Evidence and deployment path:

- `next build` requires a Go 1.24+ toolchain on PATH — verified:
  without Go it fails with `Go not found on PATH; install Go 1.24
  or newer`. Vercel `route.go` runtime support remains
  **unverified**; a plain Vercel deploy must be treated as
  frontend-only until `/api/health` is checked on the project.
- Self-host standalone is the supported shape: `output:
  'standalone'` verified locally (standalone output carries the
  compiled `go-routes-*` executable; `node server.js` smoke:
  health, login, search, docs cache headers). `Dockerfile`
  (bun + Go builder, Node runtime, `DATABASE_URL`/`AUTH_SECRET`
  runtime env, `/api/health` healthcheck) packages it — image
  build itself unverified (no Docker in the authoring env).
- Split option: frontend host (e.g. Vercel) with
  `NEXT_PUBLIC_API_BASE` at a Go-capable host +
  `CORS_ALLOWED_ORIGINS` allowlist on the API host (credentialed
  CORS + preflight `OPTIONS` on every route, `SameSite=None;
  Secure` session cookie cross-origin over HTTPS, middleware
  cookie check skipped for a cross-origin API base).
- Go performance: one shared bounded pgx pool (`internal/db`,
  MaxConns 10, lifetimes/health checks) for store + auth; RWMutex
  reads; field search instead of marshaling every record in
  List/Search; diff-only record mirroring with coalesced
  write-behind flush (250 ms window, synchronous on reset/seed);
  benchmarks for List/Search/password-verify/token-verify.

This supersedes the deploy/next-step notes above that mention
verifying the Vercel route.go runtime as the path forward: verify
it only if a Vercel-only deploy is wanted, otherwise self-host or
split as described in docs/NEXTJS_GO_PRISMA_DESIGN.md § Deploy.
