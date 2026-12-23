/**
 * Phase 4 layout contracts.
 *
 * Specs: 02-layout-system/PANEL_ARCHITECTURE.md,
 * PANEL_LAYOUT.md (LAYOUT-SHELL-001..005, LAYOUT-SIDEBAR-001..009,
 * LAYOUT-TOPBAR-001..006, LAYOUT-CONTENT-001, LAYOUT-PAGE-001..004,
 * LAYOUT-SIMPLE-001..004), SIDEBAR.md, TOPBAR.md, NAVIGATION.md,
 * PAGE_HEADERS.md (LAYOUT-HEADER-001..003), BREADCRUMBS.md
 * (LAYOUT-BREADCRUMBS-001), CONTENT_CONTAINERS.md,
 * GRID_AND_COLUMNS.md, PAGE_LAYOUTS.md, RESPONSIVE_LAYOUTS.md;
 * 04-demo-analysis/DEMO_ARCHITECTURE.md, DEMO_NAVIGATION_MAP.md
 * (DEMO-NAV-001), panels/admin-panel.md (DEMO-PANEL-001),
 * panels/app-panel.md (DEMO-PANEL-002).
 *
 * A panel is a config object plus a shell component
 * (PANEL_ARCHITECTURE §4). Placement of global search, database
 * notifications and the user menu is *derived* from `topbar` exactly
 * as the HasGlobalSearch / HasNotifications / HasUserMenu position
 * defaults do (PANEL_ARCHITECTURE §1): topbar shown -> topbar end
 * cluster; topbar hidden -> sidebar header controls / sidebar footer.
 * Nothing here hard-codes the Demo admin placement.
 */

import type { ReactNode } from 'react';
import type { GlobalSearchGroupDef, GlobalSearchHandler, GlobalSearchResultDef, MenuItemDef, NavigationGroupDef, NavigationItemDef, NavigationUserDef, TenantDef } from '../components/navigation/types';
import type { DatabaseNotificationRecord } from '../components/notifications/types';
import type { ThemeVariant } from '../tokens/theme';

/**
 * Named render-hook slots (PANEL_ARCHITECTURE §3: render hooks at
 * every shell boundary, PanelsRenderHook::*).
 *
 * Verified against PanelsRenderHook.php at pinned 5a081a5: values
 * are 'panels::body.start', 'panels::body.end',
 * 'panels::content.start/end', 'panels::page.footer' etc. These
 * React slot keys stay descriptive; the string values live in
 * PANELS_RENDER_HOOKS (components/panels/types.ts).
 */
export interface RenderHookSlots {
  /** Before the skip link / shell tree (body start). */
  bodyStart?: ReactNode;
  /** After the toast stack (body end). */
  bodyEnd?: ReactNode;
  /** Inside the sidebar, above the header controls. */
  sidebarStart?: ReactNode;
  /** Inside the sidebar, below the navigation. */
  sidebarEnd?: ReactNode;
  /** Topbar start cluster, after the logo (topbar panels only). */
  topbarStart?: ReactNode;
  /** Topbar end cluster, before search/notifications/user menu. */
  topbarEnd?: ReactNode;
  /** Main container, before the page slot. */
  contentStart?: ReactNode;
  /** Main container, after the page slot. */
  contentEnd?: ReactNode;
  /** Page header, after the actions container. */
  pageHeaderEnd?: ReactNode;
  /** Page footer, after the page content grid. */
  pageFooter?: ReactNode;
}

export type RenderHookSlotName = keyof RenderHookSlots;

/**
 * Width scale (CONTENT_CONTAINERS §3): `fi-width-*` maps 1:1 to the
 * Tailwind `max-w-*` scale. Default main width `7xl` (1280px),
 * simple-shell width `lg` (512px); px values INFERRED in the spec.
 */
export type ContentWidth =
  | '3xs'
  | '2xs'
  | 'xs'
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | '2xl'
  | '3xl'
  | '4xl'
  | '5xl'
  | '6xl'
  | '7xl'
  | 'none'
  | 'full'
  | 'min'
  | 'max'
  | 'fit'
  | 'prose'
  | 'container'
  | 'screen-sm'
  | 'screen-md'
  | 'screen-lg'
  | 'screen-xl'
  | 'screen-2xl';

/** Panel ids in the Demo (DEMO-PANEL-001 / DEMO-PANEL-002). */
export type LayoutPanelId = 'admin' | 'app';

/**
 * One panel's layout configuration (PANEL_ARCHITECTURE §1/§2).
 * The two Demo panels differ deliberately: admin is Demo-themed
 * (Blue / Albert Sans, no topbar, database notifications,
 * config-opted Cmd+K);
 * app keeps production defaults (Amber / Inter, topbar shown) plus
 * tenancy. Do not apply Demo admin theming to the app panel.
 */
export interface PanelLayoutConfig {
  id: LayoutPanelId;
  /** Mount path in this SPA: '/admin' or '/app'. */
  basePath: string;
  /** Brand text shown in the sidebar header / topbar start. */
  brandName: string;
  /**
   * Token variant applied while the shell is mounted:
   * admin -> 'demo' (Blue, Albert Sans), app -> 'production'
   * (Amber, Inter Variable) — PANEL_ARCHITECTURE §2.
   */
  themeVariant: ThemeVariant;
  /** Admin: false (topbar(false)); app: true (production default). */
  topbar: boolean;
  /** Sidebar navigation groups in render order (DEMO-NAV-001). */
  navigation: NavigationGroupDef[];
  /** Global search enabled (admin demo: on; app: not configured). */
  globalSearch: boolean;
  /**
   * globalSearchKeyBindings([...]) — production default is none
   * (HasGlobalSearch::$globalSearchKeyBindings = [] at pinned
   * 5a081a5). Only a panel config may opt in; the Demo admin
   * config passes ['command+k', 'ctrl+k']. The shell itself
   * hard-codes no binding.
   */
  globalSearchKeyBindings?: readonly string[];
  /**
   * globalSearchFieldKeyBindingSuffix() — production default off;
   * shows the first binding as the field suffix when enabled.
   */
  globalSearchFieldKeyBindingSuffix?: boolean;
  /** Database notifications enabled (admin only in the Demo). */
  databaseNotifications: boolean;
  /** Tenancy enabled -> tenant menu (app panel only). */
  tenancy: boolean;
  /** Main content max width; Demo sets no override -> '7xl'. */
  maxContentWidth: ContentWidth;
  /** Sidebar collapsible on desktop (320px <-> 72px rail). */
  sidebarCollapsibleOnDesktop: boolean;
}

/** Data the shell chrome renders; supplied by the host / Phase 5-6. */
export interface ShellChromeData {
  user: NavigationUserDef;
  userMenuItems?: MenuItemDef[];
  /** Current tenant + switchable tenants (tenancy panels). */
  currentTenant?: TenantDef;
  tenants?: TenantDef[];
  /**
   * Static grouped global-search results, filtered client-side.
   * Ignored when `onSearch` is supplied.
   */
  searchGroups?: GlobalSearchGroupDef[];
  /**
   * Async global search: debounced handler receiving the query and
   * an AbortSignal, returning grouped results from your API.
   * Called with '' on open (suggestions/recents). Without it, the
   * shell falls back to filtering `searchGroups` client-side.
   */
  onSearch?: GlobalSearchHandler;
  /** Debounce for `onSearch` in ms (GlobalSearch default 300). */
  searchDebounceMs?: number;
  /**
   * Custom result selection. When supplied it owns navigation;
   * otherwise the shell navigates to the result's internal href.
   */
  onSearchSelect?: (
    result: GlobalSearchResultDef,
    group: GlobalSearchGroupDef,
  ) => void;
  /** Database notification records (empty until Phase 5/6 data). */
  notifications?: readonly DatabaseNotificationRecord[];
  /**
   * Controlled notification handlers (Phase 6: store-backed). When
   * supplied, the bell renders `notifications` directly and reports
   * read/remove/clear through these instead of local state.
   */
  notificationHandlers?: {
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
    remove: (id: string) => void;
    clearAll: () => void;
  };
  /** Sign-out handler (Phase 6 auth); defaults to gallery redirect. */
  onLogout?: () => void;
}

export type { NavigationGroupDef, NavigationItemDef };
