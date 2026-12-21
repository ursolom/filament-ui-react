/**
 * PANEL-008 — ManageRelatedRecords Page
 *
 * Spec: 03-components/panels/manage-related-records-page.md
 * §3 full-page relation table for a parent record relationship
 * (alternative to relation manager tab).
 * §9 protected static string $relationship.
 * §10 React translation: <ManageRelatedPage parent relationship table>.
 * Demo (§11): usage unverified via grep — TODO-VERIFY demo usage;
 * template only, no Demo screens (Phase 6).
 *
 * Composes the same modal-CRUD table as ManageRecords (PANEL-007),
 * scoped by the host to the parent record's relationship; associate /
 * detach style actions are supplied via table actions by the host
 * (actions presets) since they depend on the relationship kind.
 */

import type { ReactNode } from 'react';
import { DataTable } from '../tables/DataTable';
import type { DataTableProps } from '../tables/types';
import { PanelPage } from './Page';
import type { PanelPageProps } from './types';

export interface ManageRelatedRecordsPageProps<
  Parent = unknown,
  Row = Record<string, unknown>,
> extends Omit<PanelPageProps<Row>, 'children' | 'record'> {
  /** Parent record owning the relationship. */
  parent: Parent;
  /** Relationship name ($relationship). */
  relationship: string;
  table: DataTableProps<Row>;
  children?: ReactNode;
}

export function ManageRelatedRecordsPage<
  Parent = unknown,
  Row = Record<string, unknown>,
>({
  parent: _parent,
  relationship: _relationship,
  table,
  children,
  ...page
}: ManageRelatedRecordsPageProps<Parent, Row>) {
  return (
    <PanelPage<Row> {...page}>
      <DataTable<Row> {...table} />
      {children}
    </PanelPage>
  );
}
