/**
 * PANEL-006 — ViewRecord Page
 *
 * Spec: 03-components/panels/view-record-page.md
 * §3 read-only infolist page with edit/delete actions and relation
 * managers. §9 infolist(Schema) via resource; getHeaderActions().
 * §10 React translation: <ViewPage record infolist> (INFO-001).
 * Demo (§11): ViewPost/ViewExpense with header Notification actions —
 * template only, no Demo screens (Phase 6).
 *
 * The infolist is a slot (infolists section owns entries); header
 * actions come from the actions presets via the host.
 */

import type { ReactNode } from 'react';
import { PanelPage } from './Page';
import type { PanelPageProps } from './types';

export interface ViewRecordPageProps<Row = unknown>
  extends Omit<PanelPageProps<Row>, 'children'> {
  record: Row;
  modelLabel?: string;
  modelLabelPlural?: string;
  recordTitle?: string;
  listUrl?: string;
  /** Infolist schema slot (INFO-001); children are an alias. */
  infolist?: ReactNode;
  children?: ReactNode;
  /** Relation managers slot below the infolist (§3). */
  relationManagers?: ReactNode;
}

export function ViewRecordPage<Row = unknown>({
  infolist,
  children,
  relationManagers,
  heading,
  breadcrumbs,
  modelLabel,
  modelLabelPlural,
  recordTitle,
  listUrl,
  ...page
}: ViewRecordPageProps<Row>) {
  const title = recordTitle ?? modelLabel;
  return (
    <PanelPage<Row>
      {...page}
      heading={heading ?? title ?? 'View'}
      breadcrumbs={
        breadcrumbs ??
        (modelLabelPlural
          ? [
              { label: modelLabelPlural, href: listUrl },
              ...(title ? [{ label: title }] : []),
              { label: 'View' },
            ]
          : undefined)
      }
    >
      {infolist ?? children}
      {relationManagers && (
        <div className="fi-record-relation-managers">{relationManagers}</div>
      )}
    </PanelPage>
  );
}
