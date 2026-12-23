/**
 * Navigation — NAV-001 (overview) shared types & assembly helpers
 *
 * Spec: 03-components/navigation/navigation-overview.md (NAV-001) plus the
 * per-component specs NAV-002..NAV-009. Source: packages/panels/src/Navigation
 * (NavigationManager, NavigationBuilder, NavigationItem, NavigationGroup,
 * MenuItem) and Panel/Concerns/HasNavigation.
 *
 * React translation per NAV-001 §10: navigation as data (route manifest
 * mirroring resources/pages/clusters), grouped/sorted by the helpers below,
 * active state derived from the router location (`currentUrl`).
 *
 * VERIFIED — SOURCE CONFIRMED (NAV-001 §5): sidebar width 20rem (320px),
 * collapsed 4.5rem (72px) — HasSidebar defaults, already tokenised as
 * --sidebar-width / --sidebar-collapsed-width in src/tokens/tokens.css.
 * Demo admin: groups Shop/HR/Projects/Blog, sidebar only (topbar false);
 * app panel: sidebar + topbar + tenant menu (NAV-001 §11).
 */

import type { ReactNode } from 'react';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';

export type NavigationColor = FilamentColor;

/**
 * Badge value (NAV-002 §6/§8): static scalar, labelled object, or a closure
 * returning either (live count). `null`/`undefined`/`false` hides the badge.
 */
export type NavigationBadgeValue =
  | string
  | number
  | { label: string | number; color?: NavigationColor }
  | null
  | undefined
  | false;

export type NavigationBadge =
  | NavigationBadgeValue
  | (() => NavigationBadgeValue);

/** Visibility closure (NAV-001 §8: canAccess/visible closures). */
export type NavigationVisibility = boolean | (() => boolean);

/** Active-state override (NAV-002 §7: isActive / activeWhen closure). */
export type NavigationActiveState =
  | boolean
  | ((currentUrl: string) => boolean);

/**
 * One sidebar/topbar/sub-navigation link — NAV-002 (NavigationItem.php).
 * `childItems` nest expandable children; `parentItem` names the parent label
 * when items are declared flat (NAV-002 §6).
 */
export interface NavigationItemDef {
  /** Stable key; defaults to label + href. */
  id?: string;
  label: string;
  /** Outlined Heroicon name, e.g. 'o-shopping-cart' (NAV-002 §11). */
  icon?: IconName;
  /** Icon swapped in while the item is active (NAV-002 §6). */
  activeIcon?: IconName;
  href?: string;
  onClick?: () => void;
  badge?: NavigationBadge;
  badgeColor?: NavigationColor;
  /** Badge tooltip (NavigationItem::$badgeTooltip, NAVIGATION.md §1). */
  badgeTooltip?: string;
  childItems?: NavigationItemDef[];
  openUrlInNewTab?: boolean;
  /** Registration sort within its group (NAV-001 §8); lower first. */
  sort?: number;
  /** Group label when declared flat (NAV-002 §9 ->group('Shop')). */
  group?: string;
  parentItem?: string;
  visible?: NavigationVisibility;
  active?: NavigationActiveState;
  disabled?: boolean;
}

/**
 * Labelled, optionally collapsible sidebar section — NAV-003
 * (NavigationGroup.php). Unlabelled group is the default group (NAV-003 §6).
 */
export interface NavigationGroupDef {
  id?: string;
  label?: string;
  icon?: IconName;
  badge?: NavigationBadge;
  badgeColor?: NavigationColor;
  /**
   * NavigationGroup::isCollapsible(): explicit value, else the panel's
   * collapsibleNavigationGroups() setting (HasSidebar default true).
   * The header (and therefore the toggle) only renders with a label.
   */
  collapsible?: boolean;
  /** Initial collapsed state (NAV-003 §6 collapsed()). */
  defaultCollapsed?: boolean;
  sort?: number;
  visible?: NavigationVisibility;
  items: NavigationItemDef[];
}

/**
 * Dropdown menu entry — NAV-005/NAV-007 (Navigation/MenuItem.php), shared by
 * user-menu items, tenant-menu items and global-search result actions.
 */
export interface MenuItemDef {
  id?: string;
  label: string;
  icon?: IconName;
  href?: string;
  onClick?: () => void;
  color?: NavigationColor;
  badge?: NavigationBadge;
  badgeColor?: NavigationColor;
  openUrlInNewTab?: boolean;
  visible?: NavigationVisibility;
  disabled?: boolean;
  /**
   * Menu sort (HasTenancy/HasUserMenu): negative sorts render before
   * the tenant switcher / theme switcher; profile -2/-1, billing -1,
   * register/logout PHP_INT_MAX (last).
   */
  sort?: number;
}

/** Tenant record for the switcher — NAV-007 (HasTenancy). */
export interface TenantDef {
  id: string;
  name: string;
  avatarUrl?: string;
  /** Tenant-scoped URL the switch navigates to (NAV-007 §7). */
  href?: string;
}

/** Authenticated user for the user menu — NAV-005 (HasUserMenu/HasAvatars). */
export interface NavigationUserDef {
  name: string;
  email?: string;
  avatarUrl?: string;
}

/** One global-search hit — NAV-006 (GlobalSearchResult.php). */
export interface GlobalSearchResultDef {
  id: string;
  title: string;
  /** Details map rendered under the title (NAV-006 §4). */
  details?: Record<string, string> | { label: string; value: string }[];
  icon?: IconName;
  href?: string;
  onSelect?: () => void;
  /** Per-result actions (NAV-006 §6). */
  actions?: MenuItemDef[];
  /** Extra searchable text (globally searchable attributes, NAV-006 §3). */
  searchText?: string;
}

/** Results grouped by resource — NAV-006 §3/§4. */
export interface GlobalSearchGroupDef {
  label: string;
  results: GlobalSearchResultDef[];
}

/**
 * Async global-search handler: given the (debounced) query, return
 * grouped results from your API. `signal` aborts when the query
 * changes, the dropdown closes, or the component unmounts — pass it
 * to fetch; results from a superseded call are ignored either way.
 * Like the source Livewire component, it is only called for a
 * non-empty query. A rejection shows the error message.
 */
export type GlobalSearchHandler = (
  query: string,
  signal: AbortSignal,
) => GlobalSearchGroupDef[] | Promise<GlobalSearchGroupDef[]>;

/** SubNavigationPosition enum — NAV-009 §5 VERIFIED: start | end | top. */
export type SubNavigationPosition = 'start' | 'end' | 'top';

/* ------------------------------------------------------------------ */
/* Assembly helpers (NAV-001 §8: order, sort, visibility, active)     */
/* ------------------------------------------------------------------ */

export function resolveVisibility(
  visible: NavigationVisibility | undefined,
): boolean {
  if (visible === undefined) {
    return true;
  }
  return typeof visible === 'function' ? visible() : visible;
}

export function resolveBadge(
  badge: NavigationBadge | undefined,
  fallbackColor?: NavigationColor,
): { label: string; color: NavigationColor } | null {
  const value = typeof badge === 'function' ? badge() : badge;
  if (value === null || value === undefined || value === false) {
    return null;
  }
  if (typeof value === 'object') {
    return { label: String(value.label), color: value.color ?? fallbackColor ?? 'primary' };
  }
  return { label: String(value), color: fallbackColor ?? 'primary' };
}

/** Stable sort by `sort`, preserving registration order (NAV-001 §8). */
export function sortNavigation<T extends { sort?: number }>(
  entries: readonly T[],
): T[] {
  return entries
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => {
      const bySort = (a.entry.sort ?? -1) - (b.entry.sort ?? -1);
      return bySort !== 0 ? bySort : a.index - b.index;
    })
    .map(({ entry }) => entry);
}

/**
 * Active detection (NAV-002 §7): explicit `active` override wins; otherwise
 * URL match against `currentUrl`. In the source, NavigationItem::isActive()
 * is a stored flag set by the navigation manager from the current route
 * (activeWhen() closure overrides it); there is no URL-prefix rule in the
 * item itself. The React translation derives it from the router location:
 * exact match, or prefix match on a path boundary so a resource index
 * stays active on its record pages. Query/hash and a trailing slash are
 * ignored on both sides.
 */
export function isNavigationItemActive(
  item: NavigationItemDef,
  currentUrl: string | undefined,
): boolean {
  if (item.active !== undefined) {
    return typeof item.active === 'function'
      ? item.active(currentUrl ?? '')
      : item.active;
  }
  if (!item.href || !currentUrl) {
    return false;
  }
  const href = item.href.split(/[?#]/)[0].replace(/\/$/, '') || '/';
  const current = currentUrl.split(/[?#]/)[0].replace(/\/$/, '') || '/';
  if (href === '/') {
    return current === '/';
  }
  return current === href || current.startsWith(`${href}/`);
}

/** NAV-002 §8: hasActiveChildItems() — drives parent auto-expand. */
export function hasActiveChildItem(
  item: NavigationItemDef,
  currentUrl: string | undefined,
): boolean {
  return (item.childItems ?? []).some(
    (child) =>
      resolveVisibility(child.visible) &&
      (isNavigationItemActive(child, currentUrl) ||
        hasActiveChildItem(child, currentUrl)),
  );
}

/**
 * Assemble flat items into ordered groups (NAV-001 §8): `groupOrder` mirrors
 * panel navigationGroups(['Shop','HR',…]); ungrouped items land in the
 * unlabelled default group, listed first (NAV-003 §6) — NavigationManager
 * registers the default (unlabelled) group before labelled groups unless
 * navigationGroups() orders otherwise.
 */
/**
 * Nest flat items declaring `parentItem` (NAV-002 §6) under the item with
 * that label, preserving declared childItems first. Orphans (no visible
 * parent with the label) stay top-level rather than disappearing.
 */
function nestParentItems(items: NavigationItemDef[]): NavigationItemDef[] {
  const parents = new Map<string, NavigationItemDef>();
  for (const item of items) {
    if (!item.parentItem && !parents.has(item.label)) {
      parents.set(item.label, item);
    }
  }
  const nested = new Set<NavigationItemDef>();
  const result = items.map((item) => {
    const children = items.filter(
      (child) => child.parentItem === item.label && child !== item,
    );
    if (children.length === 0) return item;
    children.forEach((child) => nested.add(child));
    return {
      ...item,
      childItems: [...(item.childItems ?? []), ...children],
    };
  });
  return result.filter((item) => !nested.has(item) || !parents.has(item.parentItem ?? ''));
}

export function buildNavigationGroups(
  items: readonly NavigationItemDef[],
  groupOrder: readonly string[] = [],
  groupDefs: readonly Omit<NavigationGroupDef, 'items'>[] = [],
): NavigationGroupDef[] {
  const visibleItems = nestParentItems(
    items.filter((item) => resolveVisibility(item.visible)),
  );
  const labels: (string | undefined)[] = [];
  for (const label of groupOrder) {
    if (!labels.includes(label)) {
      labels.push(label);
    }
  }
  for (const item of visibleItems) {
    if (!labels.includes(item.group)) {
      labels.push(item.group);
    }
  }
  if (labels.includes(undefined)) {
    labels.splice(labels.indexOf(undefined), 1);
    labels.unshift(undefined);
  }

  return labels
    .map((label) => {
      const def = groupDefs.find((group) => group.label === label);
      return {
        ...def,
        label,
        items: sortNavigation(
          visibleItems.filter((item) => item.group === label),
        ),
      } satisfies NavigationGroupDef;
    })
    .filter((group) => group.items.length > 0);
}

/** Initials fallback when no avatar URL is supplied (see UserMenu/TenantMenu). */
export function navigationInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export type NavigationSlot = ReactNode;
