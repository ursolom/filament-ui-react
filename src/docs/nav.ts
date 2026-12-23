import { COMPONENT_DOCS, type ComponentDoc } from './components-data';
import { DOC_SECTIONS } from './sections';

/**
 * Documentation navigation model — the single source for the
 * sidebar hierarchy, the components index, Cmd+K search order and
 * the prev/next reading order.
 *
 * Hierarchy (top to bottom in the sidebar):
 *   1. Getting started  — introduction, installation, modes, CLI
 *   2. Components       — all-components index, then the ten
 *                         categories as collapsible groups, each
 *                         split into named subgroups so no group is
 *                         a flat alphabetical dump of 30+ links
 *   3. Backend & data   — adapters and hooks (any-backend wiring)
 *   4. Concepts         — the Filament system guides
 *   5. Resources        — machine-readable docs + live demo links
 *
 * Every component slug appears in exactly one subgroup (asserted in
 * tests/docs.test.tsx); ordering inside a subgroup is curated —
 * the components people reach for first come first.
 */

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
  forms: 'Form fields — text, select, editors, uploads, repeater and builder — with validation and field chrome.',
  schemas: 'Layout composition for forms and infolists: grid, flex, section, tabs, wizard and embedded content.',
  infolists: 'Read-only entries for view pages: text, icon, image, color, code and repeatable entries.',
  actions: 'Button, icon, link and grouped actions with confirmation and form modals, plus bulk actions.',
  tables: 'The table engine: columns, filters, grouping, summarizers, selection and pagination.',
  widgets: 'Stats overview, eight chart types, table, account and Filament info dashboard widgets.',
  navigation: 'Sidebar, topbar, user and tenant menus, breadcrumbs, sub-navigation and Cmd+K global search.',
  notifications: 'Toast queue and database notifications with unread badge and slide-over.',
  panels: 'Panel shell and page surfaces: dashboard, record pages, auth pages, clusters and relation managers.',
};

export interface CategorySubgroup {
  label: string;
  slugs: string[];
}

/** Curated subgroups per category; covers every slug exactly once. */
export const CATEGORY_SUBGROUPS: Record<string, CategorySubgroup[]> = {
  primitives: [
    {
      label: 'Actions & links',
      slugs: ['button', 'icon-button', 'button-group', 'link', 'primitives-actions'],
    },
    {
      label: 'Display',
      slugs: [
        'avatar', 'badge', 'card', 'primitives-callout',
        'primitives-empty-state', 'primitives-icon', 'loading-indicator',
        'loading-placeholder', 'loading-section',
      ],
    },
    {
      label: 'Inputs',
      slugs: [
        'input', 'input-wrapper', 'input-checkbox', 'input-radio',
        'input-select', 'input-one-time-code', 'primitives-toggle',
      ],
    },
    {
      label: 'Overlays & menus',
      slugs: [
        'modal', 'modal-heading', 'modal-description', 'dropdown',
        'dropdown-list', 'dropdown-list-item', 'dropdown-header',
        'floating-portal',
      ],
    },
    {
      label: 'Layout & navigation',
      slugs: [
        'primitives-section', 'section-heading', 'section-description',
        'primitives-fieldset', 'primitives-tabs', 'tabs-item',
        'breadcrumbs', 'pagination', 'pagination-item',
      ],
    },
  ],
  forms: [
    {
      label: 'Text & editors',
      slugs: [
        'text-input', 'textarea', 'markdown-editor', 'rich-editor',
        'code-editor', 'one-time-code-input', 'smooth-caret',
      ],
    },
    {
      label: 'Selection',
      slugs: [
        'select', 'multi-select', 'checkbox', 'checkbox-list', 'radio',
        'forms-toggle', 'toggle-buttons', 'tags-input',
      ],
    },
    {
      label: 'Date, time & color',
      slugs: [
        'date-picker', 'date-time-picker', 'time-picker', 'color-picker',
        'slider',
      ],
    },
    { label: 'Upload & files', slugs: ['file-upload'] },
    {
      label: 'Repeaters & builder',
      slugs: ['repeater', 'relationship-repeater', 'builder', 'key-value'],
    },
    {
      label: 'Relational selects',
      slugs: ['morph-to-select', 'table-select', 'modal-table-select'],
    },
    {
      label: 'Field chrome & custom',
      slugs: ['field-wrapper', 'placeholder', 'hidden', 'view-field', 'js-field'],
    },
  ],
  schemas: [
    {
      label: 'State & form',
      slugs: [
        'schema', 'form', 'schema-context', 'schema-registry-provider',
        'embedded-schema',
      ],
    },
    {
      label: 'Layout',
      slugs: [
        'grid', 'schema-col', 'maybe-schema-col', 'flex', 'flex-item',
        'group', 'fused-group', 'schemas-section', 'schemas-fieldset',
      ],
    },
    { label: 'Tabs & wizard', slugs: ['schemas-tabs', 'wizard'] },
    {
      label: 'Content',
      slugs: [
        'text', 'html', 'image', 'schemas-icon', 'unordered-list',
        'schemas-callout', 'schemas-empty-state', 'schemas-actions',
      ],
    },
    {
      label: 'Embedding & extension',
      slugs: [
        'embedded-table', 'table-registry-provider', 'view',
        'view-registry-provider', 'js-component', 'render-hook',
        'render-hook-registry-provider',
      ],
    },
  ],
  infolists: [
    {
      label: 'Container',
      slugs: ['infolist', 'entry-shell', 'entry-placeholder'],
    },
    {
      label: 'Entries',
      slugs: [
        'text-entry', 'icon-entry', 'image-entry', 'color-entry',
        'code-entry', 'key-value-entry', 'repeatable-entry', 'view-entry',
      ],
    },
  ],
  actions: [
    {
      label: 'Actions',
      slugs: ['action', 'action-group', 'action-renderer', 'select-action'],
    },
    { label: 'Bulk actions', slugs: ['bulk-action', 'bulk-action-group'] },
  ],
  tables: [{ label: 'Table engine', slugs: ['data-table', 'filter-form'] }],
  widgets: [
    {
      label: 'Stats',
      slugs: ['stats-overview-widget', 'stat', 'animated-stat-value'],
    },
    {
      label: 'Charts',
      slugs: [
        'chart-widget', 'line-chart-widget', 'bar-chart-widget',
        'pie-chart-widget', 'doughnut-chart-widget',
        'polar-area-chart-widget', 'radar-chart-widget',
        'scatter-chart-widget', 'bubble-chart-widget', 'chart-svg',
      ],
    },
    {
      label: 'Dashboard',
      slugs: [
        'table-widget', 'account-widget', 'filament-info-widget',
        'widget', 'widgets-widget-grid',
      ],
    },
  ],
  navigation: [
    {
      label: 'Shell',
      slugs: [
        'sidebar', 'sidebar-navigation-group', 'sidebar-navigation-item',
        'topbar', 'topbar-item', 'sub-navigation',
      ],
    },
    {
      label: 'Menus & search',
      slugs: ['user-menu', 'tenant-menu', 'menu-item-list', 'global-search'],
    },
    {
      label: 'Breadcrumbs',
      slugs: ['panel-breadcrumbs', 'breadcrumbs-usage'],
    },
  ],
  notifications: [
    {
      label: 'Toasts',
      slugs: ['notification', 'notification-provider', 'toast-viewport'],
    },
    {
      label: 'Database notifications',
      slugs: [
        'database-notifications-bell', 'database-notifications-modal',
        'database-notification-item',
      ],
    },
  ],
  panels: [
    {
      label: 'Shell & layout',
      slugs: [
        'panel-shell', 'panel-provider', 'panel-page', 'simple-layout',
        'simple-page', 'page-header', 'page-form-errors',
        'panels-widget-grid',
      ],
    },
    {
      label: 'Record pages',
      slugs: [
        'list-records-page', 'create-record-page', 'edit-record-page',
        'view-record-page', 'record-form-page', 'manage-records-page',
        'manage-related-records-page', 'dashboard-page', 'custom-page',
      ],
    },
    {
      label: 'Relations & clusters',
      slugs: ['relation-manager', 'relation-managers', 'cluster'],
    },
    {
      label: 'Auth & account',
      slugs: [
        'login-page', 'register-page', 'request-password-reset-page',
        'reset-password-page', 'email-verification-prompt-page',
        'mfa-challenge-page', 'mfa-setup-page', 'edit-profile-page',
      ],
    },
    {
      label: 'Import & export',
      slugs: ['import-export-toolbar', 'import-export-jobs'],
    },
  ],
};

const BY_SLUG = new Map(COMPONENT_DOCS.map((c) => [c.slug, c]));

/** Subgroups of a category with their components resolved, in order. */
export function subgroupsInCategory(
  category: string,
): { label: string; items: ComponentDoc[] }[] {
  return (CATEGORY_SUBGROUPS[category] ?? []).map((group) => ({
    label: group.label,
    items: group.slugs
      .map((slug) => BY_SLUG.get(slug))
      .filter((c): c is ComponentDoc => Boolean(c)),
  }));
}

/** Components of a category in documentation (subgroup) order. */
export function componentsInCategory(category: string): ComponentDoc[] {
  const grouped = subgroupsInCategory(category).flatMap((g) => g.items);
  if (grouped.length) return grouped;
  return COMPONENT_DOCS.filter((c) => c.category === category);
}

/** All components in documentation order (category, then subgroup). */
export const ORDERED_COMPONENTS: ComponentDoc[] = CATEGORY_ORDER.flatMap(
  componentsInCategory,
);

/* ------------------------------------------------------------------ */
/* Sidebar sections                                                    */
/* ------------------------------------------------------------------ */

export interface NavLink {
  title: string;
  href: string;
  external?: boolean;
}

export interface NavSection {
  id: string;
  label: string;
  links: NavLink[];
}

const sectionLink = (slug: string): NavLink => {
  const section = DOC_SECTIONS.find((s) => s.slug === slug);
  return { title: section?.title ?? slug, href: `/docs/${slug}` };
};

/**
 * Non-component sidebar sections, in display order. The Components
 * section (collapsible categories) is rendered between
 * `getting-started` and `backend` by the sidebar component.
 */
export const NAV_SECTIONS_BEFORE: NavSection[] = [
  {
    id: 'getting-started',
    label: 'Getting started',
    links: [
      { title: 'Introduction', href: '/docs' },
      sectionLink('installation'),
      sectionLink('modes'),
      sectionLink('cli'),
    ],
  },
];

export const NAV_SECTIONS_AFTER: NavSection[] = [
  {
    id: 'backend',
    label: 'Backend & data',
    links: [sectionLink('backend-adapters'), sectionLink('hooks')],
  },
  {
    id: 'concepts',
    label: 'Concepts',
    links: [
      sectionLink('panels'),
      sectionLink('resources'),
      sectionLink('forms'),
      sectionLink('tables'),
      sectionLink('actions'),
      sectionLink('infolists'),
      sectionLink('widgets'),
      sectionLink('notifications'),
      sectionLink('navigation'),
      sectionLink('demo'),
    ],
  },
  {
    id: 'resources',
    label: 'Resources',
    links: [
      { title: 'llms.txt', href: '/llms.txt', external: true },
      { title: 'llms-full.txt', href: '/llms-full.txt', external: true },
      { title: 'AI markdown index', href: '/ai/index.md', external: true },
      {
        title: 'Live dashboard',
        href: 'https://filament-ui-react-demo.vercel.app/admin',
        external: true,
      },
      {
        title: 'App panel',
        href: 'https://filament-ui-react-demo.vercel.app/app',
        external: true,
      },
    ],
  },
];

export interface DocPageRef {
  title: string;
  href: string;
  group: string;
}

/** Linear reading order: sidebar order, used for prev/next + search. */
export const DOC_ORDER: DocPageRef[] = [
  ...NAV_SECTIONS_BEFORE.flatMap((section) =>
    section.links.map((link) => ({
      title: link.title,
      href: link.href,
      group: section.label,
    })),
  ),
  { title: 'Components', href: '/docs/components', group: 'Components' },
  ...ORDERED_COMPONENTS.map((c) => ({
    title: c.name,
    href: `/docs/components/${c.slug}`,
    group: CATEGORY_LABELS[c.category] ?? c.category,
  })),
  ...NAV_SECTIONS_AFTER.filter((s) => s.id !== 'resources').flatMap(
    (section) =>
      section.links.map((link) => ({
        title: link.title,
        href: link.href,
        group: section.label,
      })),
  ),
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
