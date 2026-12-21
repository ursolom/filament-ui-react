/**
 * SidebarNavigationGroup — NAV-003
 *
 * Spec: 03-components/navigation/sidebar-navigation-group.md
 * Source: packages/panels/src/Navigation/NavigationGroup.php,
 * resources/views/components/sidebar/group.blade.php.
 *
 * Labelled, optionally collapsible section with optional group icon/badge
 * (NAV-003 §3/§6); collapsed hides items and rotates the chevron (§7).
 * Collapsed state is remembered per group — NAV-003 §7 says persistence is
 * to verify, so the localStorage key below is TODO-VERIFY.
 *
 * TODO-VERIFY: group label size/weight/colour UNVERIFIED in NAV-003 §5
 * (sidebar.css); navigation.css reuses token values pending source check.
 */

import { useState, type MouseEvent } from 'react';
import { Badge, Icon } from '../primitives';
import { SidebarNavigationItem } from './SidebarNavigationItem';
import {
  resolveBadge,
  resolveVisibility,
  sortNavigation,
  type NavigationGroupDef,
  type NavigationItemDef,
} from './types';

/** TODO-VERIFY storage key (NAV-003 §7: persisted per group — verify key). */
// v2: earlier builds persisted collapsed groups that then read as
// "collapsed by default" (with ~92px header spacing). Versioning the
// key resets everyone to the official expanded-by-default once.
const GROUP_COLLAPSED_STORAGE_PREFIX = 'filament:nav-group-collapsed:v2:';

function readStoredCollapsed(id: string): boolean | undefined {
  try {
    const raw = window.localStorage.getItem(
      `${GROUP_COLLAPSED_STORAGE_PREFIX}${id}`,
    );
    return raw === null ? undefined : raw === '1';
  } catch {
    return undefined;
  }
}

function storeCollapsed(id: string, collapsed: boolean): void {
  try {
    window.localStorage.setItem(
      `${GROUP_COLLAPSED_STORAGE_PREFIX}${id}`,
      collapsed ? '1' : '0',
    );
  } catch {
    // Storage unavailable — collapse still applies for this session.
  }
}

export interface SidebarNavigationGroupProps extends NavigationGroupDef {
  currentUrl?: string;
  /** Longest-match active href from Sidebar (single active item). */
  activeHref?: string;
  sidebarCollapsed?: boolean;
  /** Controlled collapsed state; omit for internal + persisted state. */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Persist collapsed state per group (default true when labelled). */
  persistCollapsed?: boolean;
  onNavigate?: (item: NavigationItemDef, event: MouseEvent) => void;
}

export function SidebarNavigationGroup(props: SidebarNavigationGroupProps) {
  const {
    currentUrl,
    activeHref,
    sidebarCollapsed = false,
    collapsed: controlledCollapsed,
    onCollapsedChange,
    persistCollapsed = true,
    onNavigate,
    ...group
  } = props;

  const groupId = group.id ?? group.label ?? 'default';
  // NAV-003 §8: collapsible only if a label is present when unspecified.
  const collapsible = group.collapsible ?? Boolean(group.label);
  const badge = resolveBadge(group.badge, group.badgeColor);
  const items = sortNavigation(
    group.items.filter((item) => resolveVisibility(item.visible)),
  );

  const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState<boolean>(
    () =>
      (persistCollapsed && group.label
        ? readStoredCollapsed(groupId)
        : undefined) ??
      group.defaultCollapsed ??
      false,
  );
  const collapsed = controlledCollapsed ?? uncontrolledCollapsed;

  if (!resolveVisibility(group.visible) || items.length === 0) {
    return null;
  }

  const toggle = () => {
    const next = !collapsed;
    if (controlledCollapsed === undefined) {
      setUncontrolledCollapsed(next);
    }
    if (persistCollapsed && group.label) {
      storeCollapsed(groupId, next);
    }
    onCollapsedChange?.(next);
  };

  const showHeader = Boolean(group.label) && !sidebarCollapsed;

  return (
    <div className="fi-sidebar-group">
      {showHeader &&
        (collapsible ? (
          <button
            type="button"
            className="fi-sidebar-group-btn"
            aria-expanded={!collapsed}
            onClick={toggle}
          >
            {group.icon && (
              <Icon name={group.icon} size="md" className="fi-sidebar-group-icon" />
            )}
            <span className="fi-sidebar-group-label">{group.label}</span>
            {badge && (
              <Badge color={badge.color} size="sm">
                {badge.label}
              </Badge>
            )}
            <Icon
              name="chevron-down"
              size="sm"
              className={`fi-sidebar-group-chevron${collapsed ? '' : ' fi-expanded'}`}
            />
          </button>
        ) : (
          <div className="fi-sidebar-group-header">
            {group.icon && (
              <Icon name={group.icon} size="md" className="fi-sidebar-group-icon" />
            )}
            <span className="fi-sidebar-group-label">{group.label}</span>
            {badge && (
              <Badge color={badge.color} size="sm">
                {badge.label}
              </Badge>
            )}
          </div>
        ))}
      {sidebarCollapsed && group.label && (
        <div className="fi-sidebar-group-divider" aria-hidden="true" />
      )}
      {(!collapsed || sidebarCollapsed) && (
        <ul className="fi-sidebar-group-items">
          {items.map((item) => (
            <SidebarNavigationItem
              key={item.id ?? `${item.label}-${item.href ?? ''}`}
              {...item}
              currentUrl={currentUrl}
              activeHref={activeHref}
              sidebarCollapsed={sidebarCollapsed}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
