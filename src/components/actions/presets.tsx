/**
 * Prebuilt action presets — ACTION-008 … ACTION-026
 *
 * Each factory returns an ActionDef with the preset defaults documented in
 * its spec file (name/label/icon/color/modal copy/confirmation/notifications).
 * All shared Action customization overrides preset defaults via `overrides`.
 * Handlers are supplied by the caller (frontend-only; no invented backend —
 * import/export completion notifications are the caller's contract).
 */

import { CheckboxList, FileUpload, Select } from '../forms';
import type { ActionDef, ActionFormValues } from './types';

export interface PresetOptions<Row = unknown> {
  /** Singular model label, e.g. "Post" (headings: "Create Post"). */
  modelLabel?: string;
  /** Plural model label for bulk presets. */
  modelLabelPlural?: string;
  /** Record title for headings, e.g. "Delete {title}". */
  recordTitle?: string | ((record?: Row) => string);
  /** Modal form/infolist renderer (resource schema in the original). */
  form?: ActionDef<Row>['form'];
  fillForm?: ActionDef<Row>['fillForm'];
  validate?: ActionDef<Row>['validate'];
  onRun?: ActionDef<Row>['onRun'];
  /** Any shared Action option overriding preset defaults. */
  overrides?: Partial<ActionDef<Row>>;
}

function title<Row>(options: PresetOptions<Row>, record?: Row): string {
  if (typeof options.recordTitle === 'function') {
    return options.recordTitle(record);
  }
  return options.recordTitle ?? options.modelLabel ?? 'record';
}

function base<Row>(
  options: PresetOptions<Row>,
  preset: ActionDef<Row>
): ActionDef<Row> {
  return {
    ...preset,
    form: options.form ?? preset.form,
    fillForm: options.fillForm ?? preset.fillForm,
    validate: options.validate ?? preset.validate,
    onRun: options.onRun ?? preset.onRun,
    ...options.overrides,
  };
}

/** ACTION-008 CreateAction — label "New {model}", create-another extra. */
export function createAction<Row = unknown>(
  options: PresetOptions<Row> = {}
): ActionDef<Row> {
  const model = options.modelLabel ?? 'record';
  return base(options, {
    name: 'create',
    label: `New ${model.toLowerCase()}`,
    // Official CreateAction header button has no icon.
    groupedIcon: 'o-plus',
    modal: {
      heading: `Create ${model}`,
      submitLabel: 'Create',
      extraActions: [
        {
          name: 'createAnother',
          label: 'Create & create another',
          onClick: async ({ submit }) => {
            await submit({ keepOpen: true });
          },
        },
      ],
    },
    successNotificationTitle: 'Created',
  });
}

/** ACTION-009 EditAction — primary, PencilSquare, submit "Save". */
export function editAction<Row = unknown>(
  options: PresetOptions<Row> = {}
): ActionDef<Row> {
  return base(options, {
    name: 'edit',
    label: 'Edit',
    icon: 'o-pencil-square',
    tableIcon: 'o-pencil-square',
    groupedIcon: 'o-pencil-square',
    color: 'primary',
    modal: {
      heading: `Edit ${title(options)}`,
      submitLabel: 'Save',
    },
    successNotificationTitle: 'Saved',
  });
}

/** ACTION-010 ViewAction — gray, Eye, no submit, cancel "Close". */
export function viewAction<Row = unknown>(
  options: PresetOptions<Row> = {}
): ActionDef<Row> {
  return base(options, {
    name: 'view',
    label: 'View',
    icon: 'o-eye',
    color: 'gray',
    modal: {
      heading: `View ${title(options)}`,
      hideSubmit: true,
      cancelLabel: 'Close',
    },
  });
}

function destructive<Row>(
  options: PresetOptions<Row>,
  preset: ActionDef<Row>
): ActionDef<Row> {
  return base(options, {
    color: 'danger',
    requiresConfirmation: true,
    ...preset,
  });
}

/** ACTION-011 DeleteAction — danger Trash, confirmation, hidden if trashed. */
export function deleteAction<Row = unknown>(
  options: PresetOptions<Row> & { isTrashed?: (record?: Row) => boolean } = {}
): ActionDef<Row> {
  return destructive(options, {
    name: 'delete',
    label: 'Delete',
    icon: 'o-trash',
    hidden: options.isTrashed,
    modal: {
      heading: `Delete ${title(options)}`,
      icon: 'o-trash',
      iconColor: 'danger',
      submitLabel: 'Delete',
    },
    successNotificationTitle: 'Deleted',
  });
}

/** ACTION-012 DeleteBulkAction — plural, deselect after, counts on failure. */
export function deleteBulkAction<Row = unknown>(
  options: PresetOptions<Row> = {}
): ActionDef<Row> {
  return destructive(options, {
    name: 'deleteBulk',
    label: `Delete selected ${options.modelLabelPlural ?? 'records'}`,
    icon: 'o-trash',
    deselectAfterCompletion: true,
    modal: {
      heading: `Delete selected ${options.modelLabelPlural ?? 'records'}`,
      icon: 'o-trash',
      iconColor: 'danger',
      submitLabel: 'Delete',
    },
    successNotificationTitle: 'Deleted',
    failureNotificationTitle: 'Some records could not be deleted',
  });
}

/** ACTION-013 ForceDeleteAction — visible only when trashed. */
export function forceDeleteAction<Row = unknown>(
  options: PresetOptions<Row> & { isTrashed?: (record?: Row) => boolean } = {}
): ActionDef<Row> {
  return destructive(options, {
    name: 'forceDelete',
    label: 'Force delete',
    icon: 'o-trash',
    hidden: options.isTrashed
      ? (record) => !options.isTrashed?.(record)
      : undefined,
    modal: {
      heading: `Force delete ${title(options)}`,
      description: 'This cannot be undone.',
      icon: 'o-trash',
      iconColor: 'danger',
      submitLabel: 'Force delete',
    },
    successNotificationTitle: 'Deleted',
  });
}

/** ACTION-014 ForceDeleteBulkAction. */
export function forceDeleteBulkAction<Row = unknown>(
  options: PresetOptions<Row> = {}
): ActionDef<Row> {
  return destructive(options, {
    name: 'forceDeleteBulk',
    label: `Force delete selected ${options.modelLabelPlural ?? 'records'}`,
    icon: 'o-trash',
    deselectAfterCompletion: true,
    modal: {
      heading: `Force delete selected ${options.modelLabelPlural ?? 'records'}`,
      description: 'This cannot be undone.',
      icon: 'o-trash',
      iconColor: 'danger',
      submitLabel: 'Force delete',
    },
    successNotificationTitle: 'Deleted',
    failureNotificationTitle: 'Some records could not be deleted',
  });
}

/** ACTION-015 RestoreAction — gray ArrowUturnLeft, visible only trashed. */
export function restoreAction<Row = unknown>(
  options: PresetOptions<Row> & { isTrashed?: (record?: Row) => boolean } = {}
): ActionDef<Row> {
  return base(options, {
    name: 'restore',
    label: 'Restore',
    icon: 'o-arrow-uturn-left',
    color: 'gray',
    requiresConfirmation: true,
    hidden: options.isTrashed
      ? (record) => !options.isTrashed?.(record)
      : undefined,
    modal: {
      heading: `Restore ${title(options)}`,
      icon: 'o-arrow-uturn-left',
      iconColor: 'gray',
      submitLabel: 'Restore',
    },
    successNotificationTitle: 'Restored',
  });
}

/** ACTION-016 RestoreBulkAction. */
export function restoreBulkAction<Row = unknown>(
  options: PresetOptions<Row> = {}
): ActionDef<Row> {
  return base(options, {
    name: 'restoreBulk',
    label: `Restore selected ${options.modelLabelPlural ?? 'records'}`,
    icon: 'o-arrow-uturn-left',
    color: 'gray',
    requiresConfirmation: true,
    deselectAfterCompletion: true,
    modal: {
      heading: `Restore selected ${options.modelLabelPlural ?? 'records'}`,
      icon: 'o-arrow-uturn-left',
      iconColor: 'gray',
      submitLabel: 'Restore',
    },
    successNotificationTitle: 'Restored',
    failureNotificationTitle: 'Some records could not be restored',
  });
}

/** ACTION-017 ReplicateAction — Square2Stack, no confirmation by default. */
export function replicateAction<Row = unknown>(
  options: PresetOptions<Row> = {}
): ActionDef<Row> {
  return base(options, {
    name: 'replicate',
    label: 'Replicate',
    icon: 'o-square-2-stack',
    modal: options.form
      ? { heading: `Replicate ${title(options)}`, submitLabel: 'Replicate' }
      : undefined,
    successNotificationTitle: 'Replicated',
  });
}

export interface RelationPresetOptions<Row = unknown>
  extends PresetOptions<Row> {
  /** Selectable related records for attach/associate modal. */
  options?: { value: string; label: string }[];
  multiple?: boolean;
}

function recordSelectForm<Row>(
  options: RelationPresetOptions<Row>,
  fieldLabel: string
): ActionDef<Row>['form'] {
  return ({ data, setData, errors }) => (
    <Select
      name="recordId"
      label={fieldLabel}
      value={
        (data.recordId as string | string[] | null | undefined) ?? null
      }
      onChange={(value) => setData({ recordId: value })}
      options={options.options ?? []}
      searchable
      multiple={options.multiple}
      error={errors.recordId}
      required
    />
  );
}

/** ACTION-018 AttachAction — gray, modal Large, attach-another extra. */
export function attachAction<Row = unknown>(
  options: RelationPresetOptions<Row> = {}
): ActionDef<Row> {
  const model = options.modelLabel ?? 'record';
  return base(options, {
    name: 'attach',
    label: 'Attach',
    icon: 'o-link',
    color: 'gray',
    form: recordSelectForm(options, model),
    validate: (data: ActionFormValues) =>
      data.recordId ? null : { recordId: 'Select a record to attach.' },
    modal: {
      heading: `Attach ${model}`,
      width: 'lg',
      submitLabel: 'Attach',
      extraActions: [
        {
          name: 'attachAnother',
          label: 'Attach & attach another',
          onClick: async ({ submit }) => {
            await submit({ keepOpen: true });
          },
        },
      ],
    },
    successNotificationTitle: 'Attached',
  });
}

/** ACTION-019 DetachAction — danger XMark, confirmation. */
export function detachAction<Row = unknown>(
  options: PresetOptions<Row> = {}
): ActionDef<Row> {
  return destructive(options, {
    name: 'detach',
    label: 'Detach',
    icon: 'o-x-mark',
    modal: {
      heading: `Detach ${title(options)}`,
      icon: 'o-x-mark',
      iconColor: 'danger',
      submitLabel: 'Detach',
    },
    successNotificationTitle: 'Detached',
  });
}

/** ACTION-020 DetachBulkAction. */
export function detachBulkAction<Row = unknown>(
  options: PresetOptions<Row> = {}
): ActionDef<Row> {
  return destructive(options, {
    name: 'detachBulk',
    label: `Detach selected ${options.modelLabelPlural ?? 'records'}`,
    icon: 'o-x-mark',
    deselectAfterCompletion: true,
    modal: {
      heading: `Detach selected ${options.modelLabelPlural ?? 'records'}`,
      icon: 'o-x-mark',
      iconColor: 'danger',
      submitLabel: 'Detach',
    },
    successNotificationTitle: 'Detached',
    failureNotificationTitle: 'Some records could not be detached',
  });
}

/** ACTION-021 AssociateAction — like Attach, sets foreign key. */
export function associateAction<Row = unknown>(
  options: RelationPresetOptions<Row> = {}
): ActionDef<Row> {
  const model = options.modelLabel ?? 'record';
  return base(options, {
    name: 'associate',
    label: 'Associate',
    icon: 'o-link',
    color: 'gray',
    form: recordSelectForm(options, model),
    validate: (data: ActionFormValues) =>
      data.recordId ? null : { recordId: 'Select a record to associate.' },
    modal: {
      heading: `Associate ${model}`,
      width: 'lg',
      submitLabel: 'Associate',
      extraActions: [
        {
          name: 'associateAnother',
          label: 'Associate & associate another',
          onClick: async ({ submit }) => {
            await submit({ keepOpen: true });
          },
        },
      ],
    },
    successNotificationTitle: 'Associated',
  });
}

/** ACTION-022 DissociateAction — danger XMark, confirmation. */
export function dissociateAction<Row = unknown>(
  options: PresetOptions<Row> = {}
): ActionDef<Row> {
  return destructive(options, {
    name: 'dissociate',
    label: 'Dissociate',
    icon: 'o-x-mark',
    modal: {
      heading: `Dissociate ${title(options)}`,
      icon: 'o-x-mark',
      iconColor: 'danger',
      submitLabel: 'Dissociate',
    },
    successNotificationTitle: 'Dissociated',
  });
}

/** ACTION-023 DissociateBulkAction. */
export function dissociateBulkAction<Row = unknown>(
  options: PresetOptions<Row> = {}
): ActionDef<Row> {
  return destructive(options, {
    name: 'dissociateBulk',
    label: `Dissociate selected ${options.modelLabelPlural ?? 'records'}`,
    icon: 'o-x-mark',
    deselectAfterCompletion: true,
    modal: {
      heading: `Dissociate selected ${options.modelLabelPlural ?? 'records'}`,
      icon: 'o-x-mark',
      iconColor: 'danger',
      submitLabel: 'Dissociate',
    },
    successNotificationTitle: 'Dissociated',
    failureNotificationTitle: 'Some records could not be dissociated',
  });
}

export interface ImportPresetOptions<Row = unknown>
  extends PresetOptions<Row> {
  /** Importer columns for mapping/example download (ACTION-024). */
  columns?: { value: string; label: string }[];
  onDownloadExample?: () => void;
}

/**
 * ACTION-024 ImportAction — CSV upload + column mapping modal (width xl).
 * Queued job/notifications are the caller's handler contract; no backend
 * invented. TODO-VERIFY: exact importer column-mapping UI from spec §13.
 */
export function importAction<Row = unknown>(
  options: ImportPresetOptions<Row> = {}
): ActionDef<Row> {
  return base(options, {
    name: 'import',
    label: 'Import',
    icon: 'o-arrow-up-tray',
    color: 'gray',
    form: ({ data, setData, errors }) => (
      <div className="flex flex-col gap-4">
        <FileUpload
          name="file"
          label="CSV file"
          value={(data.file as never) ?? null}
          onChange={(value) => setData({ file: value })}
          accept={['.csv', 'text/csv']}
          error={errors.file}
          required
        />
        {options.columns && options.columns.length > 0 && (
          <CheckboxList
            name="columns"
            label="Columns to import"
            value={(data.columns as string[] | undefined) ?? []}
            onChange={(value) => setData({ columns: value })}
            options={options.columns}
          />
        )}
      </div>
    ),
    validate: (data: ActionFormValues) =>
      data.file ? null : { file: 'Choose a CSV file to import.' },
    modal: {
      heading: `Import ${options.modelLabelPlural ?? 'records'}`,
      width: 'xl',
      submitLabel: 'Import',
      extraActions: options.onDownloadExample
        ? [
            {
              name: 'downloadExample',
              label: 'Download example CSV',
              onClick: () => options.onDownloadExample?.(),
            },
          ]
        : undefined,
    },
    successNotificationTitle: 'Import started',
    failureNotificationTitle: 'Import failed',
  });
}

export interface ExportPresetOptions<Row = unknown>
  extends PresetOptions<Row> {
  formats?: ('csv' | 'xlsx')[];
  columns?: { value: string; label: string }[];
}

function exportForm<Row>(options: ExportPresetOptions<Row>): ActionDef<Row>['form'] {
  const formats = options.formats ?? ['csv', 'xlsx'];
  return ({ data, setData, errors }) => (
    <div className="flex flex-col gap-4">
      <Select
        name="format"
        label="Format"
        value={(data.format as string | undefined) ?? formats[0]}
        onChange={(value) => setData({ format: value })}
        options={formats.map((format) => ({
          value: format,
          label: format.toUpperCase(),
        }))}
        error={errors.format}
        required
      />
      {options.columns && options.columns.length > 0 && (
        <CheckboxList
          name="columns"
          label="Columns"
          value={(data.columns as string[] | undefined) ?? []}
          onChange={(value) => setData({ columns: value })}
          options={options.columns}
        />
      )}
    </div>
  );
}

/**
 * ACTION-025 ExportAction — format/columns modal; queued export + download
 * notification are the caller's handler contract.
 */
export function exportAction<Row = unknown>(
  options: ExportPresetOptions<Row> = {}
): ActionDef<Row> {
  return base(options, {
    name: 'export',
    label: 'Export',
    icon: 'o-arrow-down-tray',
    color: 'gray',
    form: exportForm(options),
    fillForm: { format: (options.formats ?? ['csv'])[0] },
    modal: {
      heading: `Export ${options.modelLabelPlural ?? 'records'}`,
      submitLabel: 'Export',
    },
    successNotificationTitle: 'Export started',
    failureNotificationTitle: 'Export failed',
  });
}

/** ACTION-026 ExportBulkAction — export constrained to selected IDs. */
export function exportBulkAction<Row = unknown>(
  options: ExportPresetOptions<Row> = {}
): ActionDef<Row> {
  return base(options, {
    ...exportAction(options),
    name: 'exportBulk',
    label: `Export selected ${options.modelLabelPlural ?? 'records'}`,
    modal: {
      heading: `Export selected ${options.modelLabelPlural ?? 'records'}`,
      submitLabel: 'Export',
    },
  });
}
