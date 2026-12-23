/**
 * PANEL-009 — Custom Page (+ SimplePage)
 *
 * Spec: 03-components/panels/custom-page.md
 * §3 arbitrary panel page (dashboard-like, settings, reports) with
 * navigation registration, header actions, widgets, sub-navigation;
 * SimplePage = centered narrow layout for auth.
 * §4 page layout: header + view content (+ widgets).
 * §5 SimplePage centered card layout for login/register (simple-layout)
 * — INFERRED. §6 navigationIcon/Label/Group/Sort, routePath/routeName,
 * getHeaderActions, getWidgets, getSubNavigation.
 * §7 canAccess false → hidden + 403. §8 discovered or registered via
 * panel pages(). §10 <CustomPage> route component inside shell;
 * SimplePage → <SimpleLayout>.
 * Demo (§11): dashboards + Auth/Login custom page + RegisterTeam —
 * no Demo screens are built here (Phase 6); this is the template only.
 *
 * SimpleLayout geometry verified (layout.css + simple blade):
 * flex min-h-dvh flex-col items-center; header absolute end-0 top-0
 * h-16; main-ctn flex grow center; main my-16 w-full px-6 py-12
 * sm:rounded-xl sm:px-12, max width Width::Large (32rem) unless
 * simplePageMaxContentWidth overrides.
 */

import type { ReactNode } from 'react';
import { PanelPage } from './Page';
import type { PageNavigationConfig, PanelPageProps } from './types';
import { usePanel } from './Panel';

export interface CustomPageProps<Row = unknown> extends PanelPageProps<Row> {
  /** Navigation registration (§6); canAccess drives the 403 state. */
  navigation?: PageNavigationConfig;
  /** getWidgets() slot, rendered above content in a grid-less stack. */
  widgets?: ReactNode;
}

export function CustomPage<Row = unknown>({
  navigation,
  widgets,
  authorized,
  children,
  ...page
}: CustomPageProps<Row>) {
  return (
    <PanelPage<Row>
      authorized={authorized ?? navigation?.canAccess ?? true}
      {...page}
    >
      {widgets}
      {children}
    </PanelPage>
  );
}

export interface SimpleLayoutProps {
  /** Logo slot; falls back to the panel brand logo/name. */
  logo?: ReactNode;
  /**
   * Authenticated simple-layout header slot (PANEL_LAYOUT.md §1:
   * database notifications + simple user menu above the card).
   */
  header?: ReactNode;
  heading?: ReactNode;
  subheading?: ReactNode;
  /** Footer links slot (register/login/password-reset cross-links). */
  footer?: ReactNode;
  /** simplePageMaxContentWidth override (CSS length; default 32rem). */
  maxContentWidth?: string;
  className?: string;
  children?: ReactNode;
}

/**
 * SimpleLayout (PANEL-009 §10, PANEL-011 §4): logo, heading, form card,
 * footer links — centered narrow layout used by auth pages.
 */
export function SimpleLayout({
  logo,
  header,
  heading,
  subheading,
  footer,
  maxContentWidth,
  className = '',
  children,
}: SimpleLayoutProps) {
  const panel = usePanel();
  const brand = logo ?? panel?.brandLogo ?? panel?.brandName;
  const width =
    maxContentWidth ?? panel?.simplePageMaxContentWidth ?? undefined;
  return (
    <div
      className={`fi-simple-layout ${className}`.trim()}
      data-theme={panel?.themeVariant ?? 'production'}
    >
      {header && <div className="fi-simple-layout-header">{header}</div>}
      <div className="fi-simple-main-ctn">
        <main
          id="fi-main-content"
          tabIndex={-1}
          className="fi-simple-main fi-simple-layout-inner fi-simple-card"
          style={width ? { maxWidth: width } : undefined}
        >
          {(brand || heading || subheading) && (
            <div className="fi-simple-header">
              {brand && <div className="fi-simple-logo">{brand}</div>}
              {heading && (
                <h1 className="fi-simple-header-heading fi-simple-heading">
                  {heading}
                </h1>
              )}
              {subheading && (
                <p className="fi-simple-header-subheading fi-simple-subheading">
                  {subheading}
                </p>
              )}
            </div>
          )}
          {children}
          {footer && <div className="fi-simple-footer">{footer}</div>}
        </main>
      </div>
    </div>
  );
}

/** SimplePage template = SimpleLayout with page heading props (§3). */
export function SimplePage(props: SimpleLayoutProps) {
  return <SimpleLayout {...props} />;
}
