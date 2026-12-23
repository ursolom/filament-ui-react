/**
 * MenuItem list rendering — NAV-005 / NAV-007 (Navigation/MenuItem.php)
 *
 * Shared by UserMenu (userMenuItems) and TenantMenu (tenantMenuItems):
 * label, icon, url, color, badge, visibility (NAV-005 §9, NAV-007 §6).
 * Dropdown chrome is the support Dropdown primitive (PRIM-009-001);
 * NAV-005 §5 marks that composition INFERRED.
 */

import { DropdownList } from '../primitives/Dropdown';
import { DropdownListItem } from '../primitives/Dropdown';
import {
  resolveBadge,
  resolveVisibility,
  type MenuItemDef,
} from './types';

export function MenuItemList({
  items,
  bare = false,
}: {
  items: readonly MenuItemDef[];
  /** Render items without the DropdownList wrapper (inside a list). */
  bare?: boolean;
}) {
  const visible = items.filter((item) => resolveVisibility(item.visible));
  if (visible.length === 0) {
    return null;
  }
  const rendered = visible.map((item) => {
        const badge = resolveBadge(item.badge, item.badgeColor);
        const key = item.id ?? `${item.label}-${item.href ?? ''}`;
        const common = {
          color: item.color,
          icon: item.icon,
          badge: badge?.label,
          badgeColor: badge?.color,
          disabled: item.disabled,
        };
        return item.href ? (
          <DropdownListItem
            key={key}
            {...common}
            href={item.href}
            target={item.openUrlInNewTab ? '_blank' : undefined}
            rel={item.openUrlInNewTab ? 'noopener noreferrer' : undefined}
            onClick={() => item.onClick?.()}
          >
            {item.label}
          </DropdownListItem>
        ) : (
          <DropdownListItem
            key={key}
            {...common}
            onClick={() => item.onClick?.()}
          >
            {item.label}
          </DropdownListItem>
        );
  });
  return bare ? <>{rendered}</> : <DropdownList>{rendered}</DropdownList>;
}
