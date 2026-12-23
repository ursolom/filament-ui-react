/**
 * PANEL-005 — EditRecord Page
 *
 * Spec: 03-components/panels/edit-record-page.md
 * §3 edit form bound to record, save/delete/view header actions,
 * relation managers below, wizard option.
 * §9 getHeaderActions(): [ViewAction, DeleteAction];
 * getRelationManagers(). §10 React translation:
 * <EditPage record form relationManagers>.
 * Demo (§11): edit pages host 12 relation managers — template only,
 * no Demo screens (Phase 6).
 *
 * Header actions are supplied by the host from the actions presets
 * (viewAction/deleteAction) so authorization stays with the caller.
 */

import {
  RecordFormPage,
  type RecordFormPageProps,
} from './RecordFormPage';

export interface EditRecordPageProps<Row = unknown>
  extends RecordFormPageProps<Row> {
  /** Record bound to the form (§3); also handed to header actions. */
  record: Row;
  modelLabel?: string;
  modelLabelPlural?: string;
  recordTitle?: string;
  listUrl?: string;
}

export function EditRecordPage<Row = unknown>({
  heading,
  breadcrumbs,
  modelLabel,
  modelLabelPlural,
  recordTitle,
  listUrl,
  submitLabel = 'Save changes',
  ...props
}: EditRecordPageProps<Row>) {
  const title = recordTitle ?? modelLabel;
  return (
    <RecordFormPage<Row>
      heading={heading ?? (title ? `Edit ${title}` : 'Edit')}
      breadcrumbs={
        breadcrumbs ??
        (modelLabelPlural
          ? [
              { label: modelLabelPlural, href: listUrl },
              ...(title ? [{ label: title }] : []),
              { label: 'Edit' },
            ]
          : undefined)
      }
      submitLabel={submitLabel}
      createAnother={false}
      {...props}
    />
  );
}
