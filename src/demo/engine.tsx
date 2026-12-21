/**
 * Phase 6 — resource page engine.
 *
 * Turns a ResourceDef descriptor into the documented Filament pages:
 * ListRecords (tabs + header stats + table), CreateRecord (flat or
 * wizard), EditRecord (+ relation managers), ViewRecord (infolist),
 * ManageRecords (modal CRUD), ManageRelatedRecords, using only the
 * Phase 3 panels/tables/actions/widgets/infolists components and the
 * Phase 5 store. CRUD mutates the store and persists via its
 * localStorage envelope.
 *
 * Default action order mirrors the demo specs: documented custom
 * actions first (as listed in each resource spec), then the Filament
 * defaults View/Edit/Delete (row), Delete bulk, and edit-page Delete.
 * Where a spec documents blocked table deletes, those deletes show
 * the warning toast and delete nothing (edit-page delete is real).
 */

import { useMemo, useState, type ReactNode } from 'react';
import type { ActionDef, ActionGroupDef } from '../components/actions/types';
import {
  deleteAction,
  deleteBulkAction,
  exportAction,
  forceDeleteAction,
  importAction,
  replicateAction,
  restoreAction,
} from '../components/actions/presets';
import { ActionGroup } from '../components/actions/ActionGroup';
import { IconEntry } from '../components/infolists/IconEntry';
import { ImageEntry } from '../components/infolists/ImageEntry';
import { ColorEntry } from '../components/infolists/ColorEntry';
import { CodeEntry } from '../components/infolists/CodeEntry';
import { KeyValueEntry } from '../components/infolists/KeyValueEntry';
import { TextEntry } from '../components/infolists/TextEntry';
import {
  CreateRecordPage,
  EditRecordPage,
  ListRecordsPage,
  ManageRecordsPage,
  RelationManager,
  RelationManagers,
  ViewRecordPage,
} from '../components/panels';
import { Section } from '../components/schemas/Section';
import { Tabs } from '../components/schemas/Tabs';
import { applyFilters } from '../components/tables/filters';
import type { TableQueryState } from '../components/tables/types';
import { StatsOverviewWidget } from '../components/widgets/StatsOverviewWidget';
import { isSoftDeletable } from '../state/types';
import {
  FormRenderer,
  allFields,
  coerceData,
  initialData,
  validateFields,
  type FormData,
  type FormErrors,
} from './fields';
import {
  BLOCKED_DELETE_MESSAGE,
  recordTitle,
  resourceBasePath,
  type DemoActionDef,
  type DemoCtx,
  type DemoRecord,
  type EntryDef,
  type InfolistSchemaDef,
  type RelationManagerDef,
  type ResourceDef,
} from './types';
import { useSimulatedLoading } from './latency';

/* ------------------------------------------------------------------ */
/* Action conversion                                                   */
/* ------------------------------------------------------------------ */

function toActionDef(
  def: DemoActionDef,
  ctx: DemoCtx,
  opts: { bulk?: boolean } = {},
): ActionDef<DemoRecord> {
  const labelOf = (record?: DemoRecord) =>
    typeof def.label === 'function' ? def.label(record, ctx) : def.label;
  const iconOf =
    typeof def.icon === 'function' ? def.icon : undefined;
  return {
    name: def.name,
    // Per-record label/icon (Hide/Show, eye/eye-slash): pass the
    // callback through instead of evaluating once with no record.
    label:
      typeof def.label === 'function'
        ? (record?: DemoRecord) => labelOf(record)
        : def.label,
    icon: iconOf
      ? (record?: DemoRecord) => iconOf(record, ctx)
      : (def.icon as string | undefined),
    color: def.color,
    variant: def.variant,
    outlined: def.outlined,
    tooltip: def.tooltip,
    badge: def.badge ? def.badge(ctx) : undefined,
    keyBinding: def.keyBinding,
    hidden: def.hidden ? (record) => def.hidden!(record, ctx) : undefined,
    disabled: def.disabled
      ? (record) => def.disabled!(record, ctx)
      : undefined,
    requiresConfirmation: def.requiresConfirmation,
    modal:
      def.form || def.requiresConfirmation || def.modalHeading
        ? {
            heading:
              typeof def.modalHeading === 'function'
                ? def.modalHeading(undefined)
                : (def.modalHeading ?? labelOf(undefined)),
            description: def.modalDescription,
            icon: def.modalIcon,
            width: def.modalWidth,
            slideOver: def.slideOver,
            submitLabel: def.submitLabel,
          }
        : undefined,
    form: def.form
      ? (formCtx) => (
          <ModalForm
            fields={def.form!}
            data={formCtx.data}
            errors={formCtx.errors as FormErrors}
            ctx={ctx}
            setData={formCtx.setData}
          />
        )
      : undefined,
    fillForm: def.fillForm
      ? (record) => def.fillForm!(record, ctx)
      : def.form
        ? Object.fromEntries(def.form.map((f) => [f.name, f.defaultValue ?? null]))
        : undefined,
    validate: def.form
      ? (data, record) => {
          const errors = validateFields(def.form!, data, ctx, {
            operation: record ? 'edit' : 'create',
            recordId: record?.id,
          });
          return Object.keys(errors).length ? errors : null;
        }
      : undefined,
    href: def.href
      ? (record) =>
          typeof def.href === 'function' ? def.href(record, ctx) : def.href!
      : undefined,
    openInNewTab: def.openInNewTab,
    successNotificationTitle: def.successTitle,
    deselectAfterCompletion: opts.bulk,
    onRun: def.run
      ? async (runCtx) => {
          await def.run!(ctx, runCtx.record, runCtx.data, runCtx.records);
        }
      : undefined,
  };
}

function ModalForm({
  fields,
  data,
  errors,
  ctx,
  setData,
}: {
  fields: NonNullable<DemoActionDef['form']>;
  data: FormData;
  errors: FormErrors;
  ctx: DemoCtx;
  setData: (patch: FormData) => void;
}) {
  return (
    <FormRenderer
      schema={{ sections: [{ columns: 1, fields }] }}
      data={data}
      errors={errors}
      ctx={ctx}
      operation="edit"
      onChange={setData}
    />
  );
}

function blockedDelete(ctx: DemoCtx): ActionDef<DemoRecord> {
  return deleteAction<DemoRecord>({
    onRun: () => {
      ctx.toast({ title: BLOCKED_DELETE_MESSAGE, status: 'warning' });
    },
    overrides: { requiresConfirmation: false, successNotificationTitle: undefined },
  });
}

function blockedDeleteBulk(ctx: DemoCtx): ActionDef<DemoRecord> {
  return deleteBulkAction<DemoRecord>({
    onRun: () => {
      ctx.toast({ title: BLOCKED_DELETE_MESSAGE, status: 'warning' });
    },
    overrides: { requiresConfirmation: false, successNotificationTitle: undefined },
  });
}

function realDelete(
  def: ResourceDef,
  ctx: DemoCtx,
  after?: () => void,
): ActionDef<DemoRecord> {
  return deleteAction<DemoRecord>({
    modelLabel: def.modelLabel,
    onRun: ({ record }) => {
      if (record) ctx.store.remove(def.collection, record.id);
      after?.();
    },
  });
}

function defaultRecordActions(
  def: ResourceDef,
  ctx: DemoCtx,
): ActionDef<DemoRecord>[] {
  const base = resourceBasePath(def);
  const actions: ActionDef<DemoRecord>[] = [];
  if (def.archetype === 'full-view') {
    actions.push({
      name: 'view',
      label: 'View',
      icon: 'eye',
      color: 'gray',
      href: (record) => (record ? `${base}/${record.id}` : base),
    });
  }
  actions.push({
    name: 'edit',
    label: 'Edit',
    icon: 'pencil-square',
    color: 'primary',
    href: (record) => (record ? `${base}/${record.id}/edit` : base),
  });
  actions.push(
    def.tableDeleteBlocked ? blockedDelete(ctx) : realDelete(def, ctx),
  );
  if (isSoftDeletable(def.collection)) {
    actions.push(
      restoreAction<DemoRecord>({
        isTrashed: (record) => Boolean(record?.deletedAt),
        onRun: ({ record }) => {
          if (record) ctx.store.restore(def.collection, record.id);
        },
      }),
      forceDeleteAction<DemoRecord>({
        overrides: { hidden: (record) => !record?.deletedAt },
        onRun: ({ record }) => {
          if (record) ctx.store.forceDelete(def.collection, record.id);
        },
      }),
    );
  }
  return actions;
}

function defaultBulkActions(
  def: ResourceDef,
  ctx: DemoCtx,
): ActionDef<DemoRecord>[] {
  if (def.tableDeleteBlocked) return [blockedDeleteBulk(ctx)];
  return [
    deleteBulkAction<DemoRecord>({
      modelLabelPlural: def.label,
      onRun: ({ records }) => {
        for (const record of records ?? []) {
          ctx.store.remove(def.collection, record.id);
        }
      },
    }),
  ];
}

/**
 * Dedupe actions by name, first occurrence wins. Custom record/bulk
 * lists in the resource defs already spell out Edit/Delete where the
 * official table has them (and omit Delete where it does not), so a
 * custom list containing any of view/edit/delete is the complete
 * list — appending the engine defaults would duplicate Edit/Delete
 * or invent a Delete the official table does not have. Lists with
 * only custom actions (e.g. Blog toggle) still get the defaults.
 */
function dedupeActions(
  actions: ActionDef<DemoRecord>[]
): ActionDef<DemoRecord>[] {
  const seen = new Set<string>();
  return actions.filter((action) => {
    // Presets use deleteBulk/forceDelete; defs use delete/force-delete.
    const normalized = action.name.toLowerCase().replace(/[-_]/g, '');
    const key = normalized === 'deletebulk' ? 'delete' : normalized;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function mergeRecordActions(
  custom: ActionDef<DemoRecord>[],
  defaults: ActionDef<DemoRecord>[]
): ActionDef<DemoRecord>[] {
  const complete = custom.some((a) =>
    ['view', 'edit', 'delete'].includes(a.name)
  );
  return dedupeActions(complete ? custom : [...custom, ...defaults]);
}

function mergeBulkActions(
  custom: ActionDef<DemoRecord>[],
  defaults: ActionDef<DemoRecord>[]
): ActionDef<DemoRecord>[] {
  const complete = custom.some((a) =>
    ['delete', 'deleteBulk'].includes(a.name)
  );
  return dedupeActions(complete ? custom : [...custom, ...defaults]);
}

/** Addresses -> Address, Categories -> Category, Payments -> Payment. */
function singularize(title: string): string {
  if (/ies$/i.test(title)) return title.replace(/ies$/i, 'y');
  if (/(sses|shes|ches|xes|zes)$/i.test(title)) return title.slice(0, -2);
  return title.replace(/s$/i, '');
}

/* ------------------------------------------------------------------ */
/* Import / export (client-side CSV; queued jobs are caller contract)  */
/* ------------------------------------------------------------------ */

function toCsv(columns: string[], rows: DemoRecord[]): string {
  const escape = (value: unknown) => {
    const text = value === null || value === undefined ? '' : String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return [
    columns.join(','),
    ...rows.map((row) => columns.map((c) => escape(row[c])).join(',')),
  ].join('\n');
}

function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function importExportActions(
  def: ResourceDef,
  ctx: DemoCtx,
): ActionDef<DemoRecord>[] {
  const actions: ActionDef<DemoRecord>[] = [];
  if (def.importColumns?.length) {
    actions.push(
      importAction<DemoRecord>({
        columns: def.importColumns.map((c) => ({ value: c, label: c })),
        onRun: ({ data }) => {
          const file = data.file as { name?: string } | undefined;
          ctx.toast({
            title: 'Import queued',
            body: file?.name
              ? `${file.name} will be imported into ${def.label}.`
              : `Import into ${def.label} queued.`,
            status: 'success',
          });
          ctx.notifyDb({
            title: 'Import completed',
            body: `${def.label} import finished.`,
            icon: 'o-arrow-up-tray',
          });
        },
      }),
    );
  }
  if (def.exportColumns?.length) {
    actions.push(
      exportAction<DemoRecord>({
        columns: def.exportColumns.map((c) => ({ value: c, label: c })),
        onRun: () => {
          downloadCsv(
            `${def.slug.replace(/\//g, '-')}.csv`,
            toCsv(def.exportColumns!, ctx.all(def.collection, true)),
          );
          ctx.notifyDb({
            title: 'Export ready',
            body: `${def.label} export downloaded.`,
            icon: 'o-arrow-down-tray',
          });
        },
      }),
    );
  }
  return actions;
}

/* ------------------------------------------------------------------ */
/* Infolist rendering                                                  */
/* ------------------------------------------------------------------ */

function formatMoney(value: unknown, currency: string): string {
  const num = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(num)) return String(value ?? '—');
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(num);
  } catch {
    return `$${num.toFixed(2)}`;
  }
}

/** MM/DD/YYYY display; date-only strings keep their calendar day. */
function formatDateDisplay(value: unknown): string {
  const text = String(value);
  const dateOnly = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dateOnly) return `${dateOnly[2]}/${dateOnly[3]}/${dateOnly[1]}`;
  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime())
    ? text
    : parsed.toLocaleDateString('en-US', {
        month: '2-digit',
        day: '2-digit',
        year: 'numeric',
      });
}

function EntryRenderer({
  entry,
  record,
  ctx,
}: {
  entry: EntryDef;
  record: DemoRecord;
  ctx: DemoCtx;
}) {
  const raw = entry.getState ? entry.getState(record, ctx) : record[entry.name];
  if (entry.repeatable) {
    const items = Array.isArray(raw) ? (raw as DemoRecord[]) : [];
    return (
      <div className="fi-demo-entry-repeatable">
        {entry.label && <div className="fi-demo-entry-label">{entry.label}</div>}
        {items.length === 0 ? (
          <div className="fi-demo-entry-placeholder">{entry.placeholder ?? '—'}</div>
        ) : (
          items.map((item, i) => (
            <div
              key={String(item.id ?? i)}
              className="fi-demo-form-grid"
              style={{ ['--fi-demo-cols' as string]: entry.repeatable!.columns ?? 1 }}
            >
              {entry.repeatable!.entries.map((sub) => (
                <EntryRenderer key={sub.name} entry={sub} record={item} ctx={ctx} />
              ))}
            </div>
          ))
        )}
      </div>
    );
  }
  const formatted = entry.format
    ? entry.format(raw, record, ctx)
    : entry.money
      ? formatMoney(raw, entry.money)
      : entry.date && raw
        ? formatDateDisplay(raw)
        : entry.dateTime && raw
          ? `${formatDateDisplay(raw)}, ${new Date(String(raw)).toLocaleTimeString('en-US', { timeStyle: 'short' })}`
          : raw;
  const color =
    typeof entry.color === 'function' ? entry.color(raw, record) : entry.color;
  const icon =
    (typeof entry.icon === 'function' ? entry.icon(raw, record) : entry.icon) ??
    (entry.date || entry.dateTime ? 'o-calendar' : undefined);
  switch (entry.kind) {
    case 'icon':
      return (
        <IconEntry
          name={entry.name}
          label={entry.label}
          value={raw as boolean | string | null}
          boolean={typeof raw === 'boolean'}
          trueIcon={icon}
          trueColor={color}
          placeholder={entry.placeholder}
        />
      );
    case 'image':
      return (
        <ImageEntry
          name={entry.name}
          label={entry.label}
          src={(raw as string | string[] | null) ?? null}
          placeholder={entry.placeholder}
        />
      );
    case 'color':
      return (
        <ColorEntry
          name={entry.name}
          label={entry.label}
          value={(raw as string | null) ?? null}
          placeholder={entry.placeholder}
        />
      );
    case 'code':
      return (
        <CodeEntry
          name={entry.name}
          label={entry.label}
          code={(raw as string | null) ?? null}
          placeholder={entry.placeholder}
        />
      );
    case 'key-value':
      return (
        <KeyValueEntry
          name={entry.name}
          label={entry.label}
          data={(raw as Record<string, string> | null) ?? null}
          placeholder={entry.placeholder}
        />
      );
    default:
      return (
        <TextEntry
          name={entry.name}
          label={entry.label}
          value={
            formatted === null || formatted === undefined
              ? null
              : (formatted as string | number | boolean | (string | number)[])
          }
          badge={entry.kind === 'badge'}
          color={color}
          icon={icon}
          copyable={entry.copyable}
          placeholder={entry.placeholder}
          href={entry.url ? entry.url(record) : undefined}
        />
      );
  }
}

export function InfolistRenderer({
  schema,
  record,
  ctx,
}: {
  schema: InfolistSchemaDef;
  record: DemoRecord;
  ctx: DemoCtx;
}) {
  const renderSections = (indexes: number[]): ReactNode => (
    <div
      className="fi-demo-form-grid fi-demo-form-outer"
      style={{ ['--fi-demo-cols' as string]: schema.columns ?? 1 }}
    >
      {indexes.map((index) => {
        const section = schema.sections[index];
        if (!section) return null;
        const body = (
          <div
            className="fi-demo-form-grid"
            style={{ ['--fi-demo-cols' as string]: section.columns ?? 1 }}
          >
            {section.entries.map((entry) => (
              <div
                key={entry.name}
                className="fi-demo-form-cell"
                style={
                  entry.span === 'full'
                    ? { gridColumn: '1 / -1' }
                    : entry.span
                      ? { gridColumn: `span ${entry.span}` }
                      : undefined
                }
              >
                <EntryRenderer entry={entry} record={record} ctx={ctx} />
              </div>
            ))}
          </div>
        );
        return (
          <div
            key={index}
            className="fi-demo-form-cell"
            style={
              section.span === 'full'
                ? { gridColumn: '1 / -1' }
                : section.span
                  ? { gridColumn: `span ${section.span}` }
                  : undefined
            }
          >
            {section.heading || section.description || section.icon ? (
              <Section
                heading={section.heading}
                description={section.description}
                icon={section.icon}
                collapsible={section.collapsible}
              >
                {body}
              </Section>
            ) : (
              <Section>{body}</Section>
            )}
          </div>
        );
      })}
    </div>
  );
  if (schema.tabs?.length) {
    return (
      <Tabs
        tabs={schema.tabs.map((tab, i) => ({
          id: `tab-${i}`,
          label: tab.label,
          icon: tab.icon,
          content: renderSections(tab.sectionIndexes),
        }))}
      />
    );
  }
  return <>{renderSections(schema.sections.map((_, i) => i))}</>;
}

/* ------------------------------------------------------------------ */
/* Relation managers                                                   */
/* ------------------------------------------------------------------ */

function RelationManagerNode({
  manager,
  parent,
  ctx,
}: {
  manager: RelationManagerDef;
  parent: DemoRecord;
  ctx: DemoCtx;
}) {
  const tableLoading = useSimulatedLoading(
    `relation:${manager.relationship}:${parent.id}`,
  );
  const rows = manager.rows(ctx, parent);
  const formFields = manager.form ? allFields(manager.form) : [];
  const modalForm = manager.form
    ? (formCtx: { data: FormData; setData: (p: FormData) => void; errors: unknown }) => (
        <FormRenderer
          schema={manager.form!}
          data={formCtx.data}
          errors={formCtx.errors as FormErrors}
          ctx={ctx}
          operation="edit"
          onChange={formCtx.setData}
        />
      )
    : undefined;
  const readOnly = manager.readOnly;
  return (
    <RelationManager<DemoRecord>
      relationship={manager.relationship}
      title={manager.title}
      icon={manager.icon}
      modelLabel={singularize(manager.title)}
      modelLabelPlural={manager.title}
      form={readOnly ? undefined : modalForm}
      infolist={
        manager.infolist
          ? (formCtx) =>
              formCtx.record ? (
                <InfolistRenderer
                  schema={manager.infolist!}
                  record={formCtx.record}
                  ctx={ctx}
                />
              ) : null
          : undefined
      }
      fillForm={(record) =>
        manager.form ? initialData(manager.form, record ?? null) : {}
      }
      validate={
        manager.form
          ? (data, record) => {
              const errors = validateFields(formFields, data, ctx, {
                collection: manager.collection,
                recordId: record?.id,
                operation: record ? 'edit' : 'create',
              });
              return Object.keys(errors).length ? errors : null;
            }
          : undefined
      }
      onCreate={
        readOnly
          ? undefined
          : ({ data }) => {
              const coerced = coerceData(formFields, data);
              if (manager.onCreate) {
                manager.onCreate(ctx, parent, coerced);
                return;
              }
              const created = ctx.store.create(manager.collection, {
                ...(manager.createDefaults?.(ctx, parent) ?? {}),
                ...coerced,
              } as never) as unknown as DemoRecord;
              manager.afterCreate?.(ctx, parent, created);
            }
      }
      onEdit={
        readOnly
          ? undefined
          : ({ record, data }) => {
              if (!record) return;
              const coerced = coerceData(formFields, data);
              if (manager.onUpdate) {
                manager.onUpdate(ctx, parent, record, coerced);
              } else {
                ctx.store.update(manager.collection, record.id, coerced as never);
              }
            }
      }
      onDelete={({ record }) => {
        if (!record) return;
        if (manager.canDelete === false) {
          ctx.toast({ title: BLOCKED_DELETE_MESSAGE, status: 'warning' });
          return;
        }
        ctx.store.remove(manager.collection, record.id);
      }}
      associateLabel={manager.associate?.label}
      detachLabel={manager.detach?.label}
      associateOptions={
        manager.associate ? manager.associate.options(ctx, parent) : undefined
      }
      onAssociate={
        manager.associate
          ? ({ data }) => {
              const targetId = String(
                (data as FormData).recordId ?? (data as FormData).id ?? '',
              );
              if (targetId) manager.associate!.run(ctx, parent, targetId);
            }
          : undefined
      }
      onDetach={
        manager.detach
          ? ({ record }) => {
              if (record) manager.detach!.run(ctx, parent, record);
            }
          : undefined
      }
      canCreate={!readOnly && manager.canCreate !== false}
      canEdit={!readOnly && manager.canEdit !== false}
      canView={manager.canView ?? Boolean(manager.infolist)}
      canDelete={!readOnly && manager.canDelete !== false ? true : manager.canDelete === false}
      table={{
        isLoading: tableLoading,
        records: tableLoading ? [] : rows,
        columns: manager.columns(ctx, parent),
        filters: manager.filters?.(ctx, parent),
        defaultSort: manager.defaultSort,
        headerActions: (manager.headerActions ?? []).map((a) =>
          toActionDef(a, ctx),
        ),
        recordActions: dedupeActions(
          (manager.recordActions ?? []).map((a) => toActionDef(a, ctx))
        ),
        bulkActions: dedupeActions([
          ...(manager.bulkActions ?? []).map((a) =>
            toActionDef(a, ctx, { bulk: true }),
          ),
          ...(readOnly
            ? []
            : [
                manager.canDelete === false
                  ? blockedDeleteBulk(ctx)
                  : deleteBulkAction<DemoRecord>({
                      onRun: ({ records }) => {
                        for (const record of records ?? []) {
                          ctx.store.remove(manager.collection, record.id);
                        }
                      },
                    }),
              ]),
        ]),
        onRecordUpdate: (record, column, value) => {
          ctx.store.update(manager.collection, record.id, {
            [column]: value,
          } as never);
        },
      }}
    />
  );
}

export function RelationManagersNode({
  managers,
  parent,
  ctx,
}: {
  managers: RelationManagerDef[];
  parent: DemoRecord;
  ctx: DemoCtx;
}) {
  if (!managers.length) return null;
  return (
    <RelationManagers
      managers={managers.map((manager) => ({
        id: manager.relationship,
        title: manager.title,
        icon: manager.icon,
        isLazy: true,
        content: () => (
          <RelationManagerNode manager={manager} parent={parent} ctx={ctx} />
        ),
      }))}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Record sub-navigation (Posts)                                       */
/* ------------------------------------------------------------------ */

function subNavigation(
  def: ResourceDef,
  record: DemoRecord,
  ctx: DemoCtx,
  active: 'view' | 'edit' | 'related',
): ReactNode {
  if (!def.recordSubNavigation) return undefined;
  const base = resourceBasePath(def);
  const items = [
    { id: 'view', label: 'View', href: `${base}/${record.id}` },
    { id: 'edit', label: 'Edit', href: `${base}/${record.id}/edit` },
    ...(def.manageRelated
      ? [
          {
            id: 'related',
            label: def.manageRelated.label,
            href: `${base}/${record.id}/${def.manageRelated.slug}`,
          },
        ]
      : []),
  ];
  return (
    <nav className="fi-demo-subnav" aria-label="Record">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className="fi-demo-subnav-item"
          aria-current={item.id === active ? 'page' : undefined}
          data-active={item.id === active || undefined}
          onClick={() => ctx.navigate(item.href)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* List / Manage page                                                  */
/* ------------------------------------------------------------------ */

export function ResourceListPage(props: { def: ResourceDef; ctx: DemoCtx }) {
  // Keyed by resource: navigating Products -> Customers must remount
  // the table (records memo, tabs, search/filter/sort/page state all
  // belong to one resource). Without this the previous resource's
  // rows render under the new resource's columns.
  return <ResourceListPageInner key={props.def.slug} {...props} />;
}

function ResourceListPageInner({
  def,
  ctx,
}: {
  def: ResourceDef;
  ctx: DemoCtx;
}) {
  const base = resourceBasePath(def);
  const [activeTab, setActiveTab] = useState(def.tabs?.[0]?.id);
  // Simulated backend latency (~100ms): table skeleton on arrival.
  const tableLoading = useSimulatedLoading(`${def.collection}:${activeTab ?? ''}`);
  const [query, setQuery] = useState<TableQueryState | null>(null);

  const records = useMemo(() => {
    let rows = ctx.all(def.collection, true);
    if (def.scope) rows = rows.filter((r) => def.scope!(r, ctx));
    const tab = def.tabs?.find((t) => t.id === activeTab);
    if (tab?.filter) rows = rows.filter((r) => tab.filter!(r, ctx));
    return rows;
    // ctx.state identity changes on every store mutation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.state, activeTab, def]);

  const filters = def.filters?.(ctx);
  const filteredForStats = useMemo(() => {
    if (!query) return records.filter((r) => !r.deletedAt);
    let rows = records;
    if (filters?.length) rows = applyFilters(rows, filters, query.filters);
    if (query.search) {
      const term = query.search.toLowerCase();
      const searchable = def
        .columns(ctx)
        .filter((c) => c.searchable)
        .map((c) => c.name);
      rows = rows.filter((row) =>
        searchable.some((name) =>
          String(row[name] ?? '').toLowerCase().includes(term),
        ),
      );
    }
    return rows;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records, query, def]);

  const headerActions: ActionDef<DemoRecord>[] = [
    ...importExportActions(def, ctx),
    ...(def.listHeaderActions ?? []).map((a) => toActionDef(a, ctx)),
    ...(def.archetype === 'manage'
      ? []
      : [
          {
            name: 'create',
            label: `New ${def.modelLabel.toLowerCase()}`,
            href: `${base}/create`,
          } satisfies ActionDef<DemoRecord>,
        ]),
  ];

  const recordActions: ActionDef<DemoRecord>[] =
    def.recordActions === 'default' || !def.recordActions
      ? dedupeActions(defaultRecordActions(def, ctx))
      : mergeRecordActions(
          def.recordActions.map((a) => toActionDef(a, ctx)),
          defaultRecordActions(def, ctx)
        );

  const bulkActions: ActionDef<DemoRecord>[] =
    def.bulkActions === 'default' || !def.bulkActions
      ? dedupeActions(defaultBulkActions(def, ctx))
      : mergeBulkActions(
          def.bulkActions.map((a) => toActionDef(a, ctx, { bulk: true })),
          defaultBulkActions(def, ctx)
        );

  const tableProps = {
    isLoading: tableLoading,
    records: tableLoading ? [] : records,
    columns: def.columns(ctx),
    filters,
    // Official Products table: FiltersLayout::AboveContentCollapsible
    // (full-width query-builder panel above the content). The resource
    // def still says 'dropdown'; resources/ is outside this change's
    // scope, so the layout is corrected here — remove once the def is.
    filtersLayout:
      def.slug === 'shop/products'
        ? 'above-content-collapsible'
        : def.filtersLayout,
    deferFilters: def.deferFilters,
    defaultSort: def.defaultSort,
    headerActions: [] as ActionDef<DemoRecord>[],
    recordActions: def.recordActionsGrouped
      ? [{ label: 'Actions', icon: 'o-ellipsis-vertical' as const, actions: recordActions }]
      : recordActions,
    bulkActions,
    selectable: true,
    columnManager: true,
    contentGrid: def.contentGrid,
    striped: def.striped,
    reorderable: Boolean(def.reorderableField),
    onReorder: def.reorderableField
      ? (rows: DemoRecord[]) => {
          rows.forEach((row, index) => {
            ctx.store.update(def.collection, row.id, {
              [def.reorderableField!]: index,
            } as never);
          });
        }
      : undefined,
    recordUrl: (record: DemoRecord) =>
      def.archetype === 'manage'
        ? undefined
        : def.archetype === 'full-view'
          ? `${base}/${record.id}`
          : `${base}/${record.id}/edit`,
    onRecordUpdate: (record: DemoRecord, column: string, value: unknown) => {
      ctx.store.update(def.collection, record.id, { [column]: value } as never);
    },
    onQueryChange: setQuery,
  };

  const headerWidgets = def.headerStats ? (
    <StatsOverviewWidget stats={def.headerStats(filteredForStats, ctx)} />
  ) : undefined;

  if (def.archetype === 'manage') {
    const fields = allFields(def.form);
    return (
      <ManageRecordsPage<DemoRecord>
        heading={def.label}
        breadcrumbs={[{ label: def.label, href: base }, { label: 'List' }]}
        headerActions={headerActions}
        headerWidgets={headerWidgets}
        modelLabel={def.modelLabel}
        modelLabelPlural={def.label}
        form={(formCtx) => (
          <FormRenderer
            schema={def.form}
            data={formCtx.data}
            errors={formCtx.errors as FormErrors}
            ctx={ctx}
            operation={formCtx.record ? 'edit' : 'create'}
            onChange={formCtx.setData}
          />
        )}
        fillForm={(record) => initialData(def.form, record ?? null)}
        validate={(data, record) => {
          const errors = validateFields(fields, data, ctx, {
            collection: def.collection,
            recordId: record?.id,
            operation: record ? 'edit' : 'create',
          });
          return Object.keys(errors).length ? errors : null;
        }}
        onCreate={({ data }) => {
          saveRecord(def, ctx, data, 'create');
        }}
        onEdit={({ record, data }) => {
          if (record) saveRecord(def, ctx, data, 'edit', record);
        }}
        onDelete={({ record }) => {
          if (!record) return;
          if (def.tableDeleteBlocked) {
            ctx.toast({ title: BLOCKED_DELETE_MESSAGE, status: 'warning' });
            return;
          }
          ctx.store.remove(def.collection, record.id);
        }}
        table={{
          ...tableProps,
          recordActions: [
            ...recordActions.filter(
              (a) => !['view', 'edit', 'delete'].includes(a.name),
            ),
            ...(def.infolist
              ? [
                  {
                    name: 'view',
                    label: 'View',
                    icon: 'eye' as const,
                    color: 'gray' as const,
                    modal: { heading: `View ${def.modelLabel}`, hideSubmit: true, cancelLabel: 'Close' },
                    form: (formCtx: { record?: DemoRecord }) =>
                      formCtx.record ? (
                        <InfolistRenderer
                          schema={def.infolist!}
                          record={formCtx.record}
                          ctx={ctx}
                        />
                      ) : null,
                  } satisfies ActionDef<DemoRecord>,
                ]
              : []),
          ],
        }}
      />
    );
  }

  return (
    <ListRecordsPage<DemoRecord>
      heading={def.label}
      breadcrumbs={[{ label: def.label, href: base }, { label: 'List' }]}
      headerActions={headerActions}
      headerWidgets={headerWidgets}
      tabs={def.tabs?.map((tab) => ({
        id: tab.id,
        label: tab.label,
        icon: tab.icon,
        badge: tab.badge ? tab.badge(ctx) : undefined,
      }))}
      activeTabId={activeTab}
      onTabChange={setActiveTab}
      table={tableProps}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Create / Edit / View pages                                          */
/* ------------------------------------------------------------------ */

function saveRecord(
  def: ResourceDef,
  ctx: DemoCtx,
  rawData: FormData,
  operation: 'create' | 'edit',
  record?: DemoRecord,
): DemoRecord {
  const fields = allFields(def.form);
  let data = coerceData(fields, rawData);
  if (operation === 'create' && def.createDefaults) {
    data = { ...def.createDefaults(ctx), ...data };
  }
  if (def.beforeSave) {
    data = def.beforeSave(ctx, data, operation, record);
  }
  // Strip undefined so store defaults/validation see clean input.
  for (const key of Object.keys(data)) {
    if (data[key] === undefined) delete data[key];
  }
  const saved =
    operation === 'create'
      ? (ctx.store.create(def.collection, data as never) as unknown as DemoRecord)
      : (ctx.store.update(
          def.collection,
          record!.id,
          data as never,
        ) as unknown as DemoRecord);
  def.afterSave?.(ctx, saved, rawData, operation);
  return saved;
}

export function ResourceCreatePage(props: { def: ResourceDef; ctx: DemoCtx }) {
  return <ResourceCreatePageInner key={props.def.slug} {...props} />;
}

function ResourceCreatePageInner({
  def,
  ctx,
}: {
  def: ResourceDef;
  ctx: DemoCtx;
}) {
  const base = resourceBasePath(def);
  const schema = def.wizard
    ? {
        sections: def.wizard.flatMap((step) => step.schema.sections),
      }
    : def.form;
  const [data, setData] = useState<FormData>(() => initialData(schema));
  const [errors, setErrors] = useState<FormErrors>({});

  const submit = ({ createAnother }: { createAnother: boolean }) => {
    const fields = allFields(schema);
    const validation = validateFields(fields, data, ctx, {
      collection: def.collection,
      operation: 'create',
    });
    setErrors(validation);
    if (Object.keys(validation).length) {
      ctx.toast({ title: 'Please fix the highlighted fields.', status: 'danger' });
      return;
    }
    const saved = saveRecord(def, ctx, data, 'create');
    ctx.toast({ title: 'Created', status: 'success' });
    if (createAnother) {
      setData(initialData(schema));
      setErrors({});
    } else {
      ctx.navigate(
        def.archetype === 'full-view' ? `${base}/${saved.id}` : `${base}/${saved.id}/edit`,
      );
    }
  };

  return (
    <CreateRecordPage<DemoRecord>
      heading={`Create ${def.modelLabel}`}
      breadcrumbs={[
        { label: def.label, href: base },
        { label: 'Create' },
      ]}
      headerActions={(def.createHeaderActions ?? []).map((a) =>
        toActionDef(a, ctx),
      )}
      wizardSteps={
        def.wizard
          ? def.wizard.map((step, i) => ({
              id: `step-${i}`,
              label: step.label,
              icon: step.icon,
              description: step.description,
              content: (
                <FormRenderer
                  schema={step.schema}
                  data={data}
                  errors={errors}
                  ctx={ctx}
                  operation="create"
                  onChange={(patch) => setData((d) => ({ ...d, ...patch }))}
                />
              ),
              validate: () => {
                const validation = validateFields(
                  allFields(step.schema),
                  data,
                  ctx,
                  { collection: def.collection, operation: 'create' },
                );
                setErrors((e) => ({ ...e, ...validation }));
                return Object.keys(validation).length === 0;
              },
            }))
          : undefined
      }
      form={
        def.wizard ? undefined : (
          <FormRenderer
            schema={def.form}
            data={data}
            errors={errors}
            ctx={ctx}
            operation="create"
            onChange={(patch) => setData((d) => ({ ...d, ...patch }))}
          />
        )
      }
      onSubmit={submit}
      onCancel={() => ctx.navigate(base)}
    />
  );
}

export function ResourceEditPage(props: {
  def: ResourceDef;
  ctx: DemoCtx;
  record: DemoRecord;
}) {
  return (
    <ResourceEditPageInner
      key={`${props.def.slug}:${props.record.id}`}
      {...props}
    />
  );
}

function ResourceEditPageInner({
  def,
  ctx,
  record,
}: {
  def: ResourceDef;
  ctx: DemoCtx;
  record: DemoRecord;
}) {
  const base = resourceBasePath(def);
  const [data, setData] = useState<FormData>(() =>
    initialData(def.form, record),
  );
  const [errors, setErrors] = useState<FormErrors>({});

  const headerActions: ActionDef<DemoRecord>[] = dedupeActions([
    ...(def.editHeaderActions ?? []).map((a) => toActionDef(a, ctx)),
    ...(def.archetype === 'full-view'
      ? [
          {
            name: 'view',
            label: 'View',
            icon: 'eye' as const,
            color: 'gray' as const,
            href: `${base}/${record.id}`,
          } satisfies ActionDef<DemoRecord>,
        ]
      : []),
    realDelete(def, ctx, () => ctx.navigate(base)),
    ...(isSoftDeletable(def.collection) && record.deletedAt
      ? [
          restoreAction<DemoRecord>({
            onRun: () => { ctx.store.restore(def.collection, record.id); },
          }),
          forceDeleteAction<DemoRecord>({
            onRun: () => {
              ctx.store.forceDelete(def.collection, record.id);
              ctx.navigate(base);
            },
          }),
        ]
      : []),
  ]);

  return (
    <EditRecordPage<DemoRecord>
      heading={`Edit ${recordTitle(def, record)}`}
      breadcrumbs={[
        { label: def.label, href: base },
        { label: 'Edit' },
      ]}
      record={record}
      headerActions={headerActions}
      subNavigation={subNavigation(def, record, ctx, 'edit')}
      form={
        <>
          <FormRenderer
            schema={def.form}
            data={data}
            errors={errors}
            ctx={ctx}
            operation="edit"
            onChange={(patch) => setData((d) => ({ ...d, ...patch }))}
          />
          {def.relationManagers?.length ? (
            <div className="fi-demo-relation-managers">
              <RelationManagersNode
                managers={def.relationManagers}
                parent={record}
                ctx={ctx}
              />
            </div>
          ) : null}
        </>
      }
      onSubmit={() => {
        const validation = validateFields(allFields(def.form), data, ctx, {
          collection: def.collection,
          recordId: record.id,
          operation: 'edit',
        });
        setErrors(validation);
        if (Object.keys(validation).length) {
          ctx.toast({
            title: 'Please fix the highlighted fields.',
            status: 'danger',
          });
          return;
        }
        saveRecord(def, ctx, data, 'edit', record);
        ctx.toast({ title: 'Saved', status: 'success' });
      }}
      onCancel={() => ctx.navigate(base)}
    />
  );
}

export function ResourceViewPage(props: {
  def: ResourceDef;
  ctx: DemoCtx;
  record: DemoRecord;
}) {
  return (
    <ResourceViewPageInner
      key={`${props.def.slug}:${props.record.id}`}
      {...props}
    />
  );
}

function ResourceViewPageInner({
  def,
  ctx,
  record,
}: {
  def: ResourceDef;
  ctx: DemoCtx;
  record: DemoRecord;
}) {
  const base = resourceBasePath(def);
  // Dedupe: Projects/Posts declare Edit in viewHeaderActions and the
  // engine appends its own — first (custom) wins, one Edit total.
  const headerActions: ActionDef<DemoRecord>[] = dedupeActions([
    ...(def.viewHeaderActions ?? []).map((a) => toActionDef(a, ctx)),
    {
      name: 'edit',
      label: 'Edit',
      icon: 'pencil-square',
      href: `${base}/${record.id}/edit`,
    },
  ]);
  return (
    <ViewRecordPage<DemoRecord>
      heading={recordTitle(def, record)}
      breadcrumbs={[
        { label: def.label, href: base },
        { label: 'View' },
      ]}
      record={record}
      headerActions={headerActions}
      subNavigation={subNavigation(def, record, ctx, 'view')}
      infolist={
        def.infolist ? (
          <InfolistRenderer schema={def.infolist} record={record} ctx={ctx} />
        ) : undefined
      }
      relationManagers={
        def.relationManagers?.length ? (
          <RelationManagersNode
            managers={def.relationManagers}
            parent={record}
            ctx={ctx}
          />
        ) : undefined
      }
    />
  );
}

export function ResourceManageRelatedPage(props: {
  def: ResourceDef;
  ctx: DemoCtx;
  record: DemoRecord;
}) {
  return (
    <ResourceManageRelatedPageInner
      key={`${props.def.slug}:${props.record.id}`}
      {...props}
    />
  );
}

function ResourceManageRelatedPageInner({
  def,
  ctx,
  record,
}: {
  def: ResourceDef;
  ctx: DemoCtx;
  record: DemoRecord;
}) {
  const base = resourceBasePath(def);
  if (!def.manageRelated) return null;
  return (
    <ViewRecordPage<DemoRecord>
      heading={recordTitle(def, record)}
      breadcrumbs={[
        { label: def.label, href: base },
        { label: recordTitle(def, record), href: `${base}/${record.id}` },
        { label: def.manageRelated.label },
      ]}
      record={record}
      subNavigation={subNavigation(def, record, ctx, 'related')}
      infolist={
        <RelationManagerNode
          manager={def.manageRelated.manager}
          parent={record}
          ctx={ctx}
        />
      }
    />
  );
}

export { ActionGroup, replicateAction };
export type { ActionGroupDef };
