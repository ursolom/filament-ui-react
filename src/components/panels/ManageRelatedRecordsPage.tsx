/**
 * PANEL-008 — ManageRelatedRecords Page
 *
 * Spec: 03-components/panels/manage-related-records-page.md
 * §3 full-page relation table for a parent record relationship
 * (alternative to relation manager tab).
 * §9 protected static string $relationship.
 * §10 React translation: <ManageRelatedPage parent relationship table>.
 * The parent record is handed to header actions as `record`, the
 * relationship names the page (heading fallback) and the table, and
 * both are stamped as data attributes for host scoping/tests.
 * Associate/detach actions are supplied via table actions by the
 * host since they depend on the relationship kind.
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

function relationshipTitle(relationship: string): string {
  return relationship
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/^./, (char) => char.toUpperCase());
}

export function ManageRelatedRecordsPage<
  Parent = unknown,
  Row = Record<string, unknown>,
>({
  parent,
  relationship,
  table,
  heading,
  children,
  ...page
}: ManageRelatedRecordsPageProps<Parent, Row>) {
  return (
    <PanelPage<Row>
      heading={heading ?? relationshipTitle(relationship)}
      record={parent as unknown as Row}
      {...page}
    >
      <div data-relationship={relationship}>
        <DataTable<Row>
          heading={relationshipTitle(relationship)}
          {...table}
        />
      </div>
      {children}
    </PanelPage>
  );
}
