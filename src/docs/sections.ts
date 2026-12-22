export interface DocSection {
  slug: string;
  title: string;
  description: string;
  body: string[];
  links: [string, string][];
}
export const DOC_SECTIONS: DocSection[] = [
  { slug: 'installation', title: 'Installation', description: 'Install filament-ui-react, import the token and component styles, and render your first component.', body: [
    'Install dependencies with bun install. The frontend is Next.js 16.5 (Turbopack); API routes are Go route.go handlers, so Go 1.24+ must be on PATH (or TURBOPACK_GO set) for dev and build.',
    'Copy .env.example to .env and set DATABASE_URL to your Prisma Postgres connection string, then run bunx prisma migrate deploy && bun run db:seed. Without DATABASE_URL the Go API serves the in-memory seed.',
    'Run bun run dev for development, bun run build && bun run start for production.'],
    links: [['Components', '/docs/components'], ['Dashboard', '/admin']] },
  { slug: 'panels', title: 'Panels', description: 'Admin and app panels: shell, dashboard and record pages, auth, clusters and relation managers.', body: [
    'Two panels ship in the demo: admin (no topbar, Blue/Albert Sans, Cmd+K global search, database notifications) and app (tenancy, topbar, tenant menu).',
    'Panels are configured in src/demo/panels and rendered by the layout shell in src/layout. Classic mode matches Filament pixel-for-pixel; Smooth mode adds motion.'],
    links: [['Admin panel', '/admin'], ['App panel', '/app'], ['Panel components', '/docs/components#panels']] },
  { slug: 'resources', title: 'Resources', description: 'List, Create, Edit and View pages with tables, forms, infolists, actions and relation managers.', body: [
    'Each of the 15 resources lives in src/demo/panels/admin/resources/<Name> with pages/List|Create|Edit|View, relation-managers/ and widgets/, mirroring a Filament resource class.',
    'List pages provide tabs, header stats, filters, grouping and bulk actions; create/edit use the form engine; view uses infolists.'],
    links: [['Products', '/admin/shop/products'], ['Orders', '/admin/shop/orders'], ['Employees', '/admin/hr/employees']] },
  { slug: 'forms', title: 'Forms', description: '33 form fields with validation, editors, uploads, repeater and builder.', body: [
    '33 form fields including rich/markdown editors, file upload (FilePond), color picker, date-time picker, slider (noUiSlider), repeater and builder — the same upstream libraries Filament uses.',
    'Validation runs client-side with inline errors; smooth mode adds the Word-like gliding caret.'],
    links: [['Form components', '/docs/components#forms']] },
  { slug: 'tables', title: 'Tables', description: 'Search, sorting, filters, grouping, summarizers, selection, bulk actions and pagination.', body: [
    'The table engine supports search, sorting, filters (including QueryBuilder), grouping, summarizers, column manager, selection, bulk actions, reorder and pagination.',
    '18 column types and 7 filter types are implemented.'],
    links: [['Table components', '/docs/components#tables'], ['Products table', '/admin/shop/products']] },
  { slug: 'actions', title: 'Actions', description: 'Button, icon, link and grouped actions with confirmation and form modals.', body: [
    '28 action specs: button/icon/link/badge/grouped variants, confirmation and form modals, slide-overs, bulk actions and presets (create, edit, delete, restore, replicate, attach, import, export).'],
    links: [['Action components', '/docs/components#actions']] },
  { slug: 'infolists', title: 'Infolists', description: 'Read-only entries composed with schema layouts for view pages.', body: [
    'Read-only entries (text, icon, image, color, code, key-value, repeatable) composed with schema layouts for view pages.'],
    links: [['Infolist components', '/docs/components#infolists']] },
  { slug: 'widgets', title: 'Widgets', description: 'Stats, charts, table, account and Filament info dashboard widgets.', body: [
    'Stats overview with sparklines, chart widgets, table widget, account and Filament info widgets; dashboards for Shop and HR with filters.'],
    links: [['Widget components', '/docs/components#widgets'], ['Shop dashboard', '/admin/shop'], ['HR dashboard', '/admin/hr']] },
  { slug: 'notifications', title: 'Notifications', description: 'Toast queue and database notifications with unread badge.', body: [
    'Toast queue with auto-dismiss, database notifications slide-over with unread badge, served by the Go API at /api/notifications.'],
    links: [['Notification components', '/docs/components#notifications']] },
  { slug: 'navigation', title: 'Navigation', description: 'Sidebar, topbar, menus, breadcrumbs and Cmd+K global search.', body: [
    'Sidebar (320/72 collapsed), groups, badges, global search (Cmd+K), breadcrumbs, user and tenant menus, sub-navigation.'],
    links: [['Navigation components', '/docs/components#navigation']] },
  { slug: 'modes', title: 'Classic & Smooth modes', description: 'Classic pixel parity vs Smooth motion, plus light/dark theming.', body: [
    'Classic mode is the pixel-parity surface: every value measured against the official Filament demo. Smooth mode layers motion on top — directional page slides, shared-element morphs, gliding caret, count-up stats, theme circular reveal — scoped under html[data-motion=smooth] so classic is untouched.',
    'Toggle in the user menu; the choice persists. prefers-reduced-motion disables smooth entirely.'],
    links: [['Dashboard', '/admin']] },
  { slug: 'backend-adapters', title: 'Backend adapters', description: 'Connect any component to any backend: upload endpoints, table data sources, form submit, async options and action requests.', body: [
    'Every data-driven component accepts an endpoint object or a handler function: FileUpload upload, DataTable dataSource, Form submit/endpoint, Select optionsEndpoint/loadOptions, ActionDef request.',
    'Headers can be a factory for fresh auth tokens; mapResponse/mapData/mapErrors adapt any API shape; validation errors map onto fields automatically.'],
    links: [['FileUpload', '/docs/components/file-upload'], ['DataTable', '/docs/components/data-table'], ['Hooks', '/docs/hooks']] },
  { slug: 'hooks', title: 'Hooks', description: 'useResource, useTableQuery, useForm, useUpload and useAsyncOptions — headless state + backend wiring.', body: [
    'Public hooks wrap the same adapter contracts headlessly, with abort, loading/error state and props bundles for DataTable, Schema/Form and FileUpload.'],
    links: [['Backend adapters', '/docs/backend-adapters'], ['CLI', '/docs/cli']] },
  { slug: 'cli', title: 'CLI — add only what you need', description: 'shadcn-style CLI: copy a component, a category, or the hooks into your project with only their dependencies.', body: [
    'npx filament-ui-react init, then add button / add forms / add hooks. Source is copied into your project; you own it.',
    'The npm package remains available with tree-shakeable per-component subpath imports.'],
    links: [['Components', '/docs/components'], ['Installation', '/docs/installation']] },
  { slug: 'api', title: 'Go API & Prisma', description: 'Go route.go handlers and Prisma Postgres behind the demo.', body: [
    'All API endpoints are Go route.go handlers under app/api (health, state, collections CRUD, search, notifications, auth). Shared code lives in internal/.',
    'Prisma owns schema/migrations (prisma/schema.prisma, 23 models); Go reads/writes Postgres via pgx because the Prisma Go client is deprecated.'],
    links: [['Health', '/api/health']] },
];
