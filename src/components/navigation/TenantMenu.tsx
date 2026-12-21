/**
 * TenantMenu — NAV-007 (Tenant Menu / Switcher)
 *
 * Spec: 03-components/navigation/tenant-menu.md
 * Source: packages/panels/resources/views/components/tenant-menu.blade.php,
 * Panel/Concerns/HasTenancy.php,
 * resources/css/components/tenant-menu.css.
 *
 * Current tenant avatar/name dropdown listing the user's tenants (check on
 * current), register-tenant link, profile/billing/custom items
 * (NAV-007 §3/§4/§6). Switching navigates to the tenant-scoped URL (§7) —
 * `onSwitch` receives the tenant; when it is omitted and the tenant has an
 * `href`, the item is a plain link.
 *
 * Demo: app panel has tenant(Team) + RegisterTeam; admin panel is
 * single-tenant and renders no tenant menu (NAV-007 §11).
 *
 * TODO-VERIFY: tenant-menu.css metrics, register/profile copy and glyphs,
 * and avatar URL generation (HasAvatars provider, NAV-007 §5) — initials
 * placeholder renders when no avatarUrl is supplied, no URL invented.
 */

import type { ReactNode } from 'react';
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
  type MenuItemDef,
  type TenantDef,
} from './types';

export interface TenantMenuProps {
  current: TenantDef;
  tenants: TenantDef[];
  onSwitch?: (tenant: TenantDef) => void;
  /** tenantRegistration(Page) link (NAV-007 §6). */
  registerHref?: string;
  onRegister?: () => void;
  registerLabel?: string;
  /** tenantMenuItems([...]) incl. tenant profile / billing (NAV-007 §6). */
  items?: MenuItemDef[];
  /** Billing provider slot (NAV-007 §6, Spark). */
  billing?: ReactNode;
  variant?: 'topbar' | 'sidebar';
  collapsed?: boolean;
  placement?: DropdownPlacement;
  className?: string;
}

function TenantAvatar({ tenant }: { tenant: TenantDef }) {
  return tenant.avatarUrl ? (
    <Avatar src={tenant.avatarUrl} alt={tenant.name} size="md" circular={false} />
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
  registerHref,
  onRegister,
  registerLabel = 'Register tenant',
  items = [],
  billing,
  variant = 'topbar',
  collapsed = false,
  placement,
  className = '',
}: TenantMenuProps) {
  const showName = !collapsed;
  const resolvedPlacement =
    placement ?? (variant === 'sidebar' ? 'top-start' : 'bottom-end');
  const hasRegister = Boolean(registerHref || onRegister);

  const trigger = (
    <button
      type="button"
      className={`fi-tenant-menu-trigger fi-variant-${variant}${collapsed ? ' fi-collapsed' : ''}`}
      aria-label={showName ? undefined : current.name}
      title={collapsed ? current.name : undefined}
    >
      <TenantAvatar tenant={current} />
      {showName && (
        <span className="fi-tenant-menu-name">{current.name}</span>
      )}
      {showName && (
        <Icon name="chevron-up-down" size="sm" className="fi-tenant-menu-chevron" />
      )}
    </button>
  );

  return (
    <div className={`fi-tenant-menu ${className}`.trim()}>
      <Dropdown trigger={trigger} placement={resolvedPlacement}>
        <DropdownList>
          {tenants.map((tenant) => {
            const isCurrent = tenant.id === current.id;
            const common = {
              image: tenant.avatarUrl,
              icon: isCurrent ? 'check' : undefined,
              selected: isCurrent,
            };
            return !onSwitch && tenant.href ? (
              <DropdownListItem
                key={tenant.id}
                {...common}
                href={tenant.href}
                aria-current={isCurrent ? 'true' : undefined}
              >
                {tenant.name}
              </DropdownListItem>
            ) : (
              <DropdownListItem
                key={tenant.id}
                {...common}
                aria-current={isCurrent ? 'true' : undefined}
                onClick={() => {
                  if (!isCurrent) {
                    onSwitch?.(tenant);
                  }
                }}
              >
                {tenant.name}
              </DropdownListItem>
            );
          })}
        </DropdownList>
        {hasRegister &&
          (registerHref ? (
            <DropdownList>
              <DropdownListItem
                href={registerHref}
                icon="o-plus-circle"
                onClick={() => onRegister?.()}
              >
                {registerLabel}
              </DropdownListItem>
            </DropdownList>
          ) : (
            <DropdownList>
              <DropdownListItem icon="o-plus-circle" onClick={onRegister}>
                {registerLabel}
              </DropdownListItem>
            </DropdownList>
          ))}
        <MenuItemList items={items} />
        {billing && <div className="fi-tenant-menu-billing">{billing}</div>}
      </Dropdown>
    </div>
  );
}
