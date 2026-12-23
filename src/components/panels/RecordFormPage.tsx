/**
 * Shared record-form frame for PANEL-004 (CreateRecord) and
 * PANEL-005 (EditRecord).
 *
 * §4 structure: page header → form content → relation managers /
 * footer widgets. The template owns the schema <Form> element; the
 * `form` slot / children are field & schema fragments (Section, Grid,
 * fields) — nesting a second <form> inside is invalid HTML.
 * Wizard option (HasWizard, PANEL-004 §3 / PANEL-005 §3) renders the
 * schemas Wizard instead of the plain form body.
 * §7 loading / inline validation errors / unsaved-changes alert.
 * §8 authorization (PanelPage) + success notification (flash toast).
 */

import { useState, type ReactNode } from 'react';
import { Button } from '../primitives/Button';
import { Form as SchemaForm } from '../schemas/Form';
import { Wizard, type WizardStepDefinition } from '../schemas/Wizard';
import {
  PageFormErrors,
  PanelPage,
  suppressUnsavedChangesAlert,
  useOptionalPanelNotifications,
  useUnsavedChangesAlert,
} from './Page';
import type { PanelPageProps } from './types';

export interface RecordFormPageProps<Row = unknown>
  extends Omit<PanelPageProps<Row>, 'children'> {
  /** Form schema slot (fields/sections); children are an alias. */
  form?: ReactNode;
  children?: ReactNode;
  /** HasWizard steps; when set, replaces the plain form body. */
  wizardSteps?: WizardStepDefinition[];
  wizardSkippable?: boolean;
  /**
   * Submit handler. `createAnother` is true when the create-another
   * footer action was used (PANEL-004 §3). Return/throw to signal
   * failure; field errors stay inline in the form slot (§7), summary
   * errors via `errors`.
   */
  onSubmit?: (options: {
    createAnother: boolean;
    /** CreateRecord redirect intent, when set by CreateRecordPage. */
    redirectTo?: string;
  }) => void | Promise<void>;
  /** Called after a successful submit that is not create-another,
   * with the redirect intent (host router performs navigation). */
  onRedirect?: (redirectTo: string) => void;
  /** Redirect intent passed to onSubmit/onRedirect. */
  redirectTo?: string;
  submitLabel?: string;
  cancelLabel?: string;
  onCancel?: () => void;
  /** PANEL-004 create-another footer action. */
  createAnother?: boolean;
  createAnotherLabel?: string;
  /** Extra footer actions slot (rendered before submit). */
  footerActions?: ReactNode;
  /** Summary validation errors (§7). */
  errors?: string[];
  /** Dirty state for the unsaved-changes alert (§7). */
  isDirty?: boolean;
  unsavedChangesAlert?: boolean;
  /** Controlled submitting state; internal state used when omitted. */
  isSubmitting?: boolean;
  /** getCreatedNotificationTitle() / saved title (§8 flash toast). */
  successNotificationTitle?: string;
  /** Relation managers slot below the form (PANEL-005 §3). */
  relationManagers?: ReactNode;
}

export function RecordFormPage<Row = unknown>({
  form,
  children,
  wizardSteps,
  wizardSkippable,
  onSubmit,
  onRedirect,
  redirectTo,
  submitLabel = 'Save',
  cancelLabel = 'Cancel',
  onCancel,
  createAnother = false,
  createAnotherLabel = 'Create & create another',
  footerActions,
  errors,
  isDirty = false,
  unsavedChangesAlert = false,
  isSubmitting,
  successNotificationTitle,
  relationManagers,
  ...page
}: RecordFormPageProps<Row>) {
  const notifications = useOptionalPanelNotifications();
  const [internalSubmitting, setInternalSubmitting] = useState(false);
  const submitting = isSubmitting ?? internalSubmitting;

  useUnsavedChangesAlert(isDirty, unsavedChangesAlert);

  const submit = async (createAnotherUsed: boolean) => {
    if (!onSubmit || submitting) return;
    setInternalSubmitting(true);
    try {
      await onSubmit({ createAnother: createAnotherUsed, redirectTo });
      suppressUnsavedChangesAlert();
      if (!createAnotherUsed && redirectTo) {
        onRedirect?.(redirectTo);
      }
      if (successNotificationTitle) {
        notifications?.toast({
          title: successNotificationTitle,
          status: 'success',
        });
      }
    } finally {
      setInternalSubmitting(false);
    }
  };

  // Official order, inline at the start: Create / Create & create
  // another / Cancel (not sticky, not end-aligned/reversed).
  const footer = (
    <div className="fi-record-form-actions">
      <Button type="submit" loading={submitting} disabled={submitting}>
        {submitLabel}
      </Button>
      {createAnother && (
        <Button
          color="gray"
          disabled={submitting}
          onClick={() => void submit(true)}
        >
          {createAnotherLabel}
        </Button>
      )}
      {onCancel && (
        <Button
          color="gray"
          disabled={submitting}
          onClick={() => {
            suppressUnsavedChangesAlert();
            onCancel();
          }}
        >
          {cancelLabel}
        </Button>
      )}
      {footerActions}
    </div>
  );

  return (
    <PanelPage<Row> {...page}>
      <PageFormErrors errors={errors} />
      {wizardSteps && wizardSteps.length > 0 ? (
        <Wizard
          steps={wizardSteps}
          skippable={wizardSkippable}
          submitLabel={submitLabel}
          cancelLabel={cancelLabel}
          onSubmit={() => submit(false)}
          onCancel={onCancel}
        />
      ) : (
        <SchemaForm onSubmit={() => void submit(false)} footer={footer}>
          {form ?? children}
        </SchemaForm>
      )}
      {relationManagers && (
        <div className="fi-record-relation-managers">{relationManagers}</div>
      )}
    </PanelPage>
  );
}
