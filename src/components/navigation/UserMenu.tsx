/**
 * UserMenu — NAV-005
 *
 * Spec: 03-components/navigation/user-menu.md
 * Source: packages/panels/resources/views/components/user-menu.blade.php,
 * Panel/Concerns/HasUserMenu.php, Navigation/MenuItem.php.
 *
 * Avatar/name dropdown: profile link, custom items, theme-switcher slot,
 * logout (NAV-005 §3). Trigger is avatar-only in the topbar and
 * avatar + name/email in the sidebar variant (§4) — the sidebar variant is
 * what the Demo admin uses, since it has no topbar (NAV-004 §8).
 * Profile item only when ->profile() is enabled (§6); logout is a POST in
 * the original, `onLogout` here (§8).
 *
 * Avatar provider is ui-avatars by default (NAV-005 §5 VERIFIED) but the
 * spec does not give its URL format, so no external URL is invented:
 * without `avatarUrl` an initials placeholder renders instead.
 * TODO-VERIFY avatar URL generation + exact menu copy ("Profile"/"Log out"
 * translation keys) and glyphs against user-menu.blade.php.
 */

import type { ReactNode } from 'react';
import {
  Avatar,
  Dropdown,
  DropdownHeader,
  DropdownList,
  DropdownListItem,
  Icon,
  type DropdownPlacement,
} from '../primitives';
import { MenuItemList } from './MenuItems';
import { navigationInitials, type MenuItemDef, type NavigationUserDef } from './types';

export interface UserMenuProps {
  user: NavigationUserDef;
  /** Custom items — userMenuItems([...]) (NAV-005 §6). */
  items?: MenuItemDef[];
  /** Profile page link, only when ->profile() enabled (NAV-005 §6). */
  profileHref?: string;
  onProfile?: () => void;
  profileLabel?: string;
  /** Logout handler (POST in the original, NAV-005 §8). */
  onLogout?: () => void;
  logoutLabel?: string;
  /** Theme-switcher slot (NAV-005 §3/§8: separate component). */
  themeSwitcher?: ReactNode;
  /** 'sidebar' shows name/email beside the avatar (NAV-005 §4). */
  variant?: 'topbar' | 'sidebar';
  /** Icon-only trigger for a collapsed sidebar. */
  collapsed?: boolean;
  placement?: DropdownPlacement;
  className?: string;
}

export function UserMenu({
  user,
  items = [],
  profileHref,
  onProfile,
  profileLabel = 'Profile',
  onLogout,
  logoutLabel = 'Log out',
  themeSwitcher,
  variant = 'topbar',
  collapsed = false,
  placement,
  className = '',
}: UserMenuProps) {
  const showIdentity = variant === 'sidebar' && !collapsed;
  const resolvedPlacement =
    placement ?? (variant === 'sidebar' ? 'top-start' : 'bottom-end');

  const trigger = (
    <button
      type="button"
      className={`fi-user-menu-trigger fi-variant-${variant}${collapsed ? ' fi-collapsed' : ''}`}
      aria-label={showIdentity ? undefined : user.name}
      title={collapsed ? user.name : undefined}
    >
      {user.avatarUrl ? (
        <Avatar src={user.avatarUrl} alt={user.name} size="md" />
      ) : (
        <span className="fi-nav-avatar-fallback" aria-hidden="true">
          {navigationInitials(user.name)}
        </span>
      )}
      {showIdentity && (
        <span className="fi-user-menu-identity">
          <span className="fi-user-menu-name">{user.name}</span>
          {user.email && (
            <span className="fi-user-menu-email">{user.email}</span>
          )}
        </span>
      )}
      {showIdentity && (
        <Icon name="chevron-up-down" size="sm" className="fi-user-menu-chevron" />
      )}
    </button>
  );

  const hasProfile = Boolean(profileHref || onProfile);

  return (
    <div className={`fi-user-menu ${className}`.trim()}>
      <Dropdown trigger={trigger} placement={resolvedPlacement}>
        <DropdownHeader>
          <span className="fi-user-menu-header">
            <span className="fi-user-menu-name">{user.name}</span>
            {user.email && (
              <span className="fi-user-menu-email">{user.email}</span>
            )}
          </span>
        </DropdownHeader>
        {(hasProfile || items.length > 0) && (
          <>
            {hasProfile &&
              (profileHref ? (
                <DropdownList>
                  <DropdownListItem
                    href={profileHref}
                    icon="o-user-circle"
                    onClick={() => onProfile?.()}
                  >
                    {profileLabel}
                  </DropdownListItem>
                </DropdownList>
              ) : (
                <DropdownList>
                  <DropdownListItem icon="o-user-circle" onClick={onProfile}>
                    {profileLabel}
                  </DropdownListItem>
                </DropdownList>
              ))}
            <MenuItemList items={items} />
          </>
        )}
        {themeSwitcher && (
          <div className="fi-user-menu-theme-switcher">{themeSwitcher}</div>
        )}
        {onLogout && (
          <DropdownList>
            <DropdownListItem
              icon="o-arrow-right-start-on-rectangle"
              onClick={onLogout}
            >
              {logoutLabel}
            </DropdownListItem>
          </DropdownList>
        )}
      </Dropdown>
    </div>
  );
}
