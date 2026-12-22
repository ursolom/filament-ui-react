/**
 * Navigation barrel — NAV-001..NAV-009 (9/9)
 *
 * - NAV-001 Navigation Overview — Sidebar assembly + types/helpers
 *   (navigation-overview.md)
 * - NAV-002 Sidebar Navigation Item — SidebarNavigationItem
 *   (sidebar-navigation-item.md)
 * - NAV-003 Sidebar Navigation Group — SidebarNavigationGroup
 *   (sidebar-navigation-group.md)
 * - NAV-004 Topbar + Topbar Items — Topbar / TopbarItem (topbar-items.md);
 *   absent in the Demo admin (topbar(false)), present in the app panel
 * - NAV-005 User Menu — UserMenu (user-menu.md)
 * - NAV-006 Global Search (Cmd+K) — GlobalSearch (global-search.md)
 * - NAV-007 Tenant Menu / Switcher — TenantMenu (tenant-menu.md)
 * - NAV-008 Breadcrumbs (usage in panels) — PanelBreadcrumbs /
 *   BreadcrumbsUsage composition over the PRIM-004-001 primitive
 *   (breadcrumbs-usage.md)
 * - NAV-009 Sub-Navigation — SubNavigation (sub-navigation.md)
 *
 * Styles: navigation.css (token vars only). It must be imported once by the
 * app shell (src/index.css) or by the consuming page.
 */

// Register this category's Heroicons (tree-shakeable named imports).
import './icon-registry';


export { Sidebar, type SidebarProps } from './Sidebar';
export {
  SidebarNavigationItem,
  type SidebarNavigationItemProps,
} from './SidebarNavigationItem';
export {
  SidebarNavigationGroup,
  type SidebarNavigationGroupProps,
} from './SidebarNavigationGroup';
export { Topbar, TopbarItem, type TopbarItemProps, type TopbarProps } from './Topbar';
export { UserMenu, type UserMenuProps } from './UserMenu';
export { TenantMenu, type TenantMenuProps } from './TenantMenu';
export { GlobalSearch, type GlobalSearchProps } from './GlobalSearch';
export { SubNavigation, type SubNavigationProps } from './SubNavigation';
export {
  BreadcrumbsUsage,
  PanelBreadcrumbs,
  buildBreadcrumbTrail,
  type BreadcrumbTrailInput,
  type PanelBreadcrumbsProps,
} from './BreadcrumbsUsage';
export { MenuItemList } from './MenuItems';
export * from './types';
