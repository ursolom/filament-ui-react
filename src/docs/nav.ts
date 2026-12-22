import { COMPONENT_DOCS, type ComponentDoc } from './components-data';
import { DOC_SECTIONS } from './sections';

/** Sidebar / index order: foundations first, then composite systems. */
export const CATEGORY_ORDER = [
  'primitives',
  'forms',
  'schemas',
  'infolists',
  'actions',
  'tables',
  'widgets',
  'navigation',
  'notifications',
  'panels',
] as const;

export const CATEGORY_LABELS: Record<string, string> = {
  primitives: 'Primitives',
  forms: 'Forms',
  schemas: 'Schemas',
  infolists: 'Infolists',
  actions: 'Actions',
  tables: 'Tables',
  widgets: 'Widgets',
  navigation: 'Navigation',
  notifications: 'Notifications',
  panels: 'Panels',
};

export const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  primitives: 'Buttons, badges, inputs, modals and the other support components everything else is built from.',
  forms: '33 form fields — text, select, editors, uploads, repeater and builder — with validation and field chrome.',
  schemas: 'Layout composition for forms and infolists: grid, flex, section, tabs, wizard and embedded content.',
  infolists: 'Read-only entries for view pages: text, icon, image, color, code and repeatable entries.',
  actions: 'Button, icon, link and grouped actions with confirmation and form modals, plus bulk actions.',
  tables: 'The table engine: columns, filters, grouping, summarizers, selection and pagination.',
  widgets: 'Stats overview, eight chart types, table, account and Filament info dashboard widgets.',
  navigation: 'Sidebar, topbar, user and tenant menus, breadcrumbs, sub-navigation and Cmd+K global search.',
  notifications: 'Toast queue and database notifications with unread badge and slide-over.',
  panels: 'Panel shell and page surfaces: dashboard, record pages, auth pages, clusters and relation managers.',
};

export function componentsInCategory(category: string): ComponentDoc[] {
  return COMPONENT_DOCS.filter((c) => c.category === category);
}

/** All components in documentation order (category order, then data order). */
export const ORDERED_COMPONENTS: ComponentDoc[] = CATEGORY_ORDER.flatMap(
  componentsInCategory,
);

export interface DocPageRef {
  title: string;
  href: string;
  group: string;
}

/** Linear reading order used for the prev/next footer. */
export const DOC_ORDER: DocPageRef[] = [
  { title: 'Introduction', href: '/docs', group: 'Getting Started' },
  ...DOC_SECTIONS.map((s) => ({
    title: s.title,
    href: `/docs/${s.slug}`,
    group: 'Getting Started',
  })),
  { title: 'Components', href: '/docs/components', group: 'Components' },
  ...ORDERED_COMPONENTS.map((c) => ({
    title: c.name,
    href: `/docs/components/${c.slug}`,
    group: CATEGORY_LABELS[c.category] ?? c.category,
  })),
];

export function prevNext(href: string): {
  prev?: DocPageRef;
  next?: DocPageRef;
} {
  const index = DOC_ORDER.findIndex((p) => p.href === href);
  if (index === -1) return {};
  return { prev: DOC_ORDER[index - 1], next: DOC_ORDER[index + 1] };
}

export const humanize = (name: string): string =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
