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
 * Redirect-after-create: `onSubmit` receives `{ createAnother,
 * redirectTo }` and `onRedirect(redirectTo)` fires after a
 * successful non-create-another submit for the host router.
 * Source default (CreateRecord::getRedirectUrl): panel
 * resourceCreatePageRedirect if set and permitted, else 'view' if
 * the resource has a view page the user can access, else 'edit',
 * else the list. The host knows page availability, so the default
 * intent here is 'view' and hosts override with 'edit'/'list'/path.
 */

import {
  RecordFormPage,
  type RecordFormPageProps,
} from './RecordFormPage';

export interface CreateRecordPageProps<Row = unknown>
  extends RecordFormPageProps<Row> {
  /** getRedirectUrl() intent: list/edit/view or a custom path. */
  redirectTo?: 'list' | 'edit' | 'view' | (string & {});
  /** Singular model label for the default heading/breadcrumb. */
  modelLabel?: string;
  modelLabelPlural?: string;
  listUrl?: string;
}

export function CreateRecordPage<Row = unknown>({
  heading,
  breadcrumbs,
  modelLabel,
  modelLabelPlural,
  listUrl,
  submitLabel = 'Create',
  createAnother = true,
  redirectTo = 'view',
  ...props
}: CreateRecordPageProps<Row>) {
  return (
    <RecordFormPage<Row>
      heading={heading ?? (modelLabel ? `Create ${modelLabel}` : 'Create')}
      breadcrumbs={
        breadcrumbs ??
        (modelLabelPlural
          ? [
              { label: modelLabelPlural, href: listUrl },
              { label: 'Create' },
            ]
          : undefined)
      }
      submitLabel={submitLabel}
      createAnother={createAnother}
      redirectTo={redirectTo}
      {...props}
    />
  );
}
