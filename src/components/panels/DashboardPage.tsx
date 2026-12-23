/**
 * PANEL-002 — Dashboard Page
 *
 * Spec: 03-components/panels/dashboard-page.md
 * §3 default landing page: heading + widget grid (header/footer
 * widgets, columns config). §4 page header → widgets grid (WIDGET-001).
 * §6 custom dashboard subclass (routePath, navigationSort/icon/label);
 * multiple dashboards as custom pages (demo: Welcome sort -2,
 * ShopDashboard path shop, HrDashboard path hr — §11).
 * §7 widgets lazy/polling states (owned by the widgets section).
 * §8 getWidgets/getHeaderWidgets/getFooterWidgets; getColumns.
 * §10 React translation: <DashboardPage widgets columns>.
 *
 * Widgets are a slot / node list — nothing is imported from
 * src/components/widgets (parallel work).
 */

import type { ReactNode } from 'react';
import { PanelPage, WidgetGrid } from './Page';
import type { PageNavigationConfig, PanelPageProps } from './types';

export interface DashboardPageProps<Row = unknown>
  extends Omit<PanelPageProps<Row>, 'children' | 'headerWidgets' | 'footerWidgets'> {
  /** getWidgets() — widget nodes (widgets section owns components). */
  widgets?: ReactNode;
  /** getHeaderWidgets() */
  headerWidgets?: ReactNode;
  /** getFooterWidgets() */
  footerWidgets?: ReactNode;
  /** getColumns() — main widget grid columns (source default 2).
   * Header/footer grids have their own column counts in the source
   * (getHeaderWidgetsColumns()/getFooterWidgetsColumns(), also 2). */
  columns?: number;
  headerWidgetsColumns?: number;
  footerWidgetsColumns?: number;
  /** Custom-dashboard navigation registration (§6): canAccess drives
   * the 403 state; navigationLabel is the heading fallback. */
  navigation?: PageNavigationConfig;
  children?: ReactNode;
}

export function DashboardPage<Row = unknown>({
  heading,
  widgets,
  headerWidgets,
  footerWidgets,
  columns = 2,
  headerWidgetsColumns = 2,
  footerWidgetsColumns = 2,
  navigation,
  authorized,
  children,
  ...page
}: DashboardPageProps<Row>) {
  return (
    <PanelPage<Row>
      heading={heading ?? navigation?.navigationLabel ?? 'Dashboard'}
      authorized={authorized ?? navigation?.canAccess ?? true}
      headerWidgets={
        headerWidgets ? (
          <WidgetGrid columns={headerWidgetsColumns}>
            {headerWidgets}
          </WidgetGrid>
        ) : undefined
      }
      footerWidgets={
        footerWidgets ? (
          <WidgetGrid columns={footerWidgetsColumns}>
            {footerWidgets}
          </WidgetGrid>
        ) : undefined
      }
      {...page}
    >
      {widgets && <WidgetGrid columns={columns}>{widgets}</WidgetGrid>}
      {children}
    </PanelPage>
  );
}
