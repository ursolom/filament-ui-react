/**
 * SidebarNavigationItem — NAV-002
 *
 * Spec: 03-components/navigation/sidebar-navigation-item.md
 * Source: packages/panels/src/Navigation/NavigationItem.php,
 * resources/views/components/sidebar/item.blade.php,
 * resources/css/components/sidebar.css.
 *
 * Row: icon, label (truncate), badge pill, chevron if children; child list
 * indented when expanded (NAV-002 §4). icon/activeIcon swap, badge(text,
 * color), childItems, openUrlInNewTab (NAV-002 §6). Active child
 * auto-expands the parent (NAV-002 §8). Collapsed sidebar: icon-only +
 * tooltip (NAV-002 §7 — native `title`; TODO-VERIFY tooltip component).
 *
 * TODO-VERIFY: item padding/radius/active bg are UNVERIFIED in NAV-002 §5
 * (sidebar.css not fully read). Values in navigation.css reuse token spacing
 * (--control-padding-*, --radius-control, --role-active-nav-*) and must be
 * checked against sidebar.css @apply rules at the pinned SHA.
 */

import { useEffect, useState, type MouseEvent } from 'react';
import { Badge, Icon } from '../primitives';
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
  /** Nesting depth; children render indented (NAV-002 §4). */
  depth?: number;
  /** SPA navigation hook; return value ignored, default prevented when set. */
  onNavigate?: (item: NavigationItemDef, event: MouseEvent) => void;
}

export function SidebarNavigationItem(props: SidebarNavigationItemProps) {
  const {
    currentUrl,
    activeHref,
    sidebarCollapsed = false,
    depth = 0,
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
  const icon = active && item.activeIcon ? item.activeIcon : item.icon;

  // NAV-002 §8: an active child auto-expands its parent.
  const [expanded, setExpanded] = useState(activeChild);
  useEffect(() => {
    if (activeChild) {
      setExpanded(true);
    }
  }, [activeChild]);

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

  const label = sidebarCollapsed ? null : (
    <span className="fi-sidebar-item-label">{item.label}</span>
  );
  const badgeNode =
    badge && !sidebarCollapsed ? (
      <Badge color={badge.color} size="sm" className="fi-sidebar-item-badge">
        {badge.label}
      </Badge>
    ) : badge && sidebarCollapsed ? (
      // TODO-VERIFY collapsed-badge treatment in sidebar.css; dot placeholder.
      <span className="fi-sidebar-item-badge-dot" aria-hidden="true" />
    ) : null;
  const iconNode = icon ? (
    <Icon
      name={icon}
      size="md"
      className={`fi-sidebar-item-icon${active ? ' fi-active' : ''}`}
    />
  ) : depth > 0 && !sidebarCollapsed ? (
    // Grouped child marker (token --role-grouped-nav-dot); TODO-VERIFY.
    <span className="fi-sidebar-item-dot" aria-hidden="true" />
  ) : null;

  const rowClasses = [
    'fi-sidebar-item',
    active ? 'fi-active' : '',
    activeChild && !active ? 'fi-has-active-child' : '',
    item.disabled ? 'fi-disabled' : '',
    sidebarCollapsed ? 'fi-collapsed' : '',
    depth > 0 ? 'fi-child' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const ariaLabel = sidebarCollapsed
    ? badge
      ? `${item.label} (${badge.label})`
      : item.label
    : undefined;
  const tooltip = sidebarCollapsed ? item.label : undefined;

  const chevron =
    hasChildren && !sidebarCollapsed ? (
      <button
        type="button"
        className="fi-sidebar-item-chevron-btn"
        aria-expanded={expanded}
        aria-label={`${expanded ? 'Collapse' : 'Expand'} ${item.label}`}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setExpanded((value) => !value);
        }}
      >
        <Icon
          name="chevron-down"
          size="sm"
          className={`fi-sidebar-item-chevron${expanded ? ' fi-expanded' : ''}`}
        />
      </button>
    ) : null;

  // Main control + sibling chevron button (never nested interactive elements).
  // A parent without its own URL toggles its children instead of navigating.
  const mainContent = (
    <>
      {iconNode}
      {label}
      {badgeNode}
    </>
  );
  const main =
    hasChildren && !item.href && !item.onClick ? (
      <button
        type="button"
        className="fi-sidebar-item-main"
        aria-expanded={expanded}
        aria-label={ariaLabel}
        title={tooltip}
        disabled={item.disabled}
        onClick={() => setExpanded((value) => !value)}
      >
        {mainContent}
      </button>
    ) : item.href ? (
      <a
        href={item.disabled ? undefined : item.href}
        target={item.openUrlInNewTab ? '_blank' : undefined}
        rel={item.openUrlInNewTab ? 'noopener noreferrer' : undefined}
        className="fi-sidebar-item-main"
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
        className="fi-sidebar-item-main"
        aria-current={active ? 'page' : undefined}
        aria-label={ariaLabel}
        title={tooltip}
        disabled={item.disabled}
        onClick={handleNavigate}
      >
        {mainContent}
      </button>
    );

  const row = (
    <div className={rowClasses}>
      {main}
      {chevron}
    </div>
  );

  return (
    <li className="fi-sidebar-item-ctn">
      {row}
      {hasChildren && expanded && !sidebarCollapsed && (
        <ul className="fi-sidebar-item-children">
          {children.map((child) => (
            <SidebarNavigationItem
              key={child.id ?? `${child.label}-${child.href ?? ''}`}
              {...child}
              currentUrl={currentUrl}
              activeHref={activeHref}
              sidebarCollapsed={sidebarCollapsed}
              depth={depth + 1}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
