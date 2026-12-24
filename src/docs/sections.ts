export interface DocSection {
  slug: string;
  title: string;
  description: string;
  body: string[];
  links: [string, string][];
}
export const DOC_SECTIONS: DocSection[] = [
  { slug: 'installation', title: 'Installation', description: 'Install filament-ui-react, import the token and component styles, and render your first component.', body: [
    'Install the package with your package manager, or copy single components in with the CLI: npx filament-ui-react add button.',
    'This repo is the package + docs only. The live demo (Next.js + Go API, Prisma Postgres-ready; the public instance currently runs on seeded in-memory data until its DATABASE_URL is configured) is the separate filament-ui-react-demo repo.',
    'Run bun run dev for development, bun run build && bun run start for production.'],
    links: [['Components', '/docs/components'], ['Dashboard', 'https://filament-ui-react-demo.vercel.app/admin']] },
  { slug: 'panels', title: 'Panels', description: 'Admin and app panels: shell, dashboard and record pages, auth, clusters and relation managers.', body: [
    'Two panels ship in the demo: admin (no topbar, Blue/Albert Sans, Cmd+K global search, database notifications) and app (tenancy, topbar, tenant menu).',
    'Panels are rendered by the layout shell; see them live in the demo repo. The UI matches Filament pixel-for-pixel.'],
    links: [['Admin panel', 'https://filament-ui-react-demo.vercel.app/admin'], ['App panel', 'https://filament-ui-react-demo.vercel.app/app'], ['Panel components', '/docs/components#panels']] },
  { slug: 'resources', title: 'Resources', description: 'List, Create, Edit and View pages with tables, forms, infolists, actions and relation managers.', body: [
    'Resources mirror a Filament resource class: List/Create/Edit/View pages, relation managers and widgets, as in the live demo.',
    'List pages provide tabs, header stats, filters, grouping and bulk actions; create/edit use the form engine; view uses infolists.'],
    links: [['Products', 'https://filament-ui-react-demo.vercel.app/admin/shop/products'], ['Orders', 'https://filament-ui-react-demo.vercel.app/admin/shop/orders'], ['Employees', 'https://filament-ui-react-demo.vercel.app/admin/hr/employees']] },
  { slug: 'forms', title: 'Forms', description: '32 form fields with validation, editors, uploads, repeater and builder.', body: [
    '32 form fields including rich/markdown editors, file upload (FilePond), color picker, date-time picker, slider (noUiSlider), repeater and builder — the same upstream libraries Filament uses.',
    'Validation runs client-side with inline errors.'],
    links: [['Form components', '/docs/components#forms']] },
  { slug: 'tables', title: 'Tables', description: 'Search, sorting, filters, grouping, summarizers, selection, bulk actions and pagination.', body: [
    'The table engine supports search, sorting, filters (including QueryBuilder), grouping, summarizers, column manager, selection, bulk actions, reorder and pagination.',
    '18 column types and 7 filter types are implemented.'],
    links: [['Table components', '/docs/components#tables'], ['Products table', 'https://filament-ui-react-demo.vercel.app/admin/shop/products']] },
  { slug: 'actions', title: 'Actions', description: 'Button, icon, link and grouped actions with confirmation and form modals.', body: [
    '28 action specs: button/icon/link/badge/grouped variants, confirmation and form modals, slide-overs, bulk actions and presets (create, edit, delete, restore, replicate, attach, import, export).'],
    links: [['Action components', '/docs/components#actions']] },
  { slug: 'infolists', title: 'Infolists', description: 'Read-only entries composed with schema layouts for view pages.', body: [
    'Read-only entries (text, icon, image, color, code, key-value, repeatable) composed with schema layouts for view pages.'],
    links: [['Infolist components', '/docs/components#infolists']] },
  { slug: 'widgets', title: 'Widgets', description: 'Stats, charts, table, account and Filament info dashboard widgets.', body: [
    'Stats overview with sparklines, chart widgets, table widget, account and Filament info widgets; dashboards for Shop and HR with filters.'],
    links: [['Widget components', '/docs/components#widgets'], ['Shop dashboard', 'https://filament-ui-react-demo.vercel.app/admin/shop'], ['HR dashboard', 'https://filament-ui-react-demo.vercel.app/admin/hr']] },
  { slug: 'notifications', title: 'Notifications', description: 'Toast queue and database notifications with unread badge.', body: [
    'Toast queue with auto-dismiss, database notifications slide-over with unread badge, backed by your own API through the adapters.'],
    links: [['Notification components', '/docs/components#notifications']] },
  { slug: 'navigation', title: 'Navigation', description: 'Sidebar, topbar, menus, breadcrumbs and Cmd+K global search.', body: [
    'Sidebar (320/72 collapsed), groups, badges, global search (Cmd+K), breadcrumbs, user and tenant menus, sub-navigation.'],
    links: [['Navigation components', '/docs/components#navigation']] },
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
  { slug: 'icons', title: 'Icons', description: 'Heroicons by default; register Lucide, Tabler, Phosphor, react-icons or your own SVG components with registerIcons.', body: [
    'Components name icons the Filament way (o-bolt, heroicon-m-pencil, s-eye) and resolve them through a small registry. Library modules register the Heroicons they hard-code, so bundles stay small; names you pass yourself are yours to register — from @heroicons/react, or from any other icon package.',
    'registerIcons maps a component from any package onto a Filament icon name, and registering under a built-in name replaces that glyph everywhere. Prefer zero setup? Import filament-ui-react/icons once to register every glyph the library references.'],
    links: [['Icon component', '/docs/components/primitives-icon'], ['Installation', '/docs/installation']] },
  { slug: 'demo', title: 'Live demo', description: 'The full Filament Demo rebuilt with this package: Next.js + Go API, Prisma Postgres-ready (public demo currently on seeded in-memory data).', body: [
    'The demo is a separate repo (filament-ui-react-demo) consuming this package as an external consumer would.',
    'Per-resource REST endpoints, server-side search/filter/sort/pagination, relation labels resolved on the server.'],
    links: [['Open demo', 'https://filament-ui-react-demo.vercel.app/admin']] },
];
