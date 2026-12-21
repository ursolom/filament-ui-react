/**
 * Topbar + TopbarItem — NAV-004
 *
 * Spec: 03-components/navigation/topbar-items.md
 * Source: packages/panels/resources/views/livewire/topbar.blade.php,
 * resources/views/components/topbar/item.blade.php,
 * Panel/Concerns/HasTopbar.php.
 *
 * Header: start (toggle/logo/breadcrumbs) — end (search, notifications,
 * tenant menu, user menu) (NAV-004 §4). topbar(false) disables it entirely:
 * the Demo admin must NOT render this component; its controls relocate to
 * the sidebar (NAV-004 §3/§11, NAV-001 §11). The app panel keeps it.
 *
 * Height: --topbar-height token (4rem / 64px). NAV-004 §5 marks topbar
 * height/sticky/bg UNVERIFIED in the spec ("production ~64px per
 * inventory"); the token file cites topbar.css#L2 — TODO-VERIFY against
 * topbar.css at the pinned SHA. `items` renders top navigation
 * (HasTopNavigation, NAV-001 §6).
 */

import type { MouseEvent, ReactNode } from 'react';
import { Badge, Icon } from '../primitives';
import {
  isNavigationItemActive,
  resolveBadge,
  resolveVisibility,
  sortNavigation,
  type NavigationItemDef,
} from './types';

export interface TopbarItemProps extends NavigationItemDef {
  currentUrl?: string;
  onNavigate?: (item: NavigationItemDef, event: MouseEvent) => void;
}

export function TopbarItem(props: TopbarItemProps) {
  const { currentUrl, onNavigate, ...item } = props;
  if (!resolveVisibility(item.visible)) {
    return null;
  }
  const active = isNavigationItemActive(item, currentUrl);
  const badge = resolveBadge(item.badge, item.badgeColor);
  const icon = active && item.activeIcon ? item.activeIcon : item.icon;
  const classes = [
    'fi-topbar-item',
    active ? 'fi-active' : '',
    item.disabled ? 'fi-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {icon && <Icon name={icon} size="md" className="fi-topbar-item-icon" />}
      <span className="fi-topbar-item-label">{item.label}</span>
      {badge && (
        <Badge color={badge.color} size="sm">
          {badge.label}
        </Badge>
      )}
    </>
  );

  const handleClick = (event: MouseEvent) => {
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

  return (
    <li className="fi-topbar-item-ctn">
      {item.href ? (
        <a
          href={item.disabled ? undefined : item.href}
          target={item.openUrlInNewTab ? '_blank' : undefined}
          rel={item.openUrlInNewTab ? 'noopener noreferrer' : undefined}
          className={classes}
          aria-current={active ? 'page' : undefined}
          aria-disabled={item.disabled || undefined}
          onClick={handleClick}
        >
          {content}
        </a>
      ) : (
        <button
          type="button"
          className={classes}
          aria-current={active ? 'page' : undefined}
          disabled={item.disabled}
          onClick={handleClick}
        >
          {content}
        </button>
      )}
    </li>
  );
}

export interface TopbarProps {
  /** Mobile hamburger opens the sidebar overlay (NAV-004 §7). */
  onSidebarToggle?: () => void;
  logo?: ReactNode;
  /** Breadcrumbs slot (NAV-008 PanelBreadcrumbs). */
  breadcrumbs?: ReactNode;
  /** Top-navigation items (NAV-001 §6 HasTopNavigation). */
  items?: NavigationItemDef[];
  currentUrl?: string;
  /** Global-search slot (NAV-006). */
  search?: ReactNode;
  /** Database-notifications trigger slot (NOTIF-007 bell). */
  notifications?: ReactNode;
  /** Tenant menu slot (NAV-007). */
  tenantMenu?: ReactNode;
  /** User menu slot (NAV-005). */
  userMenu?: ReactNode;
  /** Extra end-aligned custom items / render hooks (NAV-004 §3). */
  children?: ReactNode;
  /** Sticky behaviour (NAV-004 §6; default true — TODO-VERIFY topbar.css). */
  sticky?: boolean;
  className?: string;
  onNavigate?: (item: NavigationItemDef, event: MouseEvent) => void;
}

export function Topbar({
  onSidebarToggle,
  logo,
  breadcrumbs,
  items,
  currentUrl,
  search,
  notifications,
  tenantMenu,
  userMenu,
  children,
  sticky = true,
  className = '',
  onNavigate,
}: TopbarProps) {
  const navItems = sortNavigation(
    (items ?? []).filter((item) => resolveVisibility(item.visible)),
  );

  return (
    <header
      className={`fi-topbar${sticky ? ' fi-sticky' : ''} ${className}`.trim()}
    >
      <div className="fi-topbar-start">
        {onSidebarToggle && (
          <button
            type="button"
            className="fi-topbar-toggle-btn"
            aria-label="Open sidebar"
            onClick={onSidebarToggle}
          >
            {/* TODO-VERIFY hamburger glyph alias (PanelsIconAlias registry) */}
            <Icon name="o-bars-3" size="lg" />
          </button>
        )}
        {logo && <div className="fi-topbar-logo">{logo}</div>}
        {breadcrumbs}
        {navItems.length > 0 && (
          <nav aria-label="Topbar">
            <ul className="fi-topbar-items">
              {navItems.map((item) => (
                <TopbarItem
                  key={item.id ?? `${item.label}-${item.href ?? ''}`}
                  {...item}
                  currentUrl={currentUrl}
                  onNavigate={onNavigate}
                />
              ))}
            </ul>
          </nav>
        )}
      </div>
      <div className="fi-topbar-end">
        {search}
        {notifications}
        {tenantMenu}
        {children}
        {userMenu}
      </div>
    </header>
  );
}
