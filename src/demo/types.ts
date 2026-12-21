/**
 * Phase 6 — Demo resource descriptor contracts.
 *
 * Specs: 04-demo-analysis/DEMO_RESOURCE_INDEX.md, DEMO_PAGE_INDEX.md,
 * DEMO_NAVIGATION_MAP.md (DEMO-NAV-001), per-resource specs in
 * 04-demo-analysis/resources/*.md (DEMO-RESOURCE-001..015).
 *
 * One descriptor per resource drives routing, list/create/edit/view/
 * manage pages, relation managers, global search and nav badges
 * (DEMO_RESOURCE_INDEX React Guidance). Descriptors compose ONLY the
 * existing component library (tables/forms/infolists/actions/widgets/
 * panels) and the Phase 5 store — no new UI primitives are invented.
 *
 * Records are handled as `DemoRecord` (id + camelCase fields from
 * src/state/types.ts); relation display values are resolved through
 * DemoCtx helpers so column `getState` can read e.g. brand name.
 */

import type { ReactNode } from 'react';
import type { ActionDef } from '../components/actions/types';
import type { FilamentColor } from '../components/primitives/colors';
import type { IconName } from '../components/primitives/Icon';
import type { ColumnDef, FilterDef } from '../components/tables/types';
import type { StatDef } from '../components/widgets/types';
import type { AppState, CollectionName } from '../state/types';
import type { Store } from '../state/store';

export type DemoRecord = { id: string } & Record<string, unknown>;
export type Navigate = (path: string) => void;

/** Everything a descriptor callback needs: store, state snapshot, router. */
export interface DemoCtx {
  store: Store;
  state: AppState;
  navigate: Navigate;
  /** All records of a collection (soft-deleted excluded unless asked). */
  all: (collection: CollectionName, includeTrashed?: boolean) => DemoRecord[];
  get: (collection: CollectionName, id: unknown) => DemoRecord | null;
  /** Display label of a related record, e.g. rel('brands', r.brandId, 'name'). */
  rel: (collection: CollectionName, id: unknown, field?: string) => string;
  /** Toast via the notifications system (NOTIF-001). */
  toast: (input: {
    title: string;
    body?: string;
    status?: 'success' | 'warning' | 'danger' | 'info' | 'gray';
    icon?: IconName;
  }) => void;
  /** Database notification to the session user (bell). */
  notifyDb: (input: { title: string; body?: string; icon?: IconName }) => void;
}

/* ------------------------------------------------------------------ */
/* Form schema descriptors                                             */
/* ------------------------------------------------------------------ */

export type FieldKind =
  | 'text'
  | 'number'
  | 'email'
  | 'password'
  | 'url'
  | 'tel'
  | 'textarea'
  | 'rich'
  | 'markdown'
  | 'code'
  | 'select'
  | 'multiselect'
  | 'checkbox'
  | 'checkbox-list'
  | 'toggle'
  | 'toggle-buttons'
  | 'radio'
  | 'date'
  | 'datetime'
  | 'time'
  | 'color'
  | 'tags'
  | 'key-value'
  | 'slider'
  | 'file'
  | 'repeater'
  | 'builder'
  | 'hidden'
  | 'placeholder';

export interface FieldOptionDef {
  value: string;
  label: string;
  color?: FilamentColor;
  icon?: IconName;
  description?: string;
}

export interface BuilderBlockDef {
  type: string;
  label: string;
  icon?: IconName;
  fields: FieldDef[];
}

export interface FieldDef {
  /** State/record field name (camelCase, as in src/state/types.ts). */
  name: string;
  kind: FieldKind;
  label?: string;
  hiddenLabel?: boolean;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  helperText?: string;
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  prefixIcon?: IconName;
  suffixIcon?: IconName;
  /** Grid span inside its section: number of columns or 'full'. */
  span?: number | 'full';
  defaultValue?: unknown;
  /* validation (mirrors the documented rules per resource spec) */
  maxLength?: number;
  minLength?: number;
  minValue?: number;
  maxValue?: number;
  integer?: boolean;
  pattern?: RegExp;
  patternMessage?: string;
  /** Unique within the resource collection (ignore current record). */
  unique?: boolean;
  email?: boolean;
  url?: boolean;
  /** Custom rule; return an error message or null. */
  validate?: (value: unknown, data: Record<string, unknown>, ctx: DemoCtx) => string | null;
  /* options */
  options?: FieldOptionDef[] | ((ctx: DemoCtx) => FieldOptionDef[]);
  /** Relationship select: options from a collection. */
  relation?: { collection: CollectionName; labelField?: string };
  searchable?: boolean;
  multiple?: boolean;
  inline?: boolean;
  booleanOptions?: { trueLabel: string; falseLabel: string };
  /* file */
  accept?: string[];
  maxFiles?: number;
  /* repeater / builder */
  itemFields?: FieldDef[];
  itemLabel?: string;
  addLabel?: string;
  minItems?: number;
  maxItems?: number;
  blocks?: BuilderBlockDef[];
  /* visibility / reactivity */
  visibleWhen?: (data: Record<string, unknown>, operation: 'create' | 'edit') => boolean;
  /** Live derivation on change (e.g. slug from name on create only). */
  onChangeDerive?: (
    value: unknown,
    data: Record<string, unknown>,
    operation: 'create' | 'edit',
  ) => Record<string, unknown> | null;
  /** Computed display for placeholder fields. */
  content?: (data: Record<string, unknown>, ctx: DemoCtx) => ReactNode;
  rows?: number;
  step?: number;
}

/** A form section (schema Section) or a bare group of fields. */
export interface FormSectionDef {
  heading?: string;
  description?: string;
  icon?: IconName;
  collapsible?: boolean;
  collapsedByDefault?: boolean;
  columns?: number;
  /** Span in the outer form grid (e.g. 2 of 3). */
  span?: number | 'full';
  fields: FieldDef[];
  visibleWhen?: (data: Record<string, unknown>, operation: 'create' | 'edit') => boolean;
}

/** Form layout: sections, optionally arranged in an outer grid / tabs. */
export interface FormSchemaDef {
  /** Outer grid columns (default 1; Products uses 3 with spans 2/1). */
  columns?: number;
  sections: FormSectionDef[];
  /** When set, sections render inside tabs with these labels (1:1 order groups). */
  tabs?: { label: string; icon?: IconName; sectionIndexes: number[] }[];
}

export interface WizardStepDef {
  label: string;
  icon?: IconName;
  description?: string;
  schema: FormSchemaDef;
}

/* ------------------------------------------------------------------ */
/* Infolist descriptors                                                */
/* ------------------------------------------------------------------ */

export interface EntryDef {
  name: string;
  kind?: 'text' | 'badge' | 'icon' | 'image' | 'color' | 'key-value' | 'code';
  label?: string;
  placeholder?: string;
  span?: number | 'full';
  getState?: (record: DemoRecord, ctx: DemoCtx) => unknown;
  format?: (value: unknown, record: DemoRecord, ctx: DemoCtx) => ReactNode;
  color?: FilamentColor | ((value: unknown, record: DemoRecord) => FilamentColor | undefined);
  icon?: IconName | ((value: unknown, record: DemoRecord) => IconName | undefined);
  money?: string;
  date?: boolean;
  dateTime?: boolean;
  since?: boolean;
  copyable?: boolean;
  url?: (record: DemoRecord) => string | undefined;
  /** Repeatable entry: value is an array of item records. */
  repeatable?: { entries: EntryDef[]; columns?: number };
}

export interface InfolistSectionDef {
  heading?: string;
  description?: string;
  icon?: IconName;
  collapsible?: boolean;
  columns?: number;
  span?: number | 'full';
  entries: EntryDef[];
}

export interface InfolistSchemaDef {
  columns?: number;
  sections: InfolistSectionDef[];
  tabs?: { label: string; icon?: IconName; sectionIndexes: number[] }[];
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

/**
 * A documented custom action. The engine turns it into an ActionDef;
 * `form` fields render in the modal, `run` performs the mutation.
 * Returning false / throwing keeps the modal open with a failure toast.
 */
export interface DemoActionDef {
  name: string;
  label: string | ((record: DemoRecord | undefined, ctx: DemoCtx) => string);
  icon?: IconName | ((record: DemoRecord | undefined, ctx: DemoCtx) => IconName | undefined);
  color?: FilamentColor;
  variant?: 'button' | 'icon-button' | 'link' | 'badge' | 'grouped';
  outlined?: boolean;
  tooltip?: string;
  badge?: (ctx: DemoCtx) => string | number | undefined;
  keyBinding?: string;
  hidden?: (record: DemoRecord | undefined, ctx: DemoCtx) => boolean;
  disabled?: (record: DemoRecord | undefined, ctx: DemoCtx) => boolean;
  requiresConfirmation?: boolean;
  modalHeading?: string | ((record: DemoRecord | undefined) => string);
  modalDescription?: string;
  modalIcon?: IconName;
  modalWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl' | '7xl' | 'full';
  slideOver?: boolean;
  submitLabel?: string;
  form?: FieldDef[];
  fillForm?: (record: DemoRecord | undefined, ctx: DemoCtx) => Record<string, unknown>;
  href?: string | ((record: DemoRecord | undefined, ctx: DemoCtx) => string);
  openInNewTab?: boolean;
  successTitle?: string;
  run?: (
    ctx: DemoCtx,
    record: DemoRecord | undefined,
    data: Record<string, unknown>,
    selected?: DemoRecord[],
  ) => void | Promise<void>;
}

/* ------------------------------------------------------------------ */
/* Relation managers                                                   */
/* ------------------------------------------------------------------ */

export interface RelationManagerDef {
  /** Relationship name, e.g. 'comments' (DEMO-RESOURCE-* §5). */
  relationship: string;
  title: string;
  icon?: IconName;
  /** Target collection. */
  collection: CollectionName;
  /** Rows for the parent record (engine supplies ctx). */
  rows: (ctx: DemoCtx, parent: DemoRecord) => DemoRecord[];
  columns: (ctx: DemoCtx, parent: DemoRecord) => ColumnDef<DemoRecord>[];
  filters?: (ctx: DemoCtx, parent: DemoRecord) => FilterDef<DemoRecord>[];
  form?: FormSchemaDef;
  infolist?: InfolistSchemaDef;
  /** Field defaults merged into created records (FK to parent etc.). */
  createDefaults?: (ctx: DemoCtx, parent: DemoRecord) => Record<string, unknown>;
  /** Custom create/update when the relation is not a plain FK create. */
  onCreate?: (ctx: DemoCtx, parent: DemoRecord, data: Record<string, unknown>) => void;
  onUpdate?: (ctx: DemoCtx, parent: DemoRecord, record: DemoRecord, data: Record<string, unknown>) => void;
  /** After-create hook (e.g. database notification on new comment). */
  afterCreate?: (ctx: DemoCtx, parent: DemoRecord, record: DemoRecord) => void;
  canCreate?: boolean;
  canEdit?: boolean;
  canView?: boolean;
  /** false = delete blocked with the documented warning toast. */
  canDelete?: boolean;
  /** Associate/attach existing records (many-to-many / hasMany). */
  associate?: {
    label?: string;
    options: (ctx: DemoCtx, parent: DemoRecord) => FieldOptionDef[];
    run: (ctx: DemoCtx, parent: DemoRecord, targetId: string) => void;
  };
  /** Detach/dissociate instead of (or besides) delete. */
  detach?: {
    label?: string;
    run: (ctx: DemoCtx, parent: DemoRecord, record: DemoRecord) => void;
  };
  recordActions?: DemoActionDef[];
  headerActions?: DemoActionDef[];
  bulkActions?: DemoActionDef[];
  defaultSort?: { column: string; direction?: 'asc' | 'desc' };
  /** View-only manager (Departments → Employees). */
  readOnly?: boolean;
}

/* ------------------------------------------------------------------ */
/* Resource descriptor                                                 */
/* ------------------------------------------------------------------ */

export type ResourceArchetype = 'full' | 'full-view' | 'manage';

export interface ResourceTabDef {
  id: string;
  label: string;
  icon?: IconName;
  badge?: (ctx: DemoCtx) => string | number | undefined;
  /** Predicate over records; undefined = all. */
  filter?: (record: DemoRecord, ctx: DemoCtx) => boolean;
}

export interface ResourceDef {
  /** DEMO-RESOURCE-00X */
  id: string;
  slug: string; // e.g. 'shop/products' (no /admin prefix)
  collection: CollectionName;
  label: string; // plural, e.g. 'Products'
  modelLabel: string; // singular, e.g. 'Product'
  recordTitleField: string;
  archetype: ResourceArchetype;
  /** Wizard create steps (Orders, Expenses); edit uses `form`. */
  wizard?: WizardStepDef[];
  form: FormSchemaDef;
  infolist?: InfolistSchemaDef;
  columns: (ctx: DemoCtx) => ColumnDef<DemoRecord>[];
  filters?: (ctx: DemoCtx) => FilterDef<DemoRecord>[];
  filtersLayout?: 'dropdown' | 'modal' | 'above-content' | 'above-content-collapsible' | 'below-content';
  deferFilters?: boolean;
  defaultSort?: { column: string; direction?: 'asc' | 'desc' };
  tabs?: ResourceTabDef[];
  /** Header stats widget (DEMO-WIDGET-015..020) from the filtered query. */
  headerStats?: (records: DemoRecord[], ctx: DemoCtx) => StatDef[];
  /** Extra list-page header actions besides Create (import/export/custom). */
  listHeaderActions?: DemoActionDef[];
  /** Record (row) actions; engine adds Edit/View/Delete defaults when omitted. */
  recordActions?: DemoActionDef[] | 'default';
  /** Wrap record actions in an overflow ActionGroup (Products). */
  recordActionsGrouped?: boolean;
  bulkActions?: DemoActionDef[] | 'default';
  /** false = row/bulk delete blocked with warning toast (documented). */
  tableDeleteBlocked?: boolean;
  /** Header actions on create/edit/view pages (besides defaults). */
  editHeaderActions?: DemoActionDef[];
  viewHeaderActions?: DemoActionDef[];
  createHeaderActions?: DemoActionDef[];
  /** Defaults merged on create (status etc.). */
  createDefaults?: (ctx: DemoCtx) => Record<string, unknown>;
  /** Transform form data before persisting (derived totals, slug…). */
  beforeSave?: (
    ctx: DemoCtx,
    data: Record<string, unknown>,
    operation: 'create' | 'edit',
    record?: DemoRecord,
  ) => Record<string, unknown>;
  /** After create/update hook (notifications, child records…). */
  afterSave?: (
    ctx: DemoCtx,
    record: DemoRecord,
    data: Record<string, unknown>,
    operation: 'create' | 'edit',
  ) => void;
  relationManagers?: RelationManagerDef[];
  /** Manage-related-records page (Posts → Comments). */
  manageRelated?: { slug: string; label: string; manager: RelationManagerDef };
  /** Record sub-navigation (Posts View/Edit/Comments). */
  recordSubNavigation?: boolean;
  /** Global search (DEMO_RESOURCE_INDEX §3): only 5 resources. */
  globalSearch?: {
    attributes: (record: DemoRecord, ctx: DemoCtx) => string[];
    detail?: (record: DemoRecord, ctx: DemoCtx) => { label: string; value: string } | undefined;
    /** 'edit' default; Posts link to view. */
    target?: 'edit' | 'view';
  };
  /** Import/export header actions with documented columns. */
  importColumns?: string[];
  exportColumns?: string[];
  /** Reorderable table (position/sort field). */
  reorderableField?: string;
  contentGrid?: number;
  striped?: boolean;
  /** Extra predicate limiting list rows (rare). */
  scope?: (record: DemoRecord, ctx: DemoCtx) => boolean;
}

export const BLOCKED_DELETE_MESSAGE =
  "Now, now, don't be cheeky, leave some records for others to play with!";

export function recordTitle(def: ResourceDef, record: DemoRecord): string {
  const value = record[def.recordTitleField];
  return value === null || value === undefined || value === ''
    ? `#${record.id}`
    : String(value);
}

export function resourceBasePath(def: ResourceDef): string {
  return `/admin/${def.slug}`;
}
