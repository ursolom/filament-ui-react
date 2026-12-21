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
 * TODO-VERIFY: SimpleLayout exact card width/padding (simple-layout
 * CSS unread in spec) — token-scale values only, see panels.css.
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
  heading?: ReactNode;
  subheading?: ReactNode;
  /** Footer links slot (register/login/password-reset cross-links). */
  footer?: ReactNode;
  className?: string;
  children?: ReactNode;
}

/**
 * SimpleLayout (PANEL-009 §10, PANEL-011 §4): logo, heading, form card,
 * footer links — centered narrow layout used by auth pages.
 */
export function SimpleLayout({
  logo,
  heading,
  subheading,
  footer,
  className = '',
  children,
}: SimpleLayoutProps) {
  const panel = usePanel();
  const brand = logo ?? panel?.brandLogo ?? panel?.brandName;
  return (
    <div className={`fi-simple-layout ${className}`.trim()}>
      <div className="fi-simple-layout-inner">
        <div className="fi-simple-card">
          {brand && <div className="fi-simple-logo">{brand}</div>}
          {(heading || subheading) && (
            <div className="fi-simple-header">
              {heading && <h1 className="fi-simple-heading">{heading}</h1>}
              {subheading && (
                <p className="fi-simple-subheading">{subheading}</p>
              )}
            </div>
          )}
          {children}
        </div>
        {footer && <div className="fi-simple-footer">{footer}</div>}
      </div>
    </div>
  );
}

/** SimplePage template = SimpleLayout with page heading props (§3). */
export function SimplePage(props: SimpleLayoutProps) {
  return <SimpleLayout {...props} />;
}
