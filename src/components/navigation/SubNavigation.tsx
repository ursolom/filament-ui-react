/**
 * SubNavigation — NAV-009
 *
 * Spec: 03-components/navigation/sub-navigation.md
 * Source: packages/panels/src/Pages/Concerns/HasSubNavigation.php,
 * Pages/Enums/SubNavigationPosition.php,
 * Panel/Concerns/HasSubNavigation.php.
 *
 * Secondary nav within a page/cluster/resource: items rendered in a
 * start/end column or as a top bar (NAV-009 §3/§4). Position enum
 * start|end|top is VERIFIED (§5). Cluster sub-navigation and record
 * sub-navigation (View/Edit/relation pages) are the two usages (§6);
 * active item is by route (§7).
 *
 * Item styling reuses the sidebar item classes per NAV-009 §5, but that is
 * UNVERIFIED — TODO-VERIFY against the sub-navigation Blade at the pinned
 * SHA. The `top` position renders the same items in a horizontal row.
 */

import type { MouseEvent } from 'react';
import { SidebarNavigationItem } from './SidebarNavigationItem';
import {
  resolveVisibility,
  sortNavigation,
  type NavigationItemDef,
  type SubNavigationPosition,
} from './types';

export interface SubNavigationProps {
  /** getSubNavigation(): NavigationItem[] (NAV-009 §8). */
  items: NavigationItemDef[];
  /** Panel/page subNavigationPosition default (NAV-009 §6). */
  position?: SubNavigationPosition;
  currentUrl?: string;
  ariaLabel?: string;
  className?: string;
  onNavigate?: (item: NavigationItemDef, event: MouseEvent) => void;
}

export function SubNavigation({
  items,
  position = 'start',
  currentUrl,
  ariaLabel = 'Sub-navigation',
  className = '',
  onNavigate,
}: SubNavigationProps) {
  const visible = sortNavigation(
    items.filter((item) => resolveVisibility(item.visible)),
  );
  if (visible.length === 0) {
    return null;
  }
  return (
    <nav
      aria-label={ariaLabel}
      className={`fi-sub-navigation fi-position-${position} ${className}`.trim()}
    >
      <ul className="fi-sub-navigation-items">
        {visible.map((item) => (
          <SidebarNavigationItem
            key={item.id ?? `${item.label}-${item.href ?? ''}`}
            {...item}
            currentUrl={currentUrl}
            onNavigate={onNavigate}
          />
        ))}
      </ul>
    </nav>
  );
}
