export interface DocSection { slug: string; title: string; body: string[]; links: [string, string][] }
export const DOC_SECTIONS: DocSection[] = [
  { slug: 'installation', title: 'Installation', body: [
    'Install dependencies with bun install. The frontend is Next.js 16.5 (Turbopack); API routes are Go route.go handlers, so Go 1.24+ must be on PATH (or TURBOPACK_GO set) for dev and build.',
    'Copy .env.example to .env and set DATABASE_URL to your Prisma Postgres connection string, then run bunx prisma migrate deploy && bun run db:seed. Without DATABASE_URL the Go API serves the in-memory seed.',
    'Run bun run dev for development, bun run build && bun run start for production.'],
    links: [['Gallery', '/gallery'], ['Dashboard', '/admin']] },
  { slug: 'panels', title: 'Panels', body: [
    'Two panels ship in the demo: admin (no topbar, Blue/Albert Sans, Cmd+K global search, database notifications) and app (tenancy, topbar, tenant menu).',
    'Panels are configured in src/demo/panels and rendered by the layout shell in src/layout. Classic mode matches Filament pixel-for-pixel; Smooth mode adds motion.'],
    links: [['Admin panel', '/admin'], ['App panel', '/app'], ['Panels gallery', '/gallery/panels']] },
  { slug: 'resources', title: 'Resources', body: [
    'Each of the 15 resources lives in src/demo/panels/admin/resources/<Name> with pages/List|Create|Edit|View, relation-managers/ and widgets/, mirroring a Filament resource class.',
    'List pages provide tabs, header stats, filters, grouping and bulk actions; create/edit use the form engine; view uses infolists.'],
    links: [['Products', '/admin/shop/products'], ['Orders', '/admin/shop/orders'], ['Employees', '/admin/hr/employees']] },
  { slug: 'forms', title: 'Forms', body: [
    '33 form fields including rich/markdown editors, file upload (FilePond), color picker, date-time picker, slider (noUiSlider), repeater and builder — the same upstream libraries Filament uses.',
    'Validation runs client-side with inline errors; smooth mode adds the Word-like gliding caret.'],
    links: [['Forms gallery', '/gallery/forms']] },
  { slug: 'tables', title: 'Tables', body: [
    'The table engine supports search, sorting, filters (including QueryBuilder), grouping, summarizers, column manager, selection, bulk actions, reorder and pagination.',
    '18 column types and 7 filter types are implemented.'],
    links: [['Tables gallery', '/gallery/tables'], ['Products table', '/admin/shop/products']] },
  { slug: 'actions', title: 'Actions', body: [
    '28 action specs: button/icon/link/badge/grouped variants, confirmation and form modals, slide-overs, bulk actions and presets (create, edit, delete, restore, replicate, attach, import, export).'],
    links: [['Actions gallery', '/gallery/actions']] },
  { slug: 'infolists', title: 'Infolists', body: [
    'Read-only entries (text, icon, image, color, code, key-value, repeatable) composed with schema layouts for view pages.'],
    links: [['Infolists gallery', '/gallery/infolists']] },
  { slug: 'widgets', title: 'Widgets', body: [
    'Stats overview with sparklines, chart widgets, table widget, account and Filament info widgets; dashboards for Shop and HR with filters.'],
    links: [['Widgets gallery', '/gallery/widgets'], ['Shop dashboard', '/admin/shop'], ['HR dashboard', '/admin/hr']] },
  { slug: 'notifications', title: 'Notifications', body: [
    'Toast queue with auto-dismiss, database notifications slide-over with unread badge, served by the Go API at /api/notifications.'],
    links: [['Notifications gallery', '/gallery/notifications']] },
  { slug: 'navigation', title: 'Navigation', body: [
    'Sidebar (320/72 collapsed), groups, badges, global search (Cmd+K), breadcrumbs, user and tenant menus, sub-navigation.'],
    links: [['Navigation gallery', '/gallery/navigation']] },
  { slug: 'modes', title: 'Classic & Smooth modes', body: [
    'Classic mode is the pixel-parity surface: every value measured against the official Filament demo. Smooth mode layers motion on top — directional page slides, shared-element morphs, gliding caret, count-up stats, theme circular reveal — scoped under html[data-motion=smooth] so classic is untouched.',
    'Toggle in the user menu; the choice persists. prefers-reduced-motion disables smooth entirely.'],
    links: [['Dashboard', '/admin']] },
  { slug: 'api', title: 'Go API & Prisma', body: [
    'All API endpoints are Go route.go handlers under app/api (health, state, collections CRUD, search, notifications, auth). Shared code lives in internal/.',
    'Prisma owns schema/migrations (prisma/schema.prisma, 23 models); Go reads/writes Postgres via pgx because the Prisma Go client is deprecated.'],
    links: [['Health', '/api/health']] },
];
