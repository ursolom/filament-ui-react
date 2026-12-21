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
  /** getColumns() — widget grid column count at wide widths. */
  columns?: number;
  /** Custom-dashboard navigation registration (§6). */
  navigation?: PageNavigationConfig;
  children?: ReactNode;
}

export function DashboardPage<Row = unknown>({
  heading = 'Dashboard',
  widgets,
  headerWidgets,
  footerWidgets,
  columns,
  navigation: _navigation,
  children,
  ...page
}: DashboardPageProps<Row>) {
  return (
    <PanelPage<Row>
      heading={heading}
      headerWidgets={
        headerWidgets ? (
          <WidgetGrid columns={columns}>{headerWidgets}</WidgetGrid>
        ) : undefined
      }
      footerWidgets={
        footerWidgets ? (
          <WidgetGrid columns={columns}>{footerWidgets}</WidgetGrid>
        ) : undefined
      }
      {...page}
    >
      {widgets && <WidgetGrid columns={columns}>{widgets}</WidgetGrid>}
      {children}
    </PanelPage>
  );
}
