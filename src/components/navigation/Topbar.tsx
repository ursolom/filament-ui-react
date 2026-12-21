/**
 * Topbar + TopbarItem — NAV-004
 *
 * Spec: 03-components/navigation/topbar-items.md, 02-layout-system/TOPBAR.md
 * Source (pinned 5a081a5): packages/panels/resources/views/livewire/
 * topbar.blade.php, components/topbar/item.blade.php,
 * resources/css/components/topbar.css.
 *
 * Verified anatomy (topbar.blade.php):
 *   nav.fi-topbar[aria-label=Topbar] inside sticky .fi-topbar-ctn
 *   ├─ TOPBAR_START hook
 *   ├─ [navigation] open (bars-3) / close (x-mark) icon-buttons, lg
 *   │    icon; open hidden at lg unless fully-collapsible, close lg:hidden
 *   ├─ .fi-topbar-start (hidden below lg, me-6)
 *   │    ├─ [collapsible-on-desktop] w-9 collapse/expand chevron ctn
 *   │    └─ logo (ms-3)
 *   ├─ [top navigation OR no navigation] tenant menu (hidden below lg),
 *   │    then ul.fi-topbar-nav-groups (hidden below lg)
 *   └─ .fi-topbar-end (ms-auto, gap-x-4): global search, database
 *        notifications, user menu — in that order, nothing else.
 *   TOPBAR_END hook after the end cluster.
 *
 * There are NO breadcrumbs and NO theme switcher in the topbar (theme
 * switcher lives inside the user-menu dropdown, user-menu.blade.php).
 * `breadcrumbs`/`children` props are kept for API compatibility only.
 *
 * Tenant-menu placement: with sidebar navigation (the Demo app panel)
 * the tenant menu is NOT in the topbar — it renders in the sidebar
 * header controls (sidebar.blade.php + tenant-menu.css `.fi-sidebar
 * .fi-tenant-menu { mx-4 mt-3 }`). It only enters the topbar under top
 * navigation / no navigation, before the nav groups. Pass
 * `topNavigation` (or `hasNavigation={false}`) to opt into that.
 *
 * Geometry (topbar.css): --topbar-height 4rem/64px, min-height (not
 * fixed height), px-4, bg white/gray-900, shadow-xs + ring-1
 * gray-950/5 (dark white/10) — no border-bottom. Sticky top-0 z-30
 * overflow-x-clip is on the container (.fi-topbar-ctn); `sticky`
 * here applies it to the nav itself for standalone use.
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
  // Source: li.fi-topbar-item(.fi-active) > .fi-topbar-item-btn.
  const liClasses = [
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
      {/* Group trigger (no URL) gets a chevron-down (item.blade.php). */}
      {!item.href && (
        <Icon
          name="chevron-down"
          size="md"
          className="fi-topbar-group-toggle-icon"
        />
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
    <li className={liClasses}>
      {item.href ? (
        <a
          href={item.disabled ? undefined : item.href}
          target={item.openUrlInNewTab ? '_blank' : undefined}
          rel={item.openUrlInNewTab ? 'noopener noreferrer' : undefined}
          className="fi-topbar-item-btn"
          aria-current={active ? 'page' : undefined}
          aria-disabled={item.disabled || undefined}
          onClick={handleClick}
        >
          {content}
        </a>
      ) : (
        <button
          type="button"
          className="fi-topbar-item-btn"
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
  /** Opens the mobile sidebar overlay (bars-3, shown below lg). */
  onSidebarToggle?: () => void;
  /** Mobile sidebar open state: swaps bars-3 for x-mark (close). */
  mobileSidebarOpen?: boolean;
  /** Closes the mobile sidebar; defaults to onSidebarToggle. */
  onSidebarClose?: () => void;
  /** Desktop collapsed-rail state (sidebarCollapsibleOnDesktop). */
  sidebarCollapsed?: boolean;
  /** Collapse/expand handler; renders the chevron in .fi-topbar-start. */
  onSidebarCollapsedChange?: (collapsed: boolean) => void;
  /** Show desktop collapse chevron (default: handler present). */
  collapsibleOnDesktop?: boolean;
  /** Fully-collapsible desktop: hamburger stays visible at lg. */
  fullyCollapsibleOnDesktop?: boolean;
  /** Panel has navigation (sidebar); false = tenant menu in topbar. */
  hasNavigation?: boolean;
  /** Top navigation: nav groups + tenant menu render in the topbar. */
  topNavigation?: boolean;
  logo?: ReactNode;
  /**
   * @deprecated No breadcrumbs in the source topbar (they belong to the
   * page header). Kept for API compatibility; rendered after the logo.
   */
  breadcrumbs?: ReactNode;
  /** Top-navigation items (only rendered with topNavigation). */
  items?: NavigationItemDef[];
  currentUrl?: string;
  /** Global-search slot (end cluster, first). */
  search?: ReactNode;
  /** Database-notifications trigger slot (end cluster, second). */
  notifications?: ReactNode;
  /**
   * Tenant menu slot. Only rendered with topNavigation or
   * hasNavigation={false} — with sidebar navigation it belongs in the
   * sidebar header controls (see header comment).
   */
  tenantMenu?: ReactNode;
  /** User menu slot (end cluster, last). */
  userMenu?: ReactNode;
  /** TOPBAR_START render-hook slot (before the sidebar toggles). */
  startSlot?: ReactNode;
  /** TOPBAR_END render-hook slot (after the end cluster). */
  endSlot?: ReactNode;
  /** Extra end-cluster items before the user menu (legacy slot). */
  children?: ReactNode;
  /** Sticky top-0 z-30 (default true; shell container also sticks). */
  sticky?: boolean;
  className?: string;
  onNavigate?: (item: NavigationItemDef, event: MouseEvent) => void;
}

export function Topbar({
  onSidebarToggle,
  mobileSidebarOpen = false,
  onSidebarClose,
  sidebarCollapsed = false,
  onSidebarCollapsedChange,
  collapsibleOnDesktop,
  fullyCollapsibleOnDesktop = false,
  hasNavigation = true,
  topNavigation,
  logo,
  breadcrumbs,
  items,
  currentUrl,
  search,
  notifications,
  tenantMenu,
  userMenu,
  startSlot,
  endSlot,
  children,
  sticky = true,
  className = '',
  onNavigate,
}: TopbarProps) {
  const navItems = sortNavigation(
    (items ?? []).filter((item) => resolveVisibility(item.visible)),
  );
  const showCollapseToggle =
    collapsibleOnDesktop ?? Boolean(onSidebarCollapsedChange);
  // Passing `items` implies top navigation (API compat); pass
  // topNavigation={false} explicitly for sidebar navigation.
  const resolvedTopNavigation = topNavigation ?? navItems.length > 0;
  const showTenantInTopbar = resolvedTopNavigation || !hasNavigation;
  const showNavGroups = resolvedTopNavigation && navItems.length > 0;

  return (
    <nav
      aria-label="Topbar"
      className={`fi-topbar${sticky ? ' fi-sticky' : ''} ${className}`.trim()}
    >
      {startSlot}
      {hasNavigation && onSidebarToggle && !mobileSidebarOpen && (
        <button
          type="button"
          className={`fi-topbar-open-sidebar-btn${fullyCollapsibleOnDesktop ? ' fi-fully-collapsible' : ''}`}
          aria-label="Open sidebar"
          aria-controls="fi-main-sidebar"
          aria-expanded={mobileSidebarOpen}
          onClick={onSidebarToggle}
        >
          <Icon name="o-bars-3" size="lg" />
        </button>
      )}
      {hasNavigation && (onSidebarClose || onSidebarToggle) && mobileSidebarOpen && (
        <button
          type="button"
          className="fi-topbar-close-sidebar-btn"
          aria-label="Close sidebar"
          aria-controls="fi-main-sidebar"
          aria-expanded={mobileSidebarOpen}
          onClick={onSidebarClose ?? onSidebarToggle}
        >
          <Icon name="o-x-mark" size="lg" />
        </button>
      )}
      <div className="fi-topbar-start">
        {showCollapseToggle && (
          <div className="fi-topbar-collapse-sidebar-btn-ctn">
            <button
              type="button"
              className={
                sidebarCollapsed
                  ? 'fi-topbar-open-collapse-sidebar-btn'
                  : 'fi-topbar-close-collapse-sidebar-btn'
              }
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-controls="fi-main-sidebar"
              aria-expanded={!sidebarCollapsed}
              onClick={() => onSidebarCollapsedChange?.(!sidebarCollapsed)}
            >
              {/* ChevronLeft to collapse / ChevronRight to expand,
                  flipped in RTL (topbar.blade.php). */}
              <Icon
                name={sidebarCollapsed ? 'o-chevron-right' : 'o-chevron-left'}
                size="lg"
                className="fi-ltr"
              />
              <Icon
                name={sidebarCollapsed ? 'o-chevron-left' : 'o-chevron-right'}
                size="lg"
                className="fi-rtl"
              />
            </button>
          </div>
        )}
        {logo && <div className="fi-topbar-logo">{logo}</div>}
        {breadcrumbs}
      </div>
      {showTenantInTopbar && tenantMenu}
      {showNavGroups && (
        <ul className="fi-topbar-nav-groups">
          {navItems.map((item) => (
            <TopbarItem
              key={item.id ?? `${item.label}-${item.href ?? ''}`}
              {...item}
              currentUrl={currentUrl}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
      <div className="fi-topbar-end">
        {search}
        {notifications}
        {children}
        {userMenu}
      </div>
      {endSlot}
    </nav>
  );
}
