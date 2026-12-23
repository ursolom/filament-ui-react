/**
 * PanelBreadcrumbs (BreadcrumbsUsage) — NAV-008
 *
 * Spec: 03-components/navigation/breadcrumbs-usage.md
 * Source: packages/panels/src/Panel/Concerns/HasBreadcrumbs.php,
 * Resources/Resource/Concerns/HasBreadcrumbs.php.
 *
 * Usage contract only — the visual spec lives in the Breadcrumbs primitive
 * (PRIM-004-001) and is not duplicated here (NAV-008 §3). Panels
 * auto-generate the trail Panel → Resource index → Record → Page in the
 * page header/topbar (§4); cluster breadcrumbs include the cluster label
 * (§6); the record title attribute labels the record crumb (§8); the
 * current page crumb is a non-link (§7, handled by the primitive).
 *
 * Variants: panel breadcrumbs(false) disables (`enabled={false}`), per-page
 * getBreadcrumbs() override (`items`) (NAV-008 §6).
 *
 * Trail construction verified at the pinned SHA: resource pages
 * render [resource breadcrumb (links to the resource index),
 * current page breadcrumb (non-link)] (Resources/Pages/Page.php
 * getBreadcrumbs()/getResourceBreadcrumbs()); parent-resource crumbs
 * prepend record-title crumbs. There is no panel-home crumb by
 * default — panel/cluster crumbs below are opt-in inputs for hosts
 * whose getBreadcrumbs() override adds them.
 */

import type { MouseEvent } from 'react';
import { Breadcrumbs, type BreadcrumbItem } from '../primitives/Breadcrumbs';

export interface BreadcrumbTrailInput {
  panelLabel?: string;
  panelHref?: string;
  clusterLabel?: string;
  clusterHref?: string;
  resourceLabel?: string;
  resourceHref?: string;
  /** Record title attribute value (NAV-008 §8). */
  recordTitle?: string;
  recordHref?: string;
  pageLabel?: string;
}

/** Build the auto-generated trail (NAV-008 §4/§8). */
export function buildBreadcrumbTrail(
  input: BreadcrumbTrailInput,
): BreadcrumbItem[] {
  const trail: BreadcrumbItem[] = [];
  if (input.panelLabel) {
    trail.push({ label: input.panelLabel, href: input.panelHref });
  }
  if (input.clusterLabel) {
    trail.push({ label: input.clusterLabel, href: input.clusterHref });
  }
  if (input.resourceLabel) {
    trail.push({ label: input.resourceLabel, href: input.resourceHref });
  }
  if (input.recordTitle) {
    trail.push({ label: input.recordTitle, href: input.recordHref });
  }
  if (input.pageLabel) {
    trail.push({ label: input.pageLabel });
  }
  return trail;
}

export interface PanelBreadcrumbsProps extends BreadcrumbTrailInput {
  /** Panel breadcrumbs(false) (NAV-008 §6). */
  enabled?: boolean;
  /** Per-page getBreadcrumbs() override (NAV-008 §6); wins over the trail. */
  items?: readonly BreadcrumbItem[];
  ariaLabel?: string;
  className?: string;
  /** SPA navigation hook applied to every crumb link. */
  onNavigate?: (item: BreadcrumbItem, event: MouseEvent<HTMLAnchorElement>) => void;
}

export function PanelBreadcrumbs({
  enabled = true,
  items,
  ariaLabel,
  className,
  onNavigate,
  ...trailInput
}: PanelBreadcrumbsProps) {
  if (!enabled) {
    return null;
  }
  const trail = (items ?? buildBreadcrumbTrail(trailInput)).map((item) =>
    onNavigate && item.href
      ? {
          ...item,
          onClick: (event: MouseEvent<HTMLAnchorElement>) => {
            event.preventDefault();
            item.onClick?.(event);
            onNavigate(item, event);
          },
        }
      : item,
  );
  if (trail.length === 0) {
    return null;
  }
  return <Breadcrumbs items={trail} ariaLabel={ariaLabel} className={className} />;
}

/** Alias matching the spec file name (breadcrumbs-usage.md, NAV-008). */
export const BreadcrumbsUsage = PanelBreadcrumbs;
