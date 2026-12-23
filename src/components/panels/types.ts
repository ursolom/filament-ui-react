/**
 * Panels — shared contracts
 *
 * Specs (03-components/panels/):
 * - PANEL-001 panel.md — Panel (provider config surface)
 * - PANEL-002 dashboard-page.md — Dashboard Page
 * - PANEL-003 list-records-page.md — ListRecords Page
 * - PANEL-004 create-record-page.md — CreateRecord Page
 * - PANEL-005 edit-record-page.md — EditRecord Page
 * - PANEL-006 view-record-page.md — ViewRecord Page
 * - PANEL-007 manage-records-page.md — ManageRecords Page
 * - PANEL-008 manage-related-records-page.md — ManageRelatedRecords Page
 * - PANEL-009 custom-page.md — Custom Page
 * - PANEL-010 cluster.md — Cluster
 * - PANEL-011 auth-pages.md — Auth Pages
 * - PANEL-012 relation-manager.md — RelationManager UI
 * - PANEL-013 import-export-ui.md — Import / Export UI Surfaces
 *
 * React translation (§10 of each spec): page templates are composable
 * components; the form / infolist / table / widget / navigation surfaces
 * are slots or definition objects owned by their own sections. Nothing
 * here imports src/components/widgets or src/components/navigation —
 * those areas are ReactNode slots supplied by the host (parallel work).
 *
 * Verified shell values (pinned 5a081a5): sidebar 20rem / 4.5rem
 * collapsed, content max-width configurable (HasMaxContentWidth,
 * default null → layout falls back to Width::SevenExtraLarge 80rem;
 * simple pages Width::Large 32rem). Production defaults are
 * Amber/Zinc/Inter with topbar; the Demo admin overrides
 * (Blue/Albert Sans/topbar off/database notifications/Cmd+K) are
 * opt-in config, never package defaults.
 */

import type { ReactNode } from 'react';
import type { ActionDef } from '../actions/types';
import type { BreadcrumbItem } from '../primitives/Breadcrumbs';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';

/* ------------------------------------------------------------------ */
/* PANEL-001 — Panel config                                            */
/* ------------------------------------------------------------------ */

/**
 * Dark-mode variant: source darkMode(condition = true, isForced =
 * false) + themeSwitcher() (HasDarkMode). `true` = available with
 * switcher, `'system'` = follows OS, `'forced'` = always dark,
 * `false` = disabled. Production default: true.
 */
export type PanelDarkMode = boolean | 'system' | 'forced';

/** MFA provider kinds (PANEL-011 §3: app TOTP + email providers). */
export type PanelMfaProviderKind = 'app' | 'email';

export interface PanelMfaProvider {
  kind: PanelMfaProviderKind;
  /** Display label; defaults are the host's translation concern. */
  label?: string;
  /** AppAuthentication::make() style options are host-defined. */
  options?: Record<string, unknown>;
}

/** Auth feature toggles (PANEL-011 §6, PANEL-001 §9 fluent chain). */
export interface PanelAuthConfig {
  /** ->login() — optionally a custom page id replacing the default. */
  login?: boolean | { page?: string };
  /** ->registration() */
  registration?: boolean | { page?: string };
  /** ->passwordReset() */
  passwordReset?: boolean | { requestPage?: string; resetPage?: string };
  /** ->emailVerification() */
  emailVerification?: boolean | { page?: string };
  /** ->profile() */
  profile?: boolean | { page?: string };
  /** ->multiFactorAuthentication([...]) */
  multiFactorAuthentication?: PanelMfaProvider[];
  /** Require MFA setup before panel access (PANEL-011 setup page). */
  multiFactorAuthenticationRequired?: boolean;
}

/**
 * Discovery directories (PANEL-001 §8: discovery scans directories for
 * Resources/Pages/Widgets/Clusters). In React these are manifest keys /
 * module globs resolved by the host build, not runtime filesystem scans.
 */
export interface PanelDiscoveryConfig {
  resources?: string[];
  pages?: string[];
  widgets?: string[];
  clusters?: string[];
}

/** A registered resource/page/widget/cluster entry in the manifest. */
export interface PanelRegistryEntry {
  id: string;
  label?: string;
  /** Route path relative to the panel path. */
  path?: string;
  navigationIcon?: IconName;
  navigationLabel?: string;
  navigationGroup?: string;
  navigationSort?: number;
  /** PANEL-010: cluster this entry belongs to (BelongsToCluster). */
  clusterId?: string;
  /** canAccess() result resolved by the host (PANEL-009 §7). */
  canAccess?: boolean;
}

export interface PanelPlugin {
  id: string;
  /** HasPlugins extension point; host-defined registration payload. */
  register?: (panel: PanelConfig) => Partial<PanelConfig> | void;
}

/**
 * Sub-navigation placement: SubNavigationPosition enum
 * (Pages/Enums/SubNavigationPosition.php) — start | end | top,
 * panel default Start (HasSubNavigation).
 */
export type SubNavigationPosition = 'start' | 'end' | 'top';

/**
 * PANEL-001 — the fluent PanelProvider chain as one config object
 * (§10: "PanelConfig object + <PanelShell config>; one config per
 * panel (admin/app)"). Concern list verified in §5: HasAuth/Avatars/
 * BrandLogo/BrandName/Breadcrumbs/Broadcasting/Colors/DarkMode/Font/
 * GlobalSearch/Icons/MaxContentWidth/Navigation/Notifications/Sidebar/
 * SubNavigation/Tenancy/Theme/TopNavigation/Topbar/UserMenu/Plugins/
 * RenderHooks/SpaMode/UnsavedChangesAlerts/ErrorNotifications/
 * DatabaseTransactions/Assets/Components/Routes/Middleware/Id.
 */
export interface PanelConfig {
  /** ->id('admin') */
  id: string;
  /** ->path('admin') — normalized to a leading slash by definePanel(). */
  path: string;
  /** ->default() */
  isDefault?: boolean;
  /** BrandName / BrandLogo concerns. */
  brandName?: string;
  brandLogo?: ReactNode;
  /**
   * ->colors(['primary' => Color::Blue]) — palette names per semantic
   * color. Token application is the theme layer's job (src/tokens).
   */
  colors?: Partial<Record<FilamentColor, string>>;
  /** ->font('Albert Sans') — production default 'Inter Variable'. */
  font?: string;
  /**
   * Theme variant isolation: 'production' (Amber/Zinc/Inter, the
   * default) or 'demo' (Blue/Albert Sans, Demo admin panel only).
   * PanelShell stamps data-theme so demo tokens never leak into a
   * production panel.
   */
  themeVariant?: 'production' | 'demo';
  /** ->breadcrumbs() — production default true. */
  breadcrumbs?: boolean;
  darkMode?: PanelDarkMode;
  auth?: PanelAuthConfig;
  discovery?: PanelDiscoveryConfig;
  /** Explicitly registered entries (->resources()/->pages()/...). */
  resources?: PanelRegistryEntry[];
  pages?: PanelRegistryEntry[];
  widgets?: PanelRegistryEntry[];
  clusters?: PanelRegistryEntry[];
  navigation?: {
    /** Sidebar concern; false hides the sidebar slot entirely. */
    sidebar?: boolean;
    sidebarCollapsible?: boolean;
    /** TopNavigation concern. */
    topNavigation?: boolean;
    subNavigationPosition?: SubNavigationPosition;
  };
  /** ->topbar(false) in the demo admin panel (PANEL-001 §11). */
  topbar?: boolean;
  /** HasSidebar widths; defaults 20rem / 4.5rem collapsed (§5). */
  sidebarWidth?: string;
  sidebarCollapsedWidth?: string;
  /** HasMaxContentWidth; default null → layout Width::SevenExtraLarge
   * (80rem). A width token ('7xl') or CSS length. */
  maxContentWidth?: string | null;
  /** simplePageMaxContentWidth(); default null → Width::Large (32rem). */
  simplePageMaxContentWidth?: string | null;
  /** ->databaseNotifications() (demo admin enabled, §11). */
  databaseNotifications?: boolean;
  broadcasting?: boolean;
  /** GlobalSearch concern; production default enabled, topbar
   * position when the panel has a topbar, else sidebar. */
  globalSearch?: boolean;
  /** globalSearchKeyBindings([...]) — production default none;
   * Demo admin passes ['command+k', 'ctrl+k']. */
  globalSearchKeyBindings?: readonly string[];
  /** globalSearchFieldKeyBindingSuffix() — production default off. */
  globalSearchFieldKeyBindingSuffix?: boolean;
  /** globalSearchDebounce() in ms — production default 500. */
  globalSearchDebounceMs?: number;
  /** ->spa() (wire:navigate) (§6). */
  spa?: boolean;
  tenancy?: {
    enabled: boolean;
    /** Tenant registration page toggle (demo app panel, PANEL-011 §11). */
    registration?: boolean;
  };
  unsavedChangesAlerts?: boolean;
  errorNotifications?: boolean;
  databaseTransactions?: boolean;
  /** Middleware concern — names only; execution is the host router's. */
  middleware?: string[];
  plugins?: PanelPlugin[];
  /**
   * RenderHooks concern — hook-name → node map rendered by
   * PanelShell. Names are the PanelsRenderHook constants
   * (PANELS_RENDER_HOOKS below), e.g. 'panels::body.start'.
   */
  renderHooks?: Record<string, ReactNode>;
  /** Assets/Components/Routes concerns — host manifest payloads. */
  assets?: string[];
  routes?: { path: string; name?: string }[];
}

/** PanelsRenderHook constant values (View/PanelsRenderHook.php). */
export const PANELS_RENDER_HOOKS = {
  bodyStart: 'panels::body.start',
  bodyEnd: 'panels::body.end',
  contentBefore: 'panels::content.before',
  contentStart: 'panels::content.start',
  contentEnd: 'panels::content.end',
  contentAfter: 'panels::content.after',
  footer: 'panels::footer',
  globalSearchStart: 'panels::global-search.start',
  globalSearchEnd: 'panels::global-search.end',
  layoutStart: 'panels::layout.start',
  layoutEnd: 'panels::layout.end',
  pageStart: 'panels::page.start',
  pageEnd: 'panels::page.end',
  sidebarStart: 'panels::sidebar.start',
  sidebarFooter: 'panels::sidebar.footer',
  simpleLayoutStart: 'panels::simple-layout.start',
  simpleLayoutEnd: 'panels::simple-layout.end',
  topbarBefore: 'panels::topbar.before',
  topbarAfter: 'panels::topbar.after',
} as const;

/**
 * Fill production panel defaults (pinned source): topbar on,
 * Amber primary, Inter Variable, dark mode available, breadcrumbs
 * on, global search on with no key bindings / no suffix / 500ms
 * debounce, database notifications off, max content width null
 * (layout 7xl fallback). Demo values are explicit opt-ins.
 */
export function definePanel(config: PanelConfig): PanelConfig {
  const path = config.path.startsWith('/')
    ? config.path
    : `/${config.path}`;
  let resolved: PanelConfig = {
    maxContentWidth: null,
    simplePageMaxContentWidth: null,
    topbar: true,
    themeVariant: 'production',
    colors: { primary: 'amber', gray: 'zinc' },
    font: 'Inter Variable',
    darkMode: true,
    breadcrumbs: true,
    globalSearch: true,
    globalSearchKeyBindings: [],
    globalSearchFieldKeyBindingSuffix: false,
    globalSearchDebounceMs: 500,
    databaseNotifications: false,
    spa: false,
    sidebarWidth: '20rem',
    sidebarCollapsedWidth: '4.5rem',
    ...config,
    path: path === '/' ? path : path.replace(/\/$/, ''),
  };
  for (const plugin of config.plugins ?? []) {
    const patch = plugin.register?.(resolved);
    if (patch) {
      resolved = { ...resolved, ...patch, id: resolved.id, path: resolved.path };
    }
  }
  return resolved;
}

/** Join a panel path with a sub-path (route manifest helper). */
export function panelUrl(panel: PanelConfig, subPath = ''): string {
  const clean = subPath.replace(/^\//, '');
  if (!clean) return panel.path;
  return panel.path === '/' ? `/${clean}` : `${panel.path}/${clean}`;
}

/** Whether a pathname belongs to this panel (multi-panel routing). */
export function isPanelPath(panel: PanelConfig, pathname: string): boolean {
  // A root panel (path '/') owns every pathname.
  if (panel.path === '/') return pathname.startsWith('/');
  return pathname === panel.path || pathname.startsWith(`${panel.path}/`);
}

/* ------------------------------------------------------------------ */
/* Shared page-template contracts (PANEL-002..010)                     */
/* ------------------------------------------------------------------ */

/**
 * Page header (header/index.blade.php + header.css): breadcrumbs,
 * heading, subheading, header actions.
 */
export interface PageHeaderProps<Row = unknown> {
  heading?: ReactNode;
  subheading?: ReactNode;
  breadcrumbs?: readonly BreadcrumbItem[];
  /** getHeaderActions() as action definitions (actions section). */
  headerActions?: ActionDef<Row>[];
  /** Record handed to header actions on record pages. */
  record?: Row;
  /** Free-form actions slot, rendered after headerActions. */
  actions?: ReactNode;
}

export interface PanelPageProps<Row = unknown> extends PageHeaderProps<Row> {
  /** Per-page max content width override (HasMaxContentWidth, §6). */
  maxContentWidth?: string | null;
  /** Sub-navigation slot (navigation section owns the component). */
  subNavigation?: ReactNode;
  /** Mobile sub-navigation menu slot, rendered before the header
   * (page/index.blade.php mobile-menu position). */
  subNavigationMobile?: ReactNode;
  subNavigationPosition?: SubNavigationPosition;
  /** Header/footer widget slots (widgets section owns components). */
  headerWidgets?: ReactNode;
  footerWidgets?: ReactNode;
  /**
   * Authorization result (CanAuthorizeResourceAccess, §8). `false`
   * renders the unauthorized state instead of children. Source
   * aborts with a 403 response (authorizeAccess); the host owns the
   * error page, this surface is the in-shell fallback.
   */
  authorized?: boolean;
  unauthorizedHeading?: ReactNode;
  unauthorizedDescription?: ReactNode;
  /** Called once when unauthorized (host performs redirect if wanted). */
  onUnauthorized?: () => void;
  /** Lazy table/form loading state (§7). */
  isLoading?: boolean;
  loadingLabel?: string;
  className?: string;
  children?: ReactNode;
}

/** Navigation registration shared by CustomPage/Cluster/Dashboard. */
export interface PageNavigationConfig {
  navigationIcon?: IconName;
  navigationLabel?: string;
  navigationGroup?: string;
  navigationSort?: number;
  /** routePath / routeName (PANEL-009 §6). */
  routePath?: string;
  routeName?: string;
  /** canAccess() — false hides nav item and 403s the page (§7). */
  canAccess?: boolean;
}
