/**
 * PANEL-007 — ManageRecords Page
 *
 * Spec: 03-components/panels/manage-records-page.md
 * §3 single-page CRUD: table + create/edit/delete in modals (no
 * separate create/edit routes). §9 table actions CreateAction /
 * EditAction modal. §10 React translation: <ManagePage> table +
 * modal form. Demo (§11): ManageAuthors, ManageCategories,
 * ManagePostComments — template only, no Demo screens (Phase 6).
 *
 * Modal CRUD is composed from the actions presets (create/edit/delete)
 * with the host's modal form renderer; extra table actions supplied in
 * `table` are appended after the defaults.
 */

import { useState, type ReactNode } from 'react';
import { ActionRenderer } from '../actions/Action';
import {
  createAction,
  deleteAction,
  editAction,
} from '../actions/presets';
import type {
  ActionDef,
  ActionGroupDef,
  ActionFormContext,
  ActionRunContext,
} from '../actions/types';
import { DataTable } from '../tables/DataTable';
import type { DataTableProps } from '../tables/types';
import { PanelPage } from './Page';
import type { PanelPageProps } from './types';

export interface ManageRecordsPageProps<Row = Record<string, unknown>>
  extends Omit<PanelPageProps<Row>, 'children'> {
  table: DataTableProps<Row>;
  /** Singular model label for modal headings ("Create Author"). */
  modelLabel?: string;
  modelLabelPlural?: string;
  /** List URL used as the default breadcrumb target. */
  listUrl?: string;
  /** Modal form renderer shared by create/edit (resource schema). */
  form?: (ctx: ActionFormContext<Row>) => ReactNode;
  fillForm?: ActionDef<Row>['fillForm'];
  validate?: ActionDef<Row>['validate'];
  onCreate?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
  onEdit?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
  onDelete?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
  /** Disable individual default modal actions. */
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  children?: ReactNode;
}

export function ManageRecordsPage<Row = Record<string, unknown>>({
  table,
  modelLabel,
  modelLabelPlural,
  listUrl,
  form,
  fillForm,
  validate,
  onCreate,
  onEdit,
  onDelete,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  children,
  ...page
}: ManageRecordsPageProps<Row>) {
  // Filament ManageRecords puts CreateAction in the PAGE header
  // (getHeaderActions, after any host header actions like Export),
  // not in the table toolbar.
  const pageHeaderActions: ActionDef<Row>[] = [
    ...(page.headerActions ?? []),
    ...(canCreate
      ? [
          createAction<Row>({
            modelLabel,
            modelLabelPlural,
            form,
            fillForm,
            validate,
            onRun: onCreate,
          }),
        ]
      : []),
  ];
  const [editingRecord, setEditingRecord] = useState<Row | null>(null);
  const defaultRecordActions: ActionDef<Row>[] = [
    ...(canEdit
      ? [
          editAction<Row>({
            modelLabel,
            form,
            fillForm,
            validate,
            onRun: onEdit,
          }),
        ]
      : []),
    ...(canDelete
      ? [deleteAction<Row>({ modelLabel, onRun: onDelete })]
      : []),
  ];
  // When the host groups record actions (official manage resources:
  // Authors/Categories/Departments use one ActionGroup), the modal
  // Edit/Delete defaults belong INSIDE that group — rendering them
  // inline next to it produced icon+text coloured row actions instead
  // of the single gray ellipsis trigger.
  const supplied = table.recordActions ?? [];
  const groupIndex = supplied.findIndex(
    (entry): entry is ActionGroupDef<Row> =>
      'actions' in entry && Array.isArray(entry.actions),
  );
  const recordActions: (ActionDef<Row> | ActionGroupDef<Row>)[] =
    groupIndex >= 0
      ? supplied.map((entry, index) =>
          index === groupIndex
            ? {
                ...(entry as ActionGroupDef<Row>),
                actions: [
                  ...(entry as ActionGroupDef<Row>).actions,
                  ...defaultRecordActions,
                ],
              }
            : entry,
        )
      : [...defaultRecordActions, ...supplied];

  return (
    <PanelPage<Row>
      {...page}
      heading={page.heading ?? modelLabelPlural}
      breadcrumbs={
        page.breadcrumbs ??
        (modelLabelPlural
          ? [{ label: modelLabelPlural, href: listUrl }]
          : undefined)
      }
      headerActions={pageHeaderActions}
    >
      <DataTable<Row>
        {...table}
        recordActions={recordActions}
        // Manage records have no view/edit route: clicking a row
        // opens the edit modal, like the row Edit action. An
        // explicit table.recordUrl / onRecordClick always wins.
        onRecordClick={
          table.onRecordClick ??
          (canEdit && !table.recordUrl
            ? (record) => setEditingRecord(record)
            : undefined)
        }
      />
      {canEdit && editingRecord ? (
        <ActionRenderer<Row>
          def={editAction<Row>({
            modelLabel,
            form,
            fillForm,
            validate,
            onRun: onEdit,
          })}
          record={editingRecord}
          hideTrigger
          modalOpen
          onModalOpenChange={(open) => {
            if (!open) setEditingRecord(null);
          }}
        />
      ) : null}
      {children}
    </PanelPage>
  );
}
