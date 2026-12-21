/**
 * PANEL-004 — CreateRecord Page
 *
 * Spec: 03-components/panels/create-record-page.md
 * §3 create form page; optional wizard steps (HasWizard),
 * create-another, redirect to list/edit/view.
 * §9 getRedirectUrl(); getCreatedNotificationTitle(); wizard via
 * getSteps(). §10 React translation: <CreatePage form onSubmit> with
 * wizard option.
 *
 * Redirect-after-create is the host router's job: `onSubmit` receives
 * `{ createAnother }` and `redirectTo` records the intended target
 * ('list' | 'edit' | 'view' | custom path) for the host to honor.
 * TODO-VERIFY: default redirect target when unspecified in original.
 */

import {
  RecordFormPage,
  type RecordFormPageProps,
} from './RecordFormPage';

export interface CreateRecordPageProps<Row = unknown>
  extends RecordFormPageProps<Row> {
  /** getRedirectUrl() intent: list/edit/view or a custom path. */
  redirectTo?: 'list' | 'edit' | 'view' | (string & {});
}

export function CreateRecordPage<Row = unknown>({
  heading = 'Create',
  submitLabel = 'Create',
  createAnother = true,
  redirectTo: _redirectTo,
  ...props
}: CreateRecordPageProps<Row>) {
  return (
    <RecordFormPage<Row>
      heading={heading}
      submitLabel={submitLabel}
      createAnother={createAnother}
      {...props}
    />
  );
}
