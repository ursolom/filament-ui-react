/**
 * SidebarNavigationItem — NAV-002
 *
 * Spec: 03-components/navigation/sidebar-navigation-item.md
 * Source: packages/panels/src/Navigation/NavigationItem.php,
 * resources/views/components/sidebar/item.blade.php,
 * resources/css/components/sidebar.css (pinned 5a081a5).
 *
 * Source structure: `li.fi-sidebar-item` (+ `fi-active`,
 * `fi-sidebar-item-has-active-child-items`, `fi-sidebar-item-has-url`)
 * > `a.fi-sidebar-item-btn` (icon, grouped-border marker, label,
 * badge-ctn) + optional `ul.fi-sidebar-sub-group-items`. There is no
 * chevron toggle in the source: child items render when the item has
 * no URL, is active, or has an active child. In a collapsed sidebar
 * the label and badge are hidden (`x-show` on the open state) and the
 * link gets an aria-label + tooltip with the label; the badge is not
 * replaced by a dot. Hover/focus fill applies only to items with a
 * URL (`.fi-sidebar-item-has-url`).
 *
 * React translation: items with `onClick` (or disabled items) render
 * a <button> with the same classes instead of an anchor; the tooltip
 * is the native `title` (source uses a tooltip component).
 */

import type { MouseEvent } from 'react';
import { Badge } from '../primitives/Badge';
import { Icon } from '../primitives/Icon';
import {
  hasActiveChildItem,
  isNavigationItemActive,
  resolveBadge,
  resolveVisibility,
  sortNavigation,
  type NavigationItemDef,
} from './types';
export interface SidebarNavigationItemProps extends NavigationItemDef {
  /** Router location for active detection (NAV-001 §10). */
  currentUrl?: string;
  /** Longest-match active href; when set, only that item is active. */
  activeHref?: string;
  /** Icon-only rendering inside a collapsed sidebar (NAV-002 §7). */
  sidebarCollapsed?: boolean;
  /** Nesting depth; children render as sub-group items (NAV-002 §4). */
  depth?: number;
  /** Item sits in a labelled group (source `grouped`): iconless items
   * get the grouped-border marker. Set by SidebarNavigationGroup. */
  grouped?: boolean;
  /** Child of another item (source `subGrouped`). */
  subGrouped?: boolean;
  /** First/last in its list — grouped-border line extents. */
  first?: boolean;
  last?: boolean;
  /** Suppress the item icon (group icon present; source nulls item
   * icons when the group has one). */
  hideIcon?: boolean;
  /** SPA navigation hook; return value ignored, default prevented when set. */
  onNavigate?: (item: NavigationItemDef, event: MouseEvent) => void;
}

export function SidebarNavigationItem(props: SidebarNavigationItemProps) {
  const {
    currentUrl,
    activeHref,
    sidebarCollapsed = false,
    depth = 0,
    grouped = false,
    subGrouped = depth > 0,
    first = false,
    last = false,
    hideIcon = false,
    onNavigate,
    ...item
  } = props;

  const children = sortNavigation(
    (item.childItems ?? []).filter((child) => resolveVisibility(child.visible)),
  );
  const hasChildren = children.length > 0;
  const active =
    item.active !== undefined
      ? isNavigationItemActive(item, currentUrl)
      : activeHref !== undefined
        ? (item.href?.split(/[?#]/)[0].replace(/\/$/, '') ?? '') ===
          activeHref
        : isNavigationItemActive(item, currentUrl);
  const activeChild = hasActiveChildItem(item, currentUrl);
  const badge = resolveBadge(item.badge, item.badgeColor);
  const icon = hideIcon
    ? undefined
    : active && item.activeIcon
      ? item.activeIcon
      : item.icon;

  if (!resolveVisibility(item.visible)) {
    return null;
  }

  const handleNavigate = (event: MouseEvent) => {
    if (item.disabled) {
      event.preventDefault();
      return;
    }
    item.onClick?.();
    if (onNavigate) {
      event.preventDefault();
      onNavigate(item, event);
    }
  };

  // Source: label + badge hidden in the collapsed rail (no dot).
  const label = sidebarCollapsed ? null : (
    <span className="fi-sidebar-item-label">{item.label}</span>
  );
  const badgeNode =
    badge && !sidebarCollapsed ? (
      <span className="fi-sidebar-item-badge-ctn">
        <Badge
          color={badge.color}
          size="sm"
          className="fi-sidebar-item-badge"
          tooltip={item.badgeTooltip}
        >
          {badge.label}
        </Badge>
      </span>
    ) : null;
  const iconNode = icon ? (
    <Icon
      name={icon}
      size="md"
      className={`fi-sidebar-item-icon${active ? ' fi-active' : ''}`}
    />
  ) : sidebarCollapsed ? (
    // Iconless item in the collapsed rail: the label is hidden, so
    // without a glyph the rail row is a bare grouped-border dot.
    // Show the label initial in the icon box instead.
    <span
      className="fi-sidebar-item-icon fi-sidebar-item-initial"
      aria-hidden="true"
    >
      {item.label.trim().charAt(0).toUpperCase()}
    </span>
  ) : null;
  // Grouped-border marker (item.blade.php): shown when the item has no
  // icon inside a labelled group, or for sub-grouped children. Never
  // in the collapsed rail — the icon/initial carries the row there,
  // and a column of dots read as a dotted rail background.
  const showGroupedBorder =
    !sidebarCollapsed && ((!icon && grouped) || subGrouped);
  const groupedBorder = showGroupedBorder ? (
    <span className="fi-sidebar-item-grouped-border" aria-hidden="true">
      {!first && (
        <span className="fi-sidebar-item-grouped-border-part-not-first" />
      )}
      {!last && (
        <span className="fi-sidebar-item-grouped-border-part-not-last" />
      )}
      <span className="fi-sidebar-item-grouped-border-part" />
    </span>
  ) : null;

  const itemClasses = [
    'fi-sidebar-item',
    active ? 'fi-active' : '',
    activeChild && !active
      ? 'fi-sidebar-item-has-active-child-items fi-has-active-child'
      : '',
    item.href ? 'fi-sidebar-item-has-url' : 'fi-no-url',
    item.disabled ? 'fi-disabled' : '',
    sidebarCollapsed ? 'fi-collapsed' : '',
    depth > 0 ? 'fi-child' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const ariaLabel = sidebarCollapsed ? item.label : undefined;
  const tooltip = sidebarCollapsed ? item.label : undefined;

  const mainContent = (
    <>
      {iconNode}
      {groupedBorder}
      {label}
      {badgeNode}
    </>
  );
  const main =
    item.href && !item.onClick ? (
      <a
        href={item.disabled ? undefined : item.href}
        target={item.openUrlInNewTab ? '_blank' : undefined}
        rel={item.openUrlInNewTab ? 'noopener noreferrer' : undefined}
        className="fi-sidebar-item-btn fi-sidebar-item-main"
        aria-current={active ? 'page' : undefined}
        aria-disabled={item.disabled || undefined}
        aria-label={ariaLabel}
        title={tooltip}
        onClick={handleNavigate}
      >
        {mainContent}
      </a>
    ) : (
      <button
        type="button"
        className="fi-sidebar-item-btn fi-sidebar-item-main"
        aria-current={active ? 'page' : undefined}
        aria-label={ariaLabel}
        title={tooltip}
        disabled={item.disabled}
        onClick={handleNavigate}
      >
        {mainContent}
      </button>
    );

  // Source child rule: `childItems && (blank(url) || active ||
  // activeChildItems)`. An onClick parent counts as having a target.
  const showChildren =
    hasChildren &&
    !sidebarCollapsed &&
    (!item.href && !item.onClick ? true : active || activeChild);

  return (
    <li className={`${itemClasses} fi-sidebar-item-ctn`}>
      {main}
      {showChildren && (
        <ul className="fi-sidebar-sub-group-items fi-sidebar-item-children">
          {children.map((child, index) => (
            <SidebarNavigationItem
              key={child.id ?? `${child.label}-${child.href ?? ''}`}
              {...child}
              currentUrl={currentUrl}
              activeHref={activeHref}
              sidebarCollapsed={sidebarCollapsed}
              depth={depth + 1}
              grouped
              subGrouped
              first={index === 0}
              last={index === children.length - 1}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
