/**
 * Page-level layout: content container, breadcrumbs, page header,
 * page anatomy, simple (auth) layout, schema grid.
 *
 * Specs: 02-layout-system/CONTENT_CONTAINERS.md (LAYOUT-CONTENT-001),
 * BREADCRUMBS.md (LAYOUT-BREADCRUMBS-001), PAGE_HEADERS.md
 * (LAYOUT-HEADER-001..003), PAGE_LAYOUTS.md (LAYOUT-PAGE-001..004,
 * LAYOUT-SIMPLE-001..004), PANEL_LAYOUT.md §1 (simple shell),
 * GRID_AND_COLUMNS.md, RESPONSIVE_LAYOUTS.md.
 */

import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { Breadcrumbs, type BreadcrumbItem } from '../components/primitives/Breadcrumbs';
import type { ContentWidth, RenderHookSlots } from './types';
import type { Navigate } from './router';

/* ------------------------------------------------------------------ */
/* Content container — CONTENT_CONTAINERS §1/§3/§5                     */
/* ------------------------------------------------------------------ */

export interface ContentContainerProps {
  /** Width scale key; default '7xl' (1280px), simple shell 'lg'. */
  width?: ContentWidth;
  className?: string;
  children?: ReactNode;
}

/**
 * `main#fi-main-content.fi-main.fi-width-{width}` geometry:
 * w-full mx-auto h-full, inline padding 16px -> 24px (md) -> 32px
 * (lg), no block padding (the page owns py-8). Rendered as a div
 * here; AppShell owns the single <main> landmark and applies the
 * same classes via `contentContainerClassName`.
 */
export function contentContainerClassName(width: ContentWidth = '7xl'): string {
  return `fi-layout-main fi-layout-width-${width}`;
}

export function ContentContainer({
  width = '7xl',
  className = '',
  children,
}: ContentContainerProps) {
  return (
    <div className={`${contentContainerClassName(width)} ${className}`.trim()}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Breadcrumbs — BREADCRUMBS.md (LAYOUT-BREADCRUMBS-001)               */
/* ------------------------------------------------------------------ */

export interface LayoutBreadcrumbsProps {
  items: readonly BreadcrumbItem[];
  /** SPA navigation for breadcrumb links. */
  onNavigate?: Navigate;
  className?: string;
}

/**
 * nav > ol > li, separator before every item except the first,
 * aria-current="page" on the last (primitive Breadcrumbs). Inside a
 * page header they are hidden below `sm` (PAGE_HEADERS §2) — that
 * is the header container's responsibility, applied in
 * LayoutPageHeader below.
 */
export function LayoutBreadcrumbs({
  items,
  onNavigate,
  className = '',
}: LayoutBreadcrumbsProps) {
  const wired = items.map((item) => ({
    ...item,
    onClick:
      item.onClick ??
      (item.href && onNavigate
        ? (event: MouseEvent<HTMLAnchorElement>) => {
            event.preventDefault();
            onNavigate(item.href as string);
          }
        : undefined),
  }));
  return <Breadcrumbs items={wired} className={className} />;
}

/* ------------------------------------------------------------------ */
/* Page header — PAGE_HEADERS.md (LAYOUT-HEADER-001..003)              */
/* ------------------------------------------------------------------ */

export interface LayoutPageHeaderProps {
  breadcrumbs?: readonly BreadcrumbItem[];
  heading?: ReactNode;
  subheading?: ReactNode;
  /** Header actions (buttons / action group), end-aligned. */
  actions?: ReactNode;
  onNavigate?: Navigate;
  /** Render-hook slot after the actions container. */
  slots?: Pick<RenderHookSlots, 'pageHeaderEnd'>;
  className?: string;
}

/**
 * header.fi-header: heading block (breadcrumbs mb-2 hidden below
 * sm, h1 text-2xl sm:text-3xl bold tracking-tight, subheading mt-2
 * max-w-2xl text-lg) + actions container (gap-3, self-end, or
 * self-center with a subheading). Renders only when at least one
 * of breadcrumbs/heading/subheading/actions is filled.
 */
export function LayoutPageHeader({
  breadcrumbs,
  heading,
  subheading,
  actions,
  onNavigate,
  slots,
  className = '',
}: LayoutPageHeaderProps) {
  const hasBreadcrumbs = Boolean(breadcrumbs && breadcrumbs.length > 0);
  if (!heading && !subheading && !hasBreadcrumbs && !actions) {
    return null;
  }
  return (
    <header
      className={`fi-layout-header${hasBreadcrumbs ? ' fi-layout-header-has-breadcrumbs' : ''}${subheading ? ' fi-layout-header-has-subheading' : ''} ${className}`.trim()}
    >
      <div className="fi-layout-header-heading-ctn">
        {hasBreadcrumbs && (
          <div className="fi-layout-header-breadcrumbs">
            <LayoutBreadcrumbs
              items={breadcrumbs as readonly BreadcrumbItem[]}
              onNavigate={onNavigate}
            />
          </div>
        )}
        {heading && <h1 className="fi-layout-header-heading">{heading}</h1>}
        {subheading && (
          <p className="fi-layout-header-subheading">{subheading}</p>
        )}
      </div>
      {actions && <div className="fi-layout-header-actions-ctn">{actions}</div>}
      {slots?.pageHeaderEnd}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Page anatomy — PAGE_LAYOUTS.md (LAYOUT-PAGE-001..004)               */
/* ------------------------------------------------------------------ */

export type LayoutSubNavigationPosition = 'start' | 'end' | 'top';

export interface LayoutPageProps extends LayoutPageHeaderProps {
  /** Sub-navigation node (navigation SubNavigation component). */
  subNavigation?: ReactNode;
  subNavigationPosition?: LayoutSubNavigationPosition;
  /** Mobile sub-navigation dropdown (md:hidden, above the header). */
  subNavigationMobile?: ReactNode;
  headerWidgets?: ReactNode;
  footerWidgets?: ReactNode;
  footer?: ReactNode;
  /** fi-height-full variant, only where source uses it. */
  heightFull?: boolean;
  slots?: Pick<RenderHookSlots, 'pageHeaderEnd' | 'pageFooter'>;
  children?: ReactNode;
}

/**
 * div.fi-page > div.fi-page-header-main-ctn (flex flex-col gap-y-8
 * py-8): mobile sub-nav dropdown, header, div.fi-page-main
 * (sub-nav start/end 288px column or top tabs + div.fi-page-content
 * grid auto-cols-fr gap-y-8 with header widgets, slot, footer
 * widgets), footer. Start/end positions switch .fi-page-main to
 * md:flex-row md:items-start (NAVIGATION.md §3).
 */
export function LayoutPage({
  subNavigation,
  subNavigationPosition = 'start',
  subNavigationMobile,
  headerWidgets,
  footerWidgets,
  footer,
  heightFull = false,
  slots,
  className = '',
  children,
  ...header
}: LayoutPageProps) {
  const hasSideSubNav =
    Boolean(subNavigation) && subNavigationPosition !== 'top';
  return (
    <div
      className={`fi-layout-page${heightFull ? ' fi-layout-page-height-full' : ''}${subNavigation ? ` fi-layout-page-has-sub-navigation-${subNavigationPosition}` : ''} ${className}`.trim()}
    >
      <div className="fi-layout-page-header-main-ctn">
        {subNavigationMobile && (
          <div className="fi-layout-page-sub-nav-mobile">
            {subNavigationMobile}
          </div>
        )}
        <LayoutPageHeader {...header} slots={slots} />
        <div
          className={`fi-layout-page-main${hasSideSubNav ? ' fi-layout-page-main-has-side-sub-nav' : ''}`}
        >
          {subNavigation && subNavigationPosition === 'start' && (
            <div className="fi-layout-page-sub-nav">{subNavigation}</div>
          )}
          <div className="fi-layout-page-content-ctn">
            {subNavigation && subNavigationPosition === 'top' && (
              <div className="fi-layout-page-sub-nav-top">{subNavigation}</div>
            )}
            <div className="fi-layout-page-content">
              {headerWidgets}
              {children}
              {footerWidgets}
            </div>
          </div>
          {subNavigation && subNavigationPosition === 'end' && (
            <div className="fi-layout-page-sub-nav">{subNavigation}</div>
          )}
        </div>
        {footer}
        {slots?.pageFooter}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Simple (auth) layout — PANEL_LAYOUT §1, CONTENT_CONTAINERS §2       */
/* ------------------------------------------------------------------ */

export interface SimpleLayoutProps {
  /** Authenticated header cluster (notifications + user menu). */
  header?: ReactNode;
  /** Simple header: logo, heading, subheading (centered). */
  logo?: ReactNode;
  heading?: ReactNode;
  subheading?: ReactNode;
  /** Card max width; default 'lg' (512px). */
  width?: ContentWidth;
  /** Toast stack slot (LAYOUT-SHELL-005 equivalent). */
  notifications?: ReactNode;
  className?: string;
  children?: ReactNode;
}

/**
 * .fi-simple-layout (flex min-h-dvh flex-col items-center) >
 * optional .fi-simple-layout-header (absolute top-end h-16) +
 * .fi-simple-main-ctn > main#fi-main-content.fi-simple-main card
 * (my-16 w-full bg-white px-6 py-12 shadow-xs ring, sm:rounded-xl
 * sm:px-12) > .fi-simple-page > .fi-simple-page-content (grid
 * auto-cols-fr gap-y-6) with the centered simple header + slot.
 * Auth/tenant-registration pages mount here in Phase 6.
 */
export function SimpleLayout({
  header,
  logo,
  heading,
  subheading,
  width = 'lg',
  notifications,
  className = '',
  children,
}: SimpleLayoutProps) {
  return (
    <div className={`fi-layout-simple ${className}`.trim()}>
      {header && <div className="fi-layout-simple-header-bar">{header}</div>}
      <div className="fi-layout-simple-main-ctn">
        <main
          id="fi-main-content"
          tabIndex={-1}
          className={`fi-layout-simple-main fi-layout-width-${width}`}
        >
          <div className="fi-layout-simple-page">
            <div className="fi-layout-simple-page-content">
              {(logo || heading || subheading) && (
                <header className="fi-layout-simple-header">
                  {logo && (
                    <div className="fi-layout-simple-header-logo">{logo}</div>
                  )}
                  {heading && (
                    <h1 className="fi-layout-simple-header-heading">
                      {heading}
                    </h1>
                  )}
                  {subheading && (
                    <p className="fi-layout-simple-header-subheading">
                      {subheading}
                    </p>
                  )}
                </header>
              )}
              {children}
            </div>
          </div>
        </main>
      </div>
      {notifications}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Schema grid — GRID_AND_COLUMNS.md                                   */
/* ------------------------------------------------------------------ */

export type LayoutBreakpoint = 'default' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export type LayoutColumns =
  | number
  | Partial<Record<LayoutBreakpoint, number>>;
export type LayoutColumnSpan =
  | number
  | 'full'
  | 'hidden'
  | Partial<Record<LayoutBreakpoint, number | 'full' | 'hidden'>>;
export type LayoutColumnStart =
  | number
  | Partial<Record<LayoutBreakpoint, number>>;
export type LayoutColumnOrder =
  | number
  | Partial<Record<LayoutBreakpoint, number>>;

function columnsToVars(
  columns: LayoutColumns | undefined,
  prefix: string,
): CSSProperties {
  const vars: Record<string, string> = {};
  if (columns === undefined) {
    return vars as CSSProperties;
  }
  // Integer columns apply at lg only, 1 column below
  // (HasColumns: columns(n) => lg: n) — encoded here so call
  // sites cannot get it wrong (GRID_AND_COLUMNS §4).
  const map: Partial<Record<LayoutBreakpoint, number>> =
    typeof columns === 'number' ? { default: 1, lg: columns } : columns;
  for (const [breakpoint, value] of Object.entries(map)) {
    if (value !== undefined) {
      vars[`${prefix}-${breakpoint}`] = String(value);
    }
  }
  return vars as CSSProperties;
}

export interface LayoutGridProps {
  /** Grid::make() defaults to 2 (=> lg: 2). */
  columns?: LayoutColumns;
  /** Schema gap: default gap-6 (24px), dense gap-3 (12px). */
  gap?: 'default' | 'dense';
  className?: string;
  children?: ReactNode;
}

export function LayoutGrid({
  columns = 2,
  gap = 'default',
  className = '',
  children,
}: LayoutGridProps) {
  return (
    <div
      className={`fi-layout-grid${gap === 'dense' ? ' fi-layout-grid-dense' : ''} ${className}`.trim()}
      style={columnsToVars(columns, '--layout-cols')}
    >
      {children}
    </div>
  );
}

export interface LayoutGridItemProps {
  /** Scalar span applies at lg (default: 1), matching CanSpanColumns. */
  columnSpan?: LayoutColumnSpan;
  /** Scalar start applies at lg, matching CanSpanColumns. */
  columnStart?: LayoutColumnStart;
  /** Scalar order applies at lg, matching CanOrderColumns. */
  columnOrder?: LayoutColumnOrder;
  className?: string;
  children?: ReactNode;
}

export function LayoutGridItem({
  columnSpan,
  columnStart,
  columnOrder,
  className = '',
  children,
}: LayoutGridItemProps) {
  const vars: Record<string, string> = {};
  const classes: string[] = ['fi-layout-grid-item'];
  if (columnSpan !== undefined) {
    const map: Partial<Record<LayoutBreakpoint, number | 'full' | 'hidden'>> =
      typeof columnSpan === 'number' || typeof columnSpan === 'string'
        ? { default: 1, lg: columnSpan }
        : columnSpan;
    const hasHidden = Object.values(map).includes('hidden');
    for (const [breakpoint, value] of Object.entries(map)) {
      if (value === undefined) continue;
      if (value === 'hidden') {
        classes.push(`fi-layout-grid-item-hidden-${breakpoint}`);
      } else {
        vars[`--layout-col-span-${breakpoint}`] =
          value === 'full' ? '1 / -1' : `span ${value} / span ${value}`;
        if (hasHidden && breakpoint !== 'default') {
          classes.push(`fi-layout-grid-item-visible-${breakpoint}`);
        }
      }
    }
  }
  const startMap: Partial<Record<LayoutBreakpoint, number>> | undefined =
    columnStart === undefined
      ? undefined
      : typeof columnStart === 'number'
        ? { lg: columnStart }
        : columnStart;
  for (const [breakpoint, value] of Object.entries(startMap ?? {})) {
    if (value !== undefined && value !== 0) {
      vars[`--layout-col-start-${breakpoint}`] = String(value);
      classes.push(`fi-layout-grid-item-start-${breakpoint}`);
    }
  }
  const orderMap: Partial<Record<LayoutBreakpoint, number>> | undefined =
    columnOrder === undefined
      ? undefined
      : typeof columnOrder === 'number'
        ? { lg: columnOrder }
        : columnOrder;
  for (const [breakpoint, value] of Object.entries(orderMap ?? {})) {
    if (value !== undefined) {
      vars[`--layout-col-order-${breakpoint}`] = String(value);
      classes.push(`fi-layout-grid-item-order-${breakpoint}`);
    }
  }
  return (
    <div
      className={[...classes, className].filter(Boolean).join(' ')}
      style={vars as CSSProperties}
    >
      {children}
    </div>
  );
}
