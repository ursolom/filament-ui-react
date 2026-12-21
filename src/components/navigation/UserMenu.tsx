/**
 * UserMenu — NAV-005
 *
 * Spec: 03-components/navigation/user-menu.md
 * Source (pinned 5a081a5): packages/panels/resources/views/components/
 * user-menu.blade.php, Panel/Concerns/HasUserMenu.php,
 * resources/css/components/user-menu.css.
 *
 * Trigger: topbar = avatar only (size-8 circular, shrink-0, no
 * padding/hover fill); sidebar = w-full row gap-x-3 rounded-lg p-2
 * text-sm font-medium with avatar + name (name only — no email) +
 * ChevronUp size-5 ms-auto gray-400 → gray-500 on hover/focus. The
 * sidebar trigger has no hover background in user-menu.css. Collapsed
 * rail: avatar only.
 *
 * Dropdown placement: topbar bottom-end, sidebar top-end.
 * Anatomy: profile item first (sort -1, UserCircle icon; label = the
 * profile page label or, without a profile page, the user name — and
 * with no profile URL/action it renders as a dropdown header, not a
 * link), then custom items with sort < 0, the theme switcher (its own
 * list; this is where dark-mode switching lives — never the topbar),
 * custom items with sort >= 0, and logout last (sort PHP_INT_MAX,
 * ArrowLeftEndOnRectangle, "Log out", POST in the original).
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
import {
  navigationInitials,
  sortNavigation,
  type MenuItemDef,
  type NavigationUserDef,
} from './types';

export interface UserMenuProps {
  user: NavigationUserDef;
  /** Custom items — userMenuItems([...]); sort < 0 before theme. */
  items?: MenuItemDef[];
  /** Profile page link, only when ->profile() enabled. */
  profileHref?: string;
  onProfile?: () => void;
  /** Profile page label; defaults to the user name (HasUserMenu). */
  profileLabel?: string;
  /** Logout handler (POST in the original). */
  onLogout?: () => void;
  logoutLabel?: string;
  /** Theme-switcher slot, between the two item groups. */
  themeSwitcher?: ReactNode;
  /** 'sidebar' shows the name beside the avatar. */
  variant?: 'topbar' | 'sidebar';
  /** Avatar-only trigger for a collapsed sidebar. */
  collapsed?: boolean;
  placement?: DropdownPlacement;
  className?: string;
}

export function UserMenu({
  user,
  items = [],
  profileHref,
  onProfile,
  profileLabel,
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
    placement ?? (variant === 'sidebar' ? 'top-end' : 'bottom-end');
  const hasProfileLink = Boolean(profileHref || onProfile);
  const resolvedProfileLabel = profileLabel ?? user.name;

  const sortedItems = sortNavigation(items);
  const itemsBefore = sortedItems.filter((item) => (item.sort ?? 0) < 0);
  const itemsAfter = sortedItems.filter((item) => (item.sort ?? 0) >= 0);

  const trigger = (
    <button
      type="button"
      className={`fi-user-menu-trigger fi-variant-${variant}${collapsed ? ' fi-collapsed' : ''}`}
      aria-label={showIdentity ? user.name : 'Open user menu'}
      title={collapsed ? user.name : undefined}
    >
      {user.avatarUrl ? (
        <Avatar
          src={user.avatarUrl}
          alt={user.name}
          size="md"
          className="fi-user-avatar"
        />
      ) : (
        <span className="fi-nav-avatar-fallback" aria-hidden="true">
          {navigationInitials(user.name)}
        </span>
      )}
      {showIdentity && (
        <span className="fi-user-menu-trigger-text">{user.name}</span>
      )}
      {showIdentity && (
        <Icon name="chevron-up" size="md" className="fi-user-menu-chevron" />
      )}
    </button>
  );

  return (
    <div className={`fi-user-menu ${className}`.trim()}>
      <Dropdown trigger={trigger} placement={resolvedPlacement}>
        {/* No profile page: the profile item is a header (name +
            UserCircle), exactly as user-menu.blade.php. */}
        {!hasProfileLink && (
          <DropdownHeader icon="user-circle">
            {resolvedProfileLabel}
          </DropdownHeader>
        )}
        {(hasProfileLink || itemsBefore.length > 0) && (
          <DropdownList>
            {hasProfileLink &&
              (profileHref ? (
                <DropdownListItem
                  href={profileHref}
                  icon="user-circle"
                  onClick={() => onProfile?.()}
                >
                  {resolvedProfileLabel}
                </DropdownListItem>
              ) : (
                <DropdownListItem icon="user-circle" onClick={onProfile}>
                  {resolvedProfileLabel}
                </DropdownListItem>
              ))}
            {itemsBefore.length > 0 && <MenuItemList items={itemsBefore} bare />}
          </DropdownList>
        )}
        {themeSwitcher && (
          <DropdownList>
            <div className="fi-user-menu-theme-switcher">{themeSwitcher}</div>
          </DropdownList>
        )}
        {(itemsAfter.length > 0 || onLogout) && (
          <DropdownList>
            {itemsAfter.length > 0 && <MenuItemList items={itemsAfter} bare />}
            {onLogout && (
              <DropdownListItem
                icon="arrow-left-end-on-rectangle"
                onClick={onLogout}
              >
                {logoutLabel}
              </DropdownListItem>
            )}
          </DropdownList>
        )}
      </Dropdown>
    </div>
  );
}
