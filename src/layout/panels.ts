/**
 * Demo panel layout configs + navigation tree.
 *
 * Specs: 04-demo-analysis/panels/admin-panel.md (DEMO-PANEL-001),
 * panels/app-panel.md (DEMO-PANEL-002), DEMO_NAVIGATION_MAP.md
 * (DEMO-NAV-001), DEMO_ARCHITECTURE.md;
 * 02-layout-system/PANEL_ARCHITECTURE.md §2, NAVIGATION.md §2,
 * SIDEBAR.md §1, TOPBAR.md §1.
 *
 * Route deviation (host constraint, Phase 4 brief): the original
 * admin panel has no path prefix and mounts at the site root
 * (DEMO-PANEL-001, INFERRED from absence of ->path()). Here `/`
 * redirects to the component gallery, so the admin shell mounts at
 * `/admin/*` and every DEMO-NAV-001 slug is prefixed with `/admin`.
 * Slug quirks are preserved exactly: HR resources are `hr/*`,
 * Projects/Tasks/Timesheets are unprefixed, Shop is `shop/*`,
 * Blog is `blog/*`, and both "Categories" items keep their label.
 */

import type {
  GlobalSearchGroupDef,
  NavigationGroupDef,
} from '../components/navigation';
import type { PanelLayoutConfig, ShellChromeData } from './types';

/**
 * Admin sidebar tree in render order (DEMO-NAV-001 §1): ungrouped
 * Welcome / Shop Dashboard / HR Dashboard by sort, then groups
 * Shop -> HR -> Projects -> Blog. Icons are the outlined Heroicons
 * named in the map.
 *
 * TODO-VERIFY / Phase 6: navigation badges are live counts
 * (Products qty < security_stock, Orders status = new, Leave
 * Requests pending, Expenses submitted, Projects active, Tasks
 * in_progress). No counts are invented here; Phase 6 wires them to
 * the data layer.
 */
export const adminNavigation: NavigationGroupDef[] = [
  {
    items: [
      {
        id: 'welcome',
        label: 'Welcome',
        icon: 'o-home',
        href: '/admin',
        sort: -2,
      },
      {
        id: 'shop-dashboard',
        label: 'Shop Dashboard',
        icon: 'o-shopping-cart',
        href: '/admin/shop',
        sort: 2,
      },
      {
        id: 'hr-dashboard',
        label: 'HR Dashboard',
        icon: 'o-briefcase',
        href: '/admin/hr',
        sort: 3,
      },
    ],
  },
  {
    label: 'Shop',
    items: [
      { id: 'products', label: 'Products', icon: 'o-bolt', href: '/admin/shop/products', sort: 0 },
      { id: 'orders', label: 'Orders', icon: 'o-shopping-bag', href: '/admin/shop/orders', sort: 1 },
      { id: 'customers', label: 'Customers', icon: 'o-user-group', href: '/admin/shop/customers', sort: 2 },
      { id: 'brands', label: 'Brands', icon: 'o-bookmark-square', href: '/admin/shop/brands', sort: 3 },
      { id: 'shop-categories', label: 'Categories', icon: 'o-tag', href: '/admin/shop/categories', sort: 4 },
    ],
  },
  {
    label: 'HR',
    items: [
      { id: 'employees', label: 'Employees', icon: 'o-identification', href: '/admin/hr/employees', sort: 0 },
      { id: 'departments', label: 'Departments', icon: 'o-building-office-2', href: '/admin/hr/departments', sort: 1 },
      { id: 'leave-requests', label: 'Leave Requests', icon: 'o-calendar-days', href: '/admin/hr/leave-requests', sort: 2 },
      { id: 'expenses', label: 'Expenses', icon: 'o-receipt-percent', href: '/admin/hr/expenses', sort: 3 },
    ],
  },
  {
    label: 'Projects',
    items: [
      { id: 'projects', label: 'Projects', icon: 'o-folder', href: '/admin/projects', sort: 0 },
      { id: 'tasks', label: 'Tasks', icon: 'o-clipboard-document-check', href: '/admin/tasks', sort: 1 },
      { id: 'timesheets', label: 'Timesheets', icon: 'o-clock', href: '/admin/timesheets', sort: 2 },
    ],
  },
  {
    label: 'Blog',
    items: [
      { id: 'posts', label: 'Posts', icon: 'o-document-text', href: '/admin/blog/posts', sort: 0 },
      { id: 'blog-categories', label: 'Categories', icon: 'o-rectangle-stack', href: '/admin/blog/categories', sort: 1 },
      { id: 'authors', label: 'Authors', icon: 'o-users', href: '/admin/blog/authors', sort: 2 },
    ],
  },
];

/**
 * Admin panel (DEMO-PANEL-001): default panel, topbar(false),
 * databaseNotifications(), globalSearchKeyBindings(command+k,
 * ctrl+k) with suffix, spa(), primary Blue, Albert Sans.
 * Brand logo images (images/logo/dark.svg, dark-mode
 * images/logo/primary.svg) are not in this repo — TODO-VERIFY /
 * Phase 6 asset import; the shell renders the brand name as text.
 *
 * sidebarCollapsibleOnDesktop: Filament's panel default is false
 * and the Demo provider does not override it
 * (PANEL_ARCHITECTURE §1). It is enabled here because the Phase 4
 * brief requires the 320px <-> 72px collapsed rail with
 * persistence; recorded as a deviation in the phase report.
 */
export const adminPanelLayout: PanelLayoutConfig = {
  id: 'admin',
  basePath: '/admin',
  brandName: 'Filament Demo',
  themeVariant: 'demo',
  topbar: false,
  navigation: adminNavigation,
  globalSearch: true,
  databaseNotifications: true,
  tenancy: false,
  maxContentWidth: '7xl',
  sidebarCollapsibleOnDesktop: true,
};

/**
 * App panel (DEMO-PANEL-002): id/path `app`, registration,
 * password reset, email verification, tenant(Team) with
 * RegisterTeam ("New team"). No color/font/topbar/search/
 * notifications overrides -> production defaults apply (Amber,
 * Inter Variable, topbar shown, no global search, no database
 * notifications). Its only in-tenant page is the empty Settings
 * page (icon OutlinedDocumentText, DEMO-NAV-001 §4); do not invent
 * resources or widgets for this panel.
 *
 * Tenant-scoped URLs are `/app/{tenant}/...` (INFERRED — Filament
 * tenancy routing convention), so the config is built per tenant.
 */
export function buildAppPanelLayout(tenantId: string): PanelLayoutConfig {
  return {
    id: 'app',
    basePath: '/app',
    brandName: 'Filament',
    themeVariant: 'production',
    topbar: true,
    navigation: [
      {
        items: [
          {
            id: 'settings',
            label: 'Settings',
            icon: 'o-document-text',
            href: `/app/${tenantId}/settings`,
            sort: 0,
          },
        ],
      },
    ],
    globalSearch: false,
    databaseNotifications: false,
    tenancy: true,
    maxContentWidth: '7xl',
    sidebarCollapsibleOnDesktop: true,
  };
}

/**
 * Global-search groups derived from the navigation tree until
 * Phase 6 wires searchable resources/attributes (NAVIGATION.md §4:
 * results grouped by resource). Navigation entries are real spec
 * data; no record results are invented.
 */
export function searchGroupsFromNavigation(
  navigation: NavigationGroupDef[],
): GlobalSearchGroupDef[] {
  return navigation
    .map((group) => ({
      label: group.label ?? 'Pages',
      results: group.items
        .filter((item) => item.href)
        .map((item) => ({
          id: item.id ?? item.href ?? item.label,
          title: item.label,
          icon: item.icon,
          href: item.href,
          details: group.label ? { Group: group.label } : undefined,
        })),
    }))
    .filter((group) => group.results.length > 0);
}

/**
 * Placeholder chrome data proving the shell until Phase 5/6 supply
 * the seeded demo account, teams and notifications.
 * TODO-VERIFY: seeded demo user name/email and team names live in
 * the demo seeders (demo-analysis data scope) — none are claimed
 * here; labels below are explicit placeholders.
 */
export function placeholderChromeData(
  panel: PanelLayoutConfig,
): ShellChromeData {
  const tenant = {
    id: 'team',
    name: 'Demo team',
    href: '/app/team/settings',
  };
  return {
    user: { name: 'Demo User' },
    currentTenant: panel.tenancy ? tenant : undefined,
    tenants: panel.tenancy ? [tenant] : undefined,
    searchGroups: panel.globalSearch
      ? searchGroupsFromNavigation(panel.navigation)
      : undefined,
    notifications: [],
  };
}
