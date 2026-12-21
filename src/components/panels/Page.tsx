/**
 * Panel page layout — shared by PANEL-002..010
 *
 * Structure (§4 of PANEL-003..008): page header (breadcrumbs, heading,
 * header actions) → content (table/form/infolist) → relation managers /
 * footer widgets where applicable. Header/footer widgets and
 * sub-navigation are slots: the widgets/navigation sections own those
 * components (parallel work), so nothing is imported from them here.
 *
 * TODO-VERIFY: page-header exact CSS (heading + subheading + actions +
 * breadcrumbs, header.css) is UNVERIFIED in all 13 panel specs (§5).
 * Layout below uses only the token scale and the verified shell values
 * (content max-width configurable, default null); no header measurement
 * is claimed as source-confirmed.
 * TODO-VERIFY: exact 403 page composition for unauthorized access
 * (§12 acceptance) — an EmptyState surface stands in.
 */

import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { ActionRenderer } from '../actions/Action';
import { useNotifications } from '../notifications/NotificationProvider';
import { Breadcrumbs } from '../primitives/Breadcrumbs';
import { Callout } from '../primitives/Callout';
import { EmptyState } from '../primitives/EmptyState';
import { LoadingSection } from '../primitives/LoadingSection';
import type { PageHeaderProps, PanelPageProps } from './types';

/**
 * Optional notifications access: page templates must render with or
 * without a NotificationProvider ancestor (success toast is §8
 * behavior, but the host may surface it differently). Same pattern as
 * the actions section.
 */
export function useOptionalPanelNotifications() {
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useNotifications();
  } catch {
    return null;
  }
}

/**
 * Unsaved-changes alert (§7 of PANEL-003..008, "if enabled";
 * PANEL-001 UnsavedChangesAlerts concern). Guards browser navigation
 * while dirty. TODO-VERIFY: exact original alert copy/mechanism —
 * the native beforeunload prompt is the browser-owned surface.
 */
export function useUnsavedChangesAlert(dirty: boolean, enabled = true) {
  useEffect(() => {
    if (!dirty || !enabled || typeof window === 'undefined') return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty, enabled]);
}

/** Breadcrumbs + heading/subheading + header actions (§4). */
export function PageHeader<Row = unknown>({
  heading,
  subheading,
  breadcrumbs,
  headerActions,
  record,
  actions,
}: PageHeaderProps<Row>) {
  const hasActions =
    (headerActions && headerActions.length > 0) || Boolean(actions);
  if (!heading && !subheading && !breadcrumbs?.length && !hasActions) {
    return null;
  }
  return (
    <header className="fi-page-header">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <Breadcrumbs items={breadcrumbs} />
      )}
      <div className="fi-page-header-main">
        <div className="fi-page-header-text">
          {heading && <h1 className="fi-page-heading">{heading}</h1>}
          {subheading && <p className="fi-page-subheading">{subheading}</p>}
        </div>
        {hasActions && (
          <div className="fi-page-header-actions">
            {headerActions?.map((def) => (
              <ActionRenderer key={def.name} def={def} record={record} />
            ))}
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}

/** Inline validation-error summary (§7: validation errors inline). */
export function PageFormErrors({ errors }: { errors?: string[] }) {
  if (!errors || errors.length === 0) return null;
  return (
    <Callout color="danger" icon="o-exclamation-circle" heading="There were problems with your submission">
      <ul className="fi-page-error-list">
        {errors.map((error) => (
          <li key={error}>{error}</li>
        ))}
      </ul>
    </Callout>
  );
}

/**
 * Full page template frame: header → header widgets → sub-navigation +
 * content → footer widgets, with unauthorized / loading states.
 */
export function PanelPage<Row = unknown>({
  heading,
  subheading,
  breadcrumbs,
  headerActions,
  record,
  actions,
  maxContentWidth,
  subNavigation,
  subNavigationPosition = 'start',
  headerWidgets,
  footerWidgets,
  authorized = true,
  unauthorizedHeading = '403',
  unauthorizedDescription,
  onUnauthorized,
  isLoading = false,
  loadingLabel,
  className = '',
  children,
}: PanelPageProps<Row>) {
  useEffect(() => {
    if (!authorized) onUnauthorized?.();
    // Fire once per unauthorized mount; host redirect is idempotent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authorized]);

  const style: CSSProperties | undefined =
    maxContentWidth != null
      ? ({ '--fi-page-max-width': maxContentWidth } as CSSProperties)
      : undefined;

  return (
    <div className={`fi-page ${className}`.trim()} style={style}>
      <PageHeader
        heading={heading}
        subheading={subheading}
        breadcrumbs={breadcrumbs}
        headerActions={headerActions}
        record={record}
        actions={actions}
      />
      {!authorized ? (
        <EmptyState
          heading={unauthorizedHeading}
          description={unauthorizedDescription}
          icon="o-lock-closed"
          iconColor="gray"
        />
      ) : isLoading ? (
        <LoadingSection label={loadingLabel} />
      ) : (
        <>
          {headerWidgets && (
            <div className="fi-page-widgets fi-page-header-widgets">
              {headerWidgets}
            </div>
          )}
          {subNavigation && subNavigationPosition === 'top' && (
            <div className="fi-page-sub-nav fi-page-sub-nav-top">
              {subNavigation}
            </div>
          )}
          <div className="fi-page-body">
            {subNavigation && subNavigationPosition === 'start' && (
              <div className="fi-page-sub-nav">{subNavigation}</div>
            )}
            <div className="fi-page-content">{children}</div>
            {subNavigation && subNavigationPosition === 'end' && (
              <div className="fi-page-sub-nav">{subNavigation}</div>
            )}
          </div>
          {footerWidgets && (
            <div className="fi-page-widgets fi-page-footer-widgets">
              {footerWidgets}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** Widget grid slot wrapper (PANEL-002 getColumns(); columns config). */
export function WidgetGrid({
  columns,
  children,
  className = '',
}: {
  /** Column count at wide widths; 1 column on narrow (responsive). */
  columns?: number;
  children?: ReactNode;
  className?: string;
}) {
  const style = columns
    ? ({ '--fi-widget-columns': String(columns) } as CSSProperties)
    : undefined;
  return (
    <div className={`fi-widget-grid ${className}`.trim()} style={style}>
      {children}
    </div>
  );
}
