/**
 * PANEL-010 — Cluster
 *
 * Spec: 03-components/panels/cluster.md
 * §3 groups related resources/pages under one navigation item with
 * sub-navigation inside; cluster landing redirects to first item.
 * §4 sidebar item → cluster pages with sub-nav (NAV-009).
 * §6 navigationIcon/Group/Sort on cluster; resources BelongsToCluster.
 * §7 active cluster when child route active.
 * §8 discoverClusters; cluster routes prefixed.
 * §10 React translation: route group + <SubNavigation> wrapper.
 * Demo (§11): admin discoverClusters(...) — cluster classes unverified
 * in the demo; no Demo screens here (Phase 6).
 *
 * Sub-navigation is a slot (navigation section owns NAV-009); when no
 * slot is supplied, Cluster renders its items in the source form for
 * the position: tabs for 'top', a w-72 sidebar column for
 * 'start'/'end' (page sub-navigation blades). Cluster landing
 * redirects to the first sub-navigation item (Cluster::mount).
 */

import { useEffect, type ReactNode } from 'react';
import { Tabs, TabsItem } from '../primitives/Tabs';
import type { IconName } from '../primitives/Icon';
import { PanelPage } from './Page';
import type { PanelPageProps } from './types';

export interface ClusterItem {
  id: string;
  label: ReactNode;
  /** Prefixed cluster route for this item (§8). */
  href?: string;
  icon?: IconName;
  badge?: ReactNode;
  /** canAccess() — inaccessible items are hidden. */
  canAccess?: boolean;
}

export interface ClusterConfig {
  id: string;
  label?: string;
  navigationIcon?: IconName;
  navigationGroup?: string;
  navigationSort?: number;
  /** Route prefix for cluster pages (§8). */
  path?: string;
  items: ClusterItem[];
}

export interface ClusterProps<Row = unknown> extends Omit<PanelPageProps<Row>, 'subNavigation'> {
  cluster: ClusterConfig;
  /** Active item id (§7: active when child route active). */
  activeItemId?: string;
  onItemSelect?: (item: ClusterItem) => void;
  /**
   * Landing behavior (§3): when no item is active, the host redirects
   * to the first accessible item; this callback receives it.
   */
  onLandingRedirect?: (firstItem: ClusterItem) => void;
  /** NAV-009 sub-navigation slot; overrides the fallback rendering. */
  subNavigation?: ReactNode;
  /** Sub-navigation position (default 'start', panel default). */
  subNavigationPosition?: 'start' | 'end' | 'top';
}

/** First accessible cluster item (landing redirect target, §3). */
export function firstClusterItem(
  cluster: ClusterConfig,
): ClusterItem | undefined {
  return cluster.items.find((item) => item.canAccess !== false);
}

/** §7: cluster is active when any child route is active. */
export function isClusterActive(
  cluster: ClusterConfig,
  pathname: string,
): boolean {
  const matches = (prefix: string) => {
    const clean = prefix.replace(/\/$/, '') || '/';
    return (
      pathname === clean ||
      (clean === '/' ? pathname.startsWith('/') : pathname.startsWith(`${clean}/`))
    );
  };
  if (cluster.path && matches(cluster.path)) return true;
  return cluster.items.some((item) => item.href && matches(item.href));
}

export function Cluster<Row = unknown>({
  cluster,
  activeItemId,
  onItemSelect,
  onLandingRedirect,
  subNavigation,
  subNavigationPosition = 'start',
  heading,
  children,
  ...page
}: ClusterProps<Row>) {
  const items = cluster.items.filter((item) => item.canAccess !== false);
  const first = items[0];

  useEffect(() => {
    if (!activeItemId && first) onLandingRedirect?.(first);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeItemId, first?.id]);

  const fallbackNav =
    subNavigationPosition === 'top' ? (
      <Tabs
        label={cluster.label ?? 'Cluster'}
        className="fi-page-sub-navigation-tabs"
      >
        {items.map((item) => (
          <TabsItem
            key={item.id}
            active={item.id === activeItemId}
            icon={item.icon}
            badge={item.badge}
            aria-current={item.id === activeItemId ? 'page' : undefined}
            {...(item.href && !onItemSelect
              ? { href: item.href }
              : { onClick: () => onItemSelect?.(item) })}
          >
            {item.label}
          </TabsItem>
        ))}
      </Tabs>
    ) : (
      <div className="fi-page-sub-navigation-sidebar-ctn">
        <ul className="fi-page-sub-navigation-sidebar">
          <li className="fi-sidebar-group">
            <ul className="fi-sidebar-group-items">
              {items.map((item) => (
                <li
                  key={item.id}
                  className={`fi-sidebar-item${item.id === activeItemId ? ' fi-active' : ''}${item.href ? ' fi-sidebar-item-has-url' : ''}`}
                >
                  {item.href && !onItemSelect ? (
                    <a
                      href={item.href}
                      className="fi-sidebar-item-btn"
                      aria-current={
                        item.id === activeItemId ? 'page' : undefined
                      }
                    >
                      <span className="fi-sidebar-item-label">
                        {item.label}
                      </span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="fi-sidebar-item-btn"
                      aria-current={
                        item.id === activeItemId ? 'page' : undefined
                      }
                      onClick={() => onItemSelect?.(item)}
                    >
                      <span className="fi-sidebar-item-label">
                        {item.label}
                      </span>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </li>
        </ul>
      </div>
    );

  return (
    <PanelPage<Row>
      heading={heading ?? cluster.label}
      subNavigation={subNavigation ?? fallbackNav}
      subNavigationPosition={subNavigationPosition}
      {...page}
    >
      {children}
    </PanelPage>
  );
}
