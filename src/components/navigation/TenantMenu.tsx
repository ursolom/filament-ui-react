/**
 * TenantMenu — NAV-007 (Tenant Menu / Switcher)
 *
 * Spec: 03-components/navigation/tenant-menu.md, 02-layout-system/SIDEBAR.md
 * Source (pinned 5a081a5): packages/panels/resources/views/components/
 * tenant-menu.blade.php, Panel/Concerns/HasTenancy.php,
 * resources/css/components/tenant-menu.css.
 *
 * Placement (verified): with sidebar navigation (Demo app panel) this
 * renders in the sidebar header controls (`.fi-sidebar .fi-tenant-menu
 * { mx-4 mt-3 }`, divider after via .fi-sidebar-header-controls). It
 * enters the topbar only under top navigation / no navigation
 * (topbar.blade.php), where `.fi-topbar .fi-tenant-menu` is
 * `hidden lg:block`. The trigger/dropdown are identical either way.
 *
 * Trigger (tenant-menu.css): flex w-full items-center justify-center
 * gap-x-3 rounded-lg p-2 text-sm font-medium, hover/focus-visible
 * bg-gray-100 dark:bg-white/5; tenant avatar (size-8, rounded-md, not
 * circular), trigger text grid (optional current-tenant label text-xs
 * gray-500, name gray-950/white), ChevronDown size-5 ms-auto
 * gray-400 → gray-500 on hover/focus. Collapsed rail: avatar only
 * (name/chevron hidden, tooltip = tenant name in the original).
 *
 * Dropdown (placement bottom-start, panel max-w-14rem):
 *   1. items with sort < 0 — tenant profile (sort -2, Cog6Tooth,
 *      label = profile page label or tenant name) and billing
 *      (sort -1, CreditCard, "Billing"), only when configured
 *   2. switcher list — every switchable tenant, avatar image
 *      (size-5, rounded-sm) + name. NOTE: the source renders NO check
 *      icon and NO selected state on the current tenant (the spec's
 *      "check on current" is not in tenant-menu.blade.php); the
 *      current tenant is only exposed via aria-current here.
 *      Searchable (search input filtering the list) when >= 10
 *      tenants unless overridden (isTenantMenuSearchable).
 *   3. custom tenantMenuItems (sort >= 0)
 *   4. register item LAST (sort PHP_INT_MAX, Plus icon, label = the
 *      registration page label — "New team" in the Demo app panel)
 */

import { useId, useState, type ReactNode } from 'react';
import {
  Avatar,
  Dropdown,
  DropdownList,
  DropdownListItem,
  Icon,
  type DropdownPlacement,
} from '../primitives';
import { MenuItemList } from './MenuItems';
import {
  navigationInitials,
  sortNavigation,
  type MenuItemDef,
  type TenantDef,
} from './types';

export interface TenantMenuProps {
  current: TenantDef;
  tenants: TenantDef[];
  onSwitch?: (tenant: TenantDef) => void;
  /** HasCurrentTenantLabel text above the tenant name (text-xs). */
  currentTenantLabel?: string;
  /** Tenant profile item (sort -2, before the switcher). */
  profileHref?: string;
  onProfile?: () => void;
  /** Defaults to the current tenant name (HasTenancy). */
  profileLabel?: string;
  /** Tenant billing item (sort -1, before the switcher). */
  billingHref?: string;
  onBilling?: () => void;
  billingLabel?: string;
  /** tenantRegistration(Page) link — rendered last (NAV-007 §6). */
  registerHref?: string;
  onRegister?: () => void;
  /** Registration page label; Demo app panel: "New team". */
  registerLabel?: string;
  /** tenantMenuItems([...]); sort < 0 renders before the switcher. */
  items?: MenuItemDef[];
  /** Legacy billing slot, rendered with the pre-switcher group. */
  billing?: ReactNode;
  /** Searchable switcher; default: tenants.length >= 10 (source). */
  searchable?: boolean;
  variant?: 'topbar' | 'sidebar';
  collapsed?: boolean;
  placement?: DropdownPlacement;
  className?: string;
}

function TenantAvatar({ tenant }: { tenant: TenantDef }) {
  return tenant.avatarUrl ? (
    <Avatar
      src={tenant.avatarUrl}
      alt={tenant.name}
      size="md"
      circular={false}
      className="fi-tenant-avatar"
    />
  ) : (
    <span
      className="fi-nav-avatar-fallback fi-tenant-avatar-fallback"
      aria-hidden="true"
    >
      {navigationInitials(tenant.name)}
    </span>
  );
}

export function TenantMenu({
  current,
  tenants,
  onSwitch,
  currentTenantLabel,
  profileHref,
  onProfile,
  profileLabel,
  billingHref,
  onBilling,
  billingLabel = 'Billing',
  registerHref,
  onRegister,
  registerLabel = 'Register tenant',
  items = [],
  billing,
  searchable,
  variant = 'topbar',
  collapsed = false,
  placement = 'bottom-start',
  className = '',
}: TenantMenuProps) {
  const [search, setSearch] = useState('');
  const searchId = useId();
  const isSearchable = searchable ?? tenants.length >= 10;
  const visibleTenants = isSearchable
    ? tenants.filter((tenant) =>
        tenant.name.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : tenants;

  const sortedItems = sortNavigation(items);
  const itemsBefore = sortedItems.filter((item) => (item.sort ?? 0) < 0);
  const itemsAfter = sortedItems.filter((item) => (item.sort ?? 0) >= 0);
  const hasProfile = Boolean(profileHref || onProfile);
  const hasBilling = Boolean(billingHref || onBilling);
  const hasRegister = Boolean(registerHref || onRegister);
  const hasBeforeGroup =
    hasProfile || hasBilling || itemsBefore.length > 0 || Boolean(billing);

  const trigger = (
    <button
      type="button"
      className={`fi-tenant-menu-trigger fi-variant-${variant}${collapsed ? ' fi-collapsed' : ''}`}
      aria-label={collapsed ? current.name : undefined}
      title={collapsed ? current.name : undefined}
    >
      <TenantAvatar tenant={current} />
      {!collapsed && (
        <span className="fi-tenant-menu-trigger-text">
          {currentTenantLabel && (
            <span className="fi-tenant-menu-trigger-current-tenant-label">
              {currentTenantLabel}
            </span>
          )}
          <span className="fi-tenant-menu-trigger-tenant-name">
            {current.name}
          </span>
        </span>
      )}
      {!collapsed && (
        <Icon name="chevron-down" size="md" className="fi-tenant-menu-chevron" />
      )}
    </button>
  );

  return (
    <div className={`fi-tenant-menu ${className}`.trim()}>
      <Dropdown trigger={trigger} placement={placement} menu={!isSearchable}>
        {hasBeforeGroup && (
          <DropdownList>
            {hasProfile &&
              (profileHref ? (
                <DropdownListItem
                  href={profileHref}
                  icon="cog-6-tooth"
                  onClick={() => onProfile?.()}
                >
                  {profileLabel ?? current.name}
                </DropdownListItem>
              ) : (
                <DropdownListItem icon="cog-6-tooth" onClick={onProfile}>
                  {profileLabel ?? current.name}
                </DropdownListItem>
              ))}
            {hasBilling &&
              (billingHref ? (
                <DropdownListItem
                  href={billingHref}
                  icon="credit-card"
                  onClick={() => onBilling?.()}
                >
                  {billingLabel}
                </DropdownListItem>
              ) : (
                <DropdownListItem icon="credit-card" onClick={onBilling}>
                  {billingLabel}
                </DropdownListItem>
              ))}
            {itemsBefore.length > 0 && <MenuItemList items={itemsBefore} bare />}
            {billing}
          </DropdownList>
        )}
        {tenants.length > 0 && (
          <DropdownList>
            {isSearchable && (
              <div className="fi-tenant-menu-search">
                <label className="fi-sr-only" htmlFor={searchId}>
                  Search tenants
                </label>
                <input
                  id={searchId}
                  type="search"
                  className="fi-tenant-menu-search-input"
                  placeholder="Search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
            )}
            {visibleTenants.map((tenant) => {
              const isCurrent = tenant.id === current.id;
              return !onSwitch && tenant.href ? (
                <DropdownListItem
                  key={tenant.id}
                  className="fi-tenant-menu-item"
                  image={tenant.avatarUrl}
                  href={tenant.href}
                  aria-current={isCurrent ? 'true' : undefined}
                >
                  {tenant.name}
                </DropdownListItem>
              ) : (
                <DropdownListItem
                  key={tenant.id}
                  className="fi-tenant-menu-item"
                  image={tenant.avatarUrl}
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => onSwitch?.(tenant)}
                >
                  {tenant.name}
                </DropdownListItem>
              );
            })}
          </DropdownList>
        )}
        {(itemsAfter.length > 0 || hasRegister) && (
          <DropdownList>
            {itemsAfter.length > 0 && <MenuItemList items={itemsAfter} bare />}
            {hasRegister &&
              (registerHref ? (
                <DropdownListItem
                  href={registerHref}
                  icon="plus"
                  onClick={() => onRegister?.()}
                >
                  {registerLabel}
                </DropdownListItem>
              ) : (
                <DropdownListItem icon="plus" onClick={onRegister}>
                  {registerLabel}
                </DropdownListItem>
              ))}
          </DropdownList>
        )}
      </Dropdown>
    </div>
  );
}
