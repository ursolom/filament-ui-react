/**
 * HR resources — DEMO-RESOURCE-009 (Employees), DEMO-RESOURCE-010
 * (Departments), DEMO-RESOURCE-011 (Leave Requests), DEMO-RESOURCE-012
 * (Expenses), in that order (nav sort 0–3 in the HR group).
 *
 * Specs: 04-demo-analysis/resources/hr-{employees,departments,
 * leave-requests,expenses}.md. Descriptor API only (src/demo/types.ts);
 * enum labels/colors/icons come from src/state/enums.ts, never redeclared.
 *
 * TODO-VERIFY (descriptor API gaps, not invented behaviour):
 * - Departments row highlighting (over headcount limit → danger tint,
 *   DEMO-RESOURCE-010 §4) has no row-class hook in ResourceDef.
 * - Phone mask `(999) 999-9999`, skills checkbox-list `columns(5)`,
 *   key-value Property/Value labels + reorderable rows, repeater table
 *   layout/column widths, and hiding the slide-over submit button
 *   (view_profile) have no FieldDef/DemoActionDef props.
 * - Whether blocked table deletes show a confirmation first is UNVERIFIED
 *   in the specs; they toast the documented warning immediately.
 * - Leave record title attribute is not set in source (INFERRED generated
 *   from model/id); `id` is used here.
 * - New leave request DB default status is UNVERIFIED (expected pending);
 *   `pending` is forced on create. Hidden salary/hourly_rate dehydration
 *   is likewise UNVERIFIED; both persist as numbers (state type).
 */

import type { ColumnDef, FilterDef } from '../../components/tables/types';
import {
  CURRENCY_CODE,
  EMPLOYMENT_TYPE,
  EXPENSE_CATEGORY,
  EXPENSE_STATUS,
  LEAVE_STATUS,
  LEAVE_TYPE,
  enumLabel,
  enumOption,
  type EnumOption,
} from '../../state/enums';
import {
  BLOCKED_DELETE_MESSAGE,
  type DemoActionDef,
  type DemoCtx,
  type DemoRecord,
  type FieldDef,
  type FieldOptionDef,
  type FormSchemaDef,
  type ResourceDef,
} from '../types';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

/** Heroicon component name ('Sparkles') → icon name ('o-sparkles'). */
function iconName(pascal: string): string {
  const kebab = pascal
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([a-zA-Z])(\d)/g, '$1-$2')
    .toLowerCase();
  return `o-${kebab}`;
}

/** Enum options → field options {value,label,color,icon}. */
function enumOptions(options: readonly EnumOption[]): FieldOptionDef[] {
  return options.map((o) => ({
    value: o.value,
    label: o.label,
    color: o.color,
    icon: o.icon ? iconName(o.icon) : undefined,
  }));
}

/** Badge column/entry colour+icon resolvers from an enum. */
function enumBadge(options: readonly EnumOption[]) {
  return {
    color: (value: unknown) =>
      enumOption(options, typeof value === 'string' ? value : undefined)?.color,
    icon: (value: unknown) => {
      const icon = enumOption(
        options,
        typeof value === 'string' ? value : undefined,
      )?.icon;
      return icon ? iconName(icon) : undefined;
    },
    formatState: (value: unknown) =>
      enumLabel(options, typeof value === 'string' ? value : undefined),
  };
}

function badgeColumn(
  name: string,
  label: string,
  options: readonly EnumOption[],
  extra: Partial<ColumnDef<DemoRecord>> = {},
): ColumnDef<DemoRecord> {
  const badge = enumBadge(options);
  return {
    name,
    label,
    badge: true,
    color: badge.color,
    icon: badge.icon,
    formatState: badge.formatState,
    ...extra,
  };
}

const num = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : 0;

const str = (value: unknown): string =>
  value === null || value === undefined ? '' : String(value);

const today = (): string => new Date().toISOString().slice(0, 10);
const nowIso = (): string => new Date().toISOString();
const round2 = (value: number): number => Math.round(value * 100) / 100;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Row/bulk delete blocked with the documented warning toast (all four). */
function blockedDeleteAction(): DemoActionDef {
  return {
    name: 'delete',
    label: 'Delete',
    icon: 'trash',
    color: 'danger',
    run: (ctx) => {
      ctx.toast({ title: BLOCKED_DELETE_MESSAGE, status: 'warning' });
    },
  };
}

function editLinkAction(slug: string): DemoActionDef {
  return {
    name: 'edit',
    label: 'Edit',
    icon: 'pencil-square',
    href: (record) => `/admin/${slug}/${record?.id}/edit`,
  };
}

function viewLinkAction(slug: string): DemoActionDef {
  return {
    name: 'view',
    label: 'View',
    icon: 'eye',
    href: (record) => `/admin/${slug}/${record?.id}`,
  };
}

/** Scalar-or-array filter predicate (select filters). */
function matchesValue(recordValue: unknown, filterValue: unknown): boolean {
  if (filterValue === null || filterValue === undefined || filterValue === '') {
    return true;
  }
  const values = Array.isArray(filterValue) ? filterValue : [filterValue];
  return values.some((v) => String(v) === String(recordValue));
}

/* ================================================================== */
/* DEMO-RESOURCE-009 — HR / Employees                                  */
/* ================================================================== */

const SKILLS = [
  'PHP',
  'Laravel',
  'JavaScript',
  'TypeScript',
  'React',
  'Vue.js',
  'Python',
  'SQL',
  'Docker',
  'AWS',
];

const employeeForm: FormSchemaDef = {
  sections: [
    {
      heading: 'Personal',
      icon: 'o-user',
      columns: 2,
      fields: [
        { name: 'name', kind: 'text', label: 'Name', required: true, maxLength: 255 },
        {
          name: 'email',
          kind: 'email',
          label: 'Email',
          required: true,
          email: true,
          maxLength: 255,
          unique: true,
        },
        // TODO-VERIFY: input mask `(999) 999-9999` has no FieldDef prop.
        { name: 'phone', kind: 'tel', label: 'Phone', maxLength: 255 },
        {
          name: 'dateOfBirth',
          kind: 'date',
          label: 'Date of birth',
          validate: (value) =>
            value && String(value) > today()
              ? 'The date of birth must be a date before or equal to today.'
              : null,
        },
        {
          name: 'teamColor',
          kind: 'color',
          label: 'Team color',
          pattern: /^#[0-9a-fA-F]{6}$/,
          patternMessage: 'The team color must be a hex color.',
        },
        {
          // TODO-VERIFY: checkbox-list columns(5) has no FieldDef prop.
          name: 'skills',
          kind: 'checkbox-list',
          label: 'Skills',
          span: 'full',
          options: SKILLS.map((skill) => ({ value: skill, label: skill })),
        },
      ],
    },
    {
      heading: 'Employment',
      icon: 'o-briefcase',
      columns: 2,
      fields: [
        {
          name: 'departmentId',
          kind: 'select',
          label: 'Department',
          relation: { collection: 'departments', labelField: 'name' },
          searchable: true,
        },
        { name: 'jobTitle', kind: 'text', label: 'Job title', required: true, maxLength: 255 },
        {
          name: 'employmentType',
          kind: 'toggle-buttons',
          label: 'Employment type',
          required: true,
          inline: true,
          span: 'full',
          defaultValue: 'full_time',
          options: enumOptions(EMPLOYMENT_TYPE),
        },
        { name: 'hireDate', kind: 'date', label: 'Hire date', required: true },
        {
          name: 'salary',
          kind: 'number',
          label: 'Salary',
          prefix: '$',
          minValue: 0,
          maxValue: 99999999.99,
          visibleWhen: (data) =>
            data.employmentType === 'full_time' || data.employmentType === 'part_time',
        },
        {
          name: 'hourlyRate',
          kind: 'number',
          label: 'Hourly rate',
          prefix: '$',
          minValue: 0,
          maxValue: 999999.99,
          visibleWhen: (data) =>
            data.employmentType === 'contractor' || data.employmentType === 'intern',
        },
        // columnStart(1) in source (starts a new row) — no FieldDef prop.
        { name: 'isActive', kind: 'toggle', label: 'Active', defaultValue: true },
      ],
    },
    {
      heading: 'Documents & Metadata',
      icon: 'o-document-text',
      fields: [
        // TODO-VERIFY: key label "Property" / value label "Value" and
        // reorderable rows have no FieldDef props. No upload field (§3).
        { name: 'metadata', kind: 'key-value', label: 'Metadata', span: 'full' },
      ],
    },
  ],
  tabs: [
    { label: 'Personal', icon: 'o-user', sectionIndexes: [0] },
    { label: 'Employment', icon: 'o-briefcase', sectionIndexes: [1] },
    { label: 'Documents & Metadata', icon: 'o-document-text', sectionIndexes: [2] },
  ],
};

/** Read-only profile slide-over (no submit in source — see header note). */
function viewProfileAction(): DemoActionDef {
  const entry = (
    name: string,
    label: string,
    format?: (record: DemoRecord, ctx: DemoCtx) => string,
  ): FieldDef => ({
    name,
    kind: 'placeholder',
    label,
    content: (data, ctx) => {
      const record = data as DemoRecord;
      const value = format ? format(record, ctx) : str(record[name]);
      return value === '' ? '—' : value;
    },
  });
  const typeBadge = enumBadge(EMPLOYMENT_TYPE);
  return {
    name: 'view_profile',
    label: 'View profile',
    icon: 'o-eye',
    color: 'gray',
    slideOver: true,
    fillForm: (record) => ({ ...(record ?? {}) }),
    form: [
      entry('name', 'Name'),
      entry('email', 'Email'),
      entry('phone', 'Phone'),
      entry(
        'departmentId',
        'Department',
        (record, ctx) => ctx.rel('departments', record.departmentId, 'name') || 'No department',
      ),
      entry('jobTitle', 'Job title'),
      entry('employmentType', 'Employment type', (record) =>
        String(typeBadge.formatState(record.employmentType)),
      ),
      entry('salary', 'Salary', (record) => `$${num(record.salary).toFixed(2)}`),
      entry('hireDate', 'Hire date'),
      // Label generated "Is active" (INFERRED in spec §4).
      entry('isActive', 'Is active', (record) => (record.isActive ? 'Yes' : 'No')),
    ],
  };
}

function changeDepartmentField(): FieldDef {
  return {
    name: 'departmentId',
    kind: 'select',
    label: 'Department',
    required: true,
    relation: { collection: 'departments', labelField: 'name' },
    searchable: true,
  };
}

const employeesResource: ResourceDef = {
  id: 'DEMO-RESOURCE-009',
  slug: 'hr/employees',
  collection: 'employees',
  label: 'Employees',
  modelLabel: 'Employee',
  recordTitleField: 'name',
  archetype: 'full',
  form: employeeForm,
  columns: (ctx) => [
    { name: 'name', label: 'Name', sortable: true, searchable: true },
    { name: 'email', label: 'Email', sortable: true, searchable: true, copyable: true },
    {
      name: 'departmentId',
      label: 'Department name',
      sortable: true,
      searchable: true,
      toggleable: true,
      placeholder: 'No department',
      getState: (record) => ctx.rel('departments', record.departmentId, 'name') || null,
    },
    { name: 'jobTitle', label: 'Job title', sortable: true, searchable: true, toggleable: true },
    badgeColumn('employmentType', 'Employment type', EMPLOYMENT_TYPE),
    {
      name: 'salary',
      label: 'Salary',
      money: 'usd',
      alignment: 'end',
      sortable: true,
      toggleable: true,
    },
    {
      name: 'teamColor',
      kind: 'color',
      label: 'Team color',
      toggleable: true,
      toggledHiddenByDefault: true,
    },
    { name: 'hireDate', label: 'Hire date', date: true, sortable: true, toggleable: true },
    { name: 'isActive', kind: 'icon', label: 'Active', boolean: true, sortable: true },
  ],
  filters: (ctx): FilterDef<DemoRecord>[] => [
    {
      name: 'employmentType',
      kind: 'select',
      label: 'Employment type',
      options: EMPLOYMENT_TYPE.map((o) => ({ value: o.value, label: o.label })),
      apply: (record, value) => matchesValue(record.employmentType, value),
    },
    {
      name: 'departmentId',
      kind: 'select',
      label: 'Department',
      searchable: true,
      options: ctx
        .all('departments')
        .map((d) => ({ value: d.id, label: str(d.name) })),
      apply: (record, value) => matchesValue(record.departmentId, value),
    },
    {
      name: 'isActive',
      kind: 'ternary',
      label: 'Active',
      apply: (record, value) => {
        if (value === null || value === undefined || value === '') return true;
        const wanted = value === true || value === 'true' || value === '1' || value === 1;
        return Boolean(record.isActive) === wanted;
      },
    },
    { name: 'trashed', kind: 'trashed', label: 'Trashed' },
  ],
  defaultSort: { column: 'name', direction: 'asc' },
  tabs: [
    {
      id: 'all',
      label: 'All',
      badge: (ctx) => ctx.all('employees').length,
    },
    {
      id: 'active',
      label: 'Active',
      badge: (ctx) => ctx.all('employees').filter((e) => e.isActive).length,
      filter: (record) => Boolean(record.isActive),
    },
    {
      id: 'inactive',
      label: 'Inactive',
      badge: (ctx) => ctx.all('employees').filter((e) => !e.isActive).length,
      filter: (record) => !record.isActive,
    },
  ],
  // EmployeeStats (§6), bound to the filtered query.
  headerStats: (records) => {
    const salaries = records
      .map((r) => r.salary)
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    const avgSalary = salaries.length
      ? Math.round(salaries.reduce((sum, v) => sum + v, 0) / salaries.length)
      : 0;
    const tenures = records
      .map((r) => Date.parse(str(r.hireDate)))
      .filter((t) => Number.isFinite(t))
      .map((t) => (Date.now() - t) / 86400000 / 365.25);
    const avgTenure = tenures.length
      ? tenures.reduce((sum, v) => sum + v, 0) / tenures.length
      : 0;
    return [
      { label: 'Total Employees', value: records.length },
      {
        label: 'Active Employees',
        value: records.filter((r) => r.isActive).length,
        color: 'success',
      },
      { label: 'Avg Salary', value: `$${avgSalary.toLocaleString('en-US')}`, color: 'info' },
      { label: 'Avg Tenure', value: `${avgTenure.toFixed(1)} years`, color: 'warning' },
    ];
  },
  listHeaderActions: [
    {
      name: 'leave_requests',
      label: 'Leave requests',
      icon: 'o-calendar',
      color: 'gray',
      href: '/admin/hr/leave-requests',
      // Badge = pending leave count, badge color warning (§2). DemoActionDef
      // has no badge-color prop; the count itself is exact.
      badge: (ctx) =>
        ctx.all('leaveRequests').filter((r) => r.status === 'pending').length,
    },
  ],
  recordActions: [
    viewProfileAction(),
    editLinkAction('hr/employees'),
    {
      name: 'toggle_active',
      label: (record) => (record?.isActive ? 'Deactivate' : 'Activate'),
      icon: (record) => (record?.isActive ? 'o-x-mark' : 'o-check'),
      color: undefined,
      requiresConfirmation: true,
      run: (ctx, record) => {
        if (!record) return;
        // Color is danger/success by state; DemoActionDef color is static,
        // so it is omitted rather than fixed to one state.
        ctx.store.update('employees', record.id, { isActive: !record.isActive });
      },
    },
    {
      name: 'change_department',
      label: 'Change department',
      icon: 'o-building-office-2',
      color: 'gray',
      modalWidth: 'md',
      submitLabel: 'Save',
      form: [changeDepartmentField()],
      fillForm: (record) => ({ departmentId: record?.departmentId ?? '' }),
      run: (ctx, record, data) => {
        if (!record) return;
        ctx.store.update('employees', record.id, {
          departmentId: str(data.departmentId),
        });
      },
    },
    blockedDeleteAction(),
  ],
  recordActionsGrouped: true,
  bulkActions: [
    {
      name: 'change_department',
      label: 'Change department',
      icon: 'o-building-office-2',
      color: 'gray',
      modalWidth: 'md',
      submitLabel: 'Save',
      form: [changeDepartmentField()],
      run: (ctx, _record, data, selected) => {
        for (const employee of selected ?? []) {
          ctx.store.update('employees', employee.id, {
            departmentId: str(data.departmentId),
          });
        }
      },
    },
    {
      name: 'toggle_active',
      label: 'Toggle active',
      icon: 'o-power',
      color: 'warning',
      form: [
        {
          name: 'isActive',
          kind: 'toggle-buttons',
          required: true,
          inline: true,
          options: [
            { value: '1', label: 'Active' },
            { value: '0', label: 'Inactive' },
          ],
        },
      ],
      run: (ctx, _record, data, selected) => {
        const isActive = data.isActive === '1' || data.isActive === 1 || data.isActive === true;
        for (const employee of selected ?? []) {
          ctx.store.update('employees', employee.id, { isActive });
        }
      },
    },
    blockedDeleteAction(),
  ],
  tableDeleteBlocked: true,
  createDefaults: () => ({
    employmentType: 'full_time',
    hireDate: today(),
    isActive: true,
    departmentId: '',
    phone: '',
    dateOfBirth: '',
    teamColor: '',
    salary: 0,
    hourlyRate: 0,
    skills: [],
    metadata: {},
  }),
  beforeSave: (_ctx, data) => ({
    ...data,
    departmentId: str(data.departmentId),
    phone: str(data.phone),
    dateOfBirth: str(data.dateOfBirth),
    teamColor: str(data.teamColor),
    salary: num(data.salary),
    hourlyRate: num(data.hourlyRate),
    skills: Array.isArray(data.skills) ? data.skills : [],
    metadata:
      data.metadata && typeof data.metadata === 'object' ? data.metadata : {},
  }),
  relationManagers: [
    {
      relationship: 'timesheets',
      title: 'Timesheets',
      collection: 'timesheets',
      readOnly: true,
      canCreate: false,
      canEdit: false,
      canView: false,
      canDelete: false,
      rows: (ctx, parent) =>
        ctx.all('timesheets').filter((t) => t.employeeId === parent.id),
      columns: (ctx) => [
        {
          name: 'projectId',
          label: 'Project name',
          sortable: true,
          getState: (record) => ctx.rel('projects', record.projectId, 'name'),
        },
        { name: 'date', label: 'Date', date: true, sortable: true },
        {
          name: 'hours',
          label: 'Hours',
          alignment: 'end',
          sortable: true,
          formatState: (value) => num(value).toFixed(1),
        },
        { name: 'isBillable', kind: 'icon', label: 'Billable', boolean: true },
        {
          name: 'totalCost',
          label: 'Total cost',
          money: 'usd',
          alignment: 'end',
          sortable: true,
        },
      ],
      defaultSort: { column: 'date', direction: 'desc' },
    },
    {
      relationship: 'leaveRequests',
      title: 'Leave Requests',
      collection: 'leaveRequests',
      readOnly: true,
      canCreate: false,
      canEdit: false,
      canView: false,
      canDelete: false,
      rows: (ctx, parent) =>
        ctx.all('leaveRequests').filter((r) => r.employeeId === parent.id),
      columns: () => [
        badgeColumn('type', 'Type', LEAVE_TYPE),
        badgeColumn('status', 'Status', LEAVE_STATUS),
        { name: 'startDate', label: 'Start date', date: true, sortable: true },
        { name: 'endDate', label: 'End date', date: true, sortable: true },
        {
          name: 'daysRequested',
          label: 'Days requested',
          alignment: 'end',
          sortable: true,
          formatState: (value) => num(value).toFixed(1),
        },
      ],
      defaultSort: { column: 'startDate', direction: 'desc' },
    },
  ],
  globalSearch: {
    attributes: (record) => [str(record.name), str(record.email), str(record.jobTitle)],
    detail: (record, ctx) => ({
      label: 'Department',
      value: ctx.rel('departments', record.departmentId, 'name'),
    }),
  },
};

/* ================================================================== */
/* DEMO-RESOURCE-010 — HR / Departments (manage)                       */
/* ================================================================== */

const departmentForm: FormSchemaDef = {
  // One section only: no outer grid columns (columns: 2 here made
  // the section occupy half the manage modal, leaving an empty
  // half). The section itself lays its fields out in 2 columns.
  sections: [
    {
      columns: 2,
      fields: [
        {
          name: 'name',
          kind: 'text',
          label: 'Name',
          required: true,
          maxLength: 255,
          // live(onBlur), create-only slug auto-fill (§3).
          onChangeDerive: (value, _data, operation) =>
            operation === 'create' ? { slug: slugify(str(value)) } : null,
        },
        {
          name: 'slug',
          kind: 'text',
          label: 'Slug',
          required: true,
          disabled: true,
          maxLength: 255,
          unique: true,
        },
        {
          name: 'parentId',
          kind: 'select',
          label: 'Parent department',
          span: 'full',
          searchable: true,
          // Top-level departments only (whereNull(parent_id), §3).
          options: (ctx) =>
            ctx
              .all('departments')
              .filter((d) => !d.parentId)
              .map((d) => ({ value: d.id, label: str(d.name) })),
        },
        {
          name: 'description',
          kind: 'textarea',
          label: 'Description',
          rows: 3,
          maxLength: 65535,
          span: 'full',
        },
        {
          name: 'budget',
          kind: 'number',
          label: 'Budget',
          required: true,
          prefix: '$',
          minValue: 0,
          maxValue: 9999999999.99,
          defaultValue: 0,
        },
        {
          name: 'headcountLimit',
          kind: 'number',
          label: 'Headcount limit',
          required: true,
          integer: true,
          minValue: 0,
          maxValue: 2147483647,
          defaultValue: 0,
        },
        // No format constraint set (contrast employee hex()).
        { name: 'color', kind: 'color', label: 'Color' },
        { name: 'isActive', kind: 'toggle', label: 'Active', defaultValue: true },
      ],
    },
  ],
};

const departmentsResource: ResourceDef = {
  id: 'DEMO-RESOURCE-010',
  slug: 'hr/departments',
  collection: 'departments',
  label: 'Departments',
  modelLabel: 'Department',
  recordTitleField: 'name',
  archetype: 'manage',
  form: departmentForm,
  columns: (ctx) => [
    { name: 'name', label: 'Name', sortable: true, searchable: true },
    {
      name: 'parentId',
      label: 'Parent name',
      toggleable: true,
      placeholder: 'Top level',
      getState: (record) => ctx.rel('departments', record.parentId, 'name') || null,
    },
    {
      name: 'employeesCount',
      label: 'Headcount',
      alignment: 'end',
      getState: (record) =>
        ctx.all('employees').filter((e) => e.departmentId === record.id).length,
    },
    { name: 'budget', label: 'Budget', money: 'usd', alignment: 'end', sortable: true },
    { name: 'color', kind: 'color', label: 'Color', toggleable: true },
    { name: 'isActive', kind: 'icon', label: 'Active', boolean: true },
  ],
  // No filters (§4). Over-headcount danger row tint: see header TODO.
  defaultSort: { column: 'name', direction: 'asc' },
  recordActions: [
    {
      // Edit is a modal on the manage page (§2), same form as create.
      name: 'edit',
      label: 'Edit',
      icon: 'pencil-square',
      form: departmentForm.sections.flatMap((section) => section.fields),
      fillForm: (record) => ({ ...(record ?? {}) }),
      run: (ctx, record, data) => {
        if (!record) return;
        ctx.store.update('departments', record.id, {
          name: str(data.name),
          slug: str(data.slug) || str(record.slug),
          parentId: data.parentId ? str(data.parentId) : null,
          description: data.description ? str(data.description) : null,
          budget: num(data.budget),
          headcountLimit: Math.trunc(num(data.headcountLimit)),
          color: str(data.color),
          isActive: Boolean(data.isActive),
        });
      },
    },
    {
      name: 'adjust_budget',
      label: 'Adjust budget',
      icon: 'o-banknotes',
      color: 'success',
      modalWidth: 'sm', // Width::ExtraSmall — closest descriptor width.
      submitLabel: 'Save',
      form: [
        {
          name: 'budget',
          kind: 'number',
          label: 'Budget',
          required: true,
          prefix: '$',
          minValue: 0,
          maxValue: 9999999999.99,
        },
      ],
      fillForm: (record) => ({ budget: record?.budget ?? 0 }),
      run: (ctx, record, data) => {
        if (!record) return;
        ctx.store.update('departments', record.id, { budget: num(data.budget) });
      },
    },
    {
      // Instant flip, no confirmation (contrast employees, §4).
      name: 'toggle_active',
      label: (record) => (record?.isActive ? 'Deactivate' : 'Activate'),
      icon: (record) => (record?.isActive ? 'o-x-mark' : 'o-check'),
      run: (ctx, record) => {
        if (!record) return;
        ctx.store.update('departments', record.id, { isActive: !record.isActive });
      },
    },
    {
      name: 'replicate',
      label: 'Replicate',
      icon: 'o-document-duplicate',
      requiresConfirmation: true,
      run: (ctx, record) => {
        if (!record) return;
        const suffix = Math.random().toString(36).slice(2, 7).padEnd(5, '0');
        ctx.store.create('departments', {
          parentId: record.parentId ? str(record.parentId) : null,
          name: str(record.name),
          slug: `${slugify(str(record.name))}-${suffix}`,
          description: record.description ? str(record.description) : null,
          budget: num(record.budget),
          headcountLimit: Math.trunc(num(record.headcountLimit)),
          color: str(record.color),
          isActive: Boolean(record.isActive),
        });
      },
    },
    blockedDeleteAction(),
  ],
  recordActionsGrouped: true,
  bulkActions: [blockedDeleteAction()],
  tableDeleteBlocked: true,
  createDefaults: () => ({ budget: 0, headcountLimit: 0, isActive: true, parentId: null }),
  beforeSave: (_ctx, data, operation) => ({
    ...data,
    slug:
      operation === 'create' && !data.slug ? slugify(str(data.name)) : str(data.slug),
    parentId: data.parentId ? str(data.parentId) : null,
    description: data.description ? str(data.description) : null,
    budget: num(data.budget),
    headcountLimit: Math.trunc(num(data.headcountLimit)),
    color: str(data.color),
  }),
  relationManagers: [
    {
      // Defined in source but unreachable on a ManageRecords page (§5);
      // included readOnly per task — a faithful engine does not surface it.
      relationship: 'employees',
      title: 'Employees',
      collection: 'employees',
      readOnly: true,
      canCreate: false,
      canEdit: false,
      canView: false,
      canDelete: false,
      rows: (ctx, parent) =>
        ctx.all('employees').filter((e) => e.departmentId === parent.id),
      columns: () => [
        { name: 'name', label: 'Name', searchable: true, sortable: true },
        { name: 'email', label: 'Email', searchable: true, copyable: true },
        { name: 'jobTitle', label: 'Job title', sortable: true, toggleable: true },
        badgeColumn('employmentType', 'Employment type', EMPLOYMENT_TYPE),
        { name: 'isActive', kind: 'icon', label: 'Active', boolean: true },
      ],
      defaultSort: { column: 'name', direction: 'asc' },
    },
  ],
};

/* ================================================================== */
/* DEMO-RESOURCE-011 — HR / Leave Requests (full-view)                 */
/* ================================================================== */

/** Inclusive day count floored at 0.5 (§3.1); times do not affect it. */
function computeDays(start: unknown, end: unknown): number | null {
  const startMs = Date.parse(str(start));
  const endMs = Date.parse(str(end));
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) return null;
  const diffDays = Math.round((endMs - startMs) / 86400000);
  return Math.max(0.5, diffDays + 1);
}

function leaveApproveAction(): DemoActionDef {
  return {
    name: 'approve',
    label: 'Approve',
    icon: 'o-check',
    color: 'success',
    requiresConfirmation: true,
    hidden: (record) => record?.status !== 'pending',
    run: (ctx, record) => {
      if (!record) return;
      ctx.store.update('leaveRequests', record.id, {
        status: 'approved',
        reviewedAt: nowIso(),
      });
      ctx.toast({ title: 'Leave request approved', status: 'success' });
    },
  };
}

function leaveRejectAction(): DemoActionDef {
  return {
    name: 'reject',
    label: 'Reject',
    icon: 'o-x-mark',
    color: 'danger',
    modalWidth: 'md',
    submitLabel: 'Reject',
    hidden: (record) => record?.status !== 'pending',
    form: [
      {
        name: 'reviewerNotes',
        kind: 'textarea',
        label: 'Reason for rejection',
        required: true,
      },
    ],
    run: (ctx, record, data) => {
      if (!record) return;
      ctx.store.update('leaveRequests', record.id, {
        status: 'rejected',
        reviewerNotes: str(data.reviewerNotes),
        reviewedAt: nowIso(),
      });
      ctx.toast({ title: 'Leave request rejected', status: 'danger' });
    },
  };
}

const leaveRequestsResource: ResourceDef = {
  id: 'DEMO-RESOURCE-011',
  slug: 'hr/leave-requests',
  collection: 'leaveRequests',
  label: 'Leave Requests',
  modelLabel: 'Leave Request',
  // TODO-VERIFY: record title attribute not set in source (§1).
  recordTitleField: 'id',
  archetype: 'full-view',
  form: {
    sections: [
      {
        heading: 'Leave Details',
        columns: 2,
        span: 'full',
        fields: [
          {
            name: 'employeeId',
            kind: 'select',
            label: 'Employee',
            required: true,
            relation: { collection: 'employees', labelField: 'name' },
            searchable: true,
          },
          {
            name: 'type',
            kind: 'toggle-buttons',
            label: 'Type',
            required: true,
            inline: true,
            span: 'full',
            options: enumOptions(LEAVE_TYPE),
          },
          {
            name: 'startDate',
            kind: 'date',
            label: 'Start date',
            required: true,
            onChangeDerive: (value, data) => {
              const days = computeDays(value, data.endDate);
              return days === null ? null : { daysRequested: days };
            },
          },
          {
            name: 'endDate',
            kind: 'date',
            label: 'End date',
            required: true,
            validate: (value, data) =>
              value && data.startDate && String(value) < String(data.startDate)
                ? 'The end date must be a date after or equal to start date.'
                : null,
            onChangeDerive: (value, data) => {
              const days = computeDays(data.startDate, value);
              return days === null ? null : { daysRequested: days };
            },
          },
          { name: 'startTime', kind: 'time', label: 'Start time (half days)' },
          { name: 'endTime', kind: 'time', label: 'End time (half days)' },
          {
            name: 'daysRequested',
            kind: 'number',
            label: 'Days requested',
            required: true,
            step: 0.5,
            minValue: 0,
            maxValue: 999.9,
            disabled: true,
          },
          {
            name: 'reason',
            kind: 'textarea',
            label: 'Reason',
            required: true,
            maxLength: 65535,
            span: 'full',
          },
        ],
      },
      {
        heading: 'Review',
        columns: 2,
        span: 'full',
        visibleWhen: (_data, operation) => operation === 'edit',
        fields: [
          {
            name: 'notice',
            kind: 'placeholder',
            label: 'Notice',
            span: 'full',
            content: () =>
              "Note: Approving this request will deduct days from the employee's leave balance.",
          },
          {
            name: 'status',
            kind: 'toggle-buttons',
            label: 'Status',
            required: true,
            inline: true,
            span: 'full',
            options: enumOptions(LEAVE_STATUS),
          },
          {
            name: 'approverId',
            kind: 'select',
            label: 'Approver',
            relation: { collection: 'employees', labelField: 'name' },
            searchable: true,
          },
          {
            name: 'reviewerNotes',
            kind: 'textarea',
            label: 'Reviewer notes',
            maxLength: 65535,
          },
        ],
      },
    ],
  },
  infolist: {
    sections: [
      {
        heading: 'Leave Details',
        columns: 3,
        span: 'full',
        entries: [
          {
            name: 'employeeId',
            label: 'Employee',
            getState: (record, ctx) => ctx.rel('employees', record.employeeId, 'name'),
          },
          {
            name: 'type',
            label: 'Type',
            kind: 'badge',
            color: enumBadge(LEAVE_TYPE).color,
            icon: enumBadge(LEAVE_TYPE).icon,
            format: (value) => enumLabel(LEAVE_TYPE, str(value) as never),
          },
          {
            name: 'status',
            label: 'Status',
            kind: 'badge',
            color: enumBadge(LEAVE_STATUS).color,
            icon: enumBadge(LEAVE_STATUS).icon,
            format: (value) => enumLabel(LEAVE_STATUS, str(value) as never),
          },
          { name: 'startDate', label: 'Start date', date: true },
          { name: 'endDate', label: 'End date', date: true },
          {
            name: 'daysRequested',
            label: 'Days requested',
            format: (value) => `${num(value)} days`,
          },
          {
            name: 'startTime',
            label: 'Start time (half days)',
            placeholder: 'N/A',
            format: (value) => (value ? str(value).slice(0, 5) : 'N/A'),
          },
          {
            name: 'endTime',
            label: 'End time (half days)',
            placeholder: 'N/A',
            format: (value) => (value ? str(value).slice(0, 5) : 'N/A'),
          },
          { name: 'reason', label: 'Reason', span: 'full' },
        ],
      },
      {
        heading: 'Review',
        columns: 2,
        span: 'full',
        entries: [
          {
            name: 'approverId',
            label: 'Approver',
            placeholder: 'Not yet assigned',
            getState: (record, ctx) =>
              ctx.rel('employees', record.approverId, 'name') || null,
          },
          {
            name: 'reviewedAt',
            label: 'Reviewed at',
            dateTime: true,
            placeholder: 'Not yet reviewed',
          },
          {
            name: 'reviewerNotes',
            label: 'Reviewer notes',
            placeholder: 'No notes',
            span: 'full',
          },
        ],
      },
    ],
  },
  columns: (ctx) => [
    {
      name: 'employeeId',
      label: 'Employee name',
      sortable: true,
      searchable: true,
      getState: (record) => ctx.rel('employees', record.employeeId, 'name'),
    },
    badgeColumn('type', 'Type', LEAVE_TYPE),
    {
      // Inline SelectColumn: any transition, no reviewed_at/toast (§4).
      name: 'status',
      kind: 'select',
      label: 'Status',
      selectOptions: LEAVE_STATUS.map((o) => ({ value: o.value, label: o.label })),
      onUpdate: (record, value) => {
        if (typeof value !== 'string' || value === '') return;
        ctx.store.update('leaveRequests', record.id, {
          status: value as (typeof LEAVE_STATUS)[number]['value'],
        });
      },
    },
    { name: 'startDate', label: 'Start date', date: true, sortable: true },
    { name: 'endDate', label: 'End date', date: true, sortable: true },
    {
      name: 'daysRequested',
      label: 'Days requested',
      alignment: 'end',
      sortable: true,
      formatState: (value) => num(value).toFixed(1),
      summaries: [{ kind: 'sum', label: 'Sum' }],
    },
    {
      name: 'approverId',
      label: 'Approver name',
      toggleable: true,
      toggledHiddenByDefault: true,
      placeholder: 'Not assigned',
      getState: (record) => ctx.rel('employees', record.approverId, 'name') || null,
    },
  ],
  // No filters — status filtering is via tabs (§4).
  defaultSort: { column: 'startDate', direction: 'desc' },
  tabs: [
    { id: 'all', label: 'All', badge: (ctx) => ctx.all('leaveRequests').length },
    ...LEAVE_STATUS.map((status) => ({
      id: status.value,
      label: status.label,
      badge: (ctx: DemoCtx) =>
        ctx.all('leaveRequests').filter((r) => r.status === status.value).length,
      filter: (record: DemoRecord) => record.status === status.value,
    })),
  ],
  recordActions: [
    leaveApproveAction(),
    leaveRejectAction(),
    viewLinkAction('hr/leave-requests'),
    editLinkAction('hr/leave-requests'),
    blockedDeleteAction(),
  ],
  recordActionsGrouped: true,
  bulkActions: [
    {
      // Bulk approve/reject: pending only, silently skip others, no toast.
      name: 'approve',
      label: 'Approve',
      icon: 'o-check',
      color: 'success',
      requiresConfirmation: true,
      run: (ctx, _record, _data, selected) => {
        for (const request of selected ?? []) {
          if (request.status !== 'pending') continue;
          ctx.store.update('leaveRequests', request.id, {
            status: 'approved',
            reviewedAt: nowIso(),
          });
        }
      },
    },
    {
      name: 'reject',
      label: 'Reject',
      icon: 'o-x-mark',
      color: 'danger',
      form: [
        {
          name: 'reviewerNotes',
          kind: 'textarea',
          label: 'Reason for rejection',
          required: true,
        },
      ],
      run: (ctx, _record, data, selected) => {
        for (const request of selected ?? []) {
          if (request.status !== 'pending') continue;
          ctx.store.update('leaveRequests', request.id, {
            status: 'rejected',
            reviewerNotes: str(data.reviewerNotes),
            reviewedAt: nowIso(),
          });
        }
      },
    },
    blockedDeleteAction(),
  ],
  tableDeleteBlocked: true,
  viewHeaderActions: [leaveApproveAction(), leaveRejectAction()],
  createDefaults: () => ({
    // TODO-VERIFY: DB default status UNVERIFIED, expected pending (§3.1).
    status: 'pending',
    approverId: null,
    reviewerNotes: null,
    reviewedAt: null,
    startTime: null,
    endTime: null,
  }),
  beforeSave: (_ctx, data) => {
    const { notice: _notice, ...rest } = data;
    return {
      ...rest,
      // Recomputed server-side before create/save (§2).
      daysRequested: computeDays(data.startDate, data.endDate) ?? num(data.daysRequested),
      startTime: data.startTime ? str(data.startTime) : null,
      endTime: data.endTime ? str(data.endTime) : null,
      approverId: data.approverId ? str(data.approverId) : null,
      reviewerNotes: data.reviewerNotes ? str(data.reviewerNotes) : null,
    };
  },
};

/* ================================================================== */
/* DEMO-RESOURCE-012 — HR / Expenses (full-view, wizard create)        */
/* ================================================================== */

interface ExpenseLineInput {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  date: string;
}

function normaliseLines(value: unknown): ExpenseLineInput[] | null {
  if (!Array.isArray(value)) return null;
  return value.map((raw) => {
    const line = (raw ?? {}) as Record<string, unknown>;
    const quantity = Math.trunc(num(line.quantity)) || 1;
    const unitPrice = num(line.unitPrice);
    return {
      description: str(line.description),
      quantity,
      unitPrice,
      amount: round2(quantity * unitPrice),
      date: str(line.date) || today(),
    };
  });
}

const linesTotal = (lines: ExpenseLineInput[]): number =>
  round2(lines.reduce((sum, line) => sum + line.amount, 0));

function generateExpenseNumber(): string {
  const random = Math.floor(Math.random() * 999999) + 1;
  return `EXP-${String(random).padStart(6, '0')}`;
}

const expenseDetailsFields = (withStatus: boolean): FieldDef[] => [
  {
    name: 'expenseNumber',
    kind: 'text',
    label: 'Expense number',
    required: true,
    disabled: true,
    maxLength: 255,
  },
  {
    name: 'employeeId',
    kind: 'select',
    label: 'Employee',
    required: true,
    relation: { collection: 'employees', labelField: 'name' },
    searchable: true,
  },
  {
    name: 'projectId',
    kind: 'select',
    label: 'Project',
    relation: { collection: 'projects', labelField: 'name' },
    searchable: true,
  },
  {
    name: 'category',
    kind: 'toggle-buttons',
    label: 'Category',
    required: true,
    inline: true,
    span: 'full',
    options: enumOptions(EXPENSE_CATEGORY),
  },
  ...(withStatus
    ? [
        {
          name: 'status',
          kind: 'toggle-buttons',
          label: 'Status',
          required: true,
          inline: true,
          span: 'full',
          defaultValue: 'draft',
          options: enumOptions(EXPENSE_STATUS),
        } satisfies FieldDef,
      ]
    : []),
  {
    name: 'description',
    kind: 'textarea',
    label: 'Description',
    required: true,
    maxLength: 65535,
    span: 'full',
  },
  ...(!withStatus
    ? [
        {
          name: 'policyNotice',
          kind: 'placeholder',
          label: 'Policy notice',
          span: 'full',
          content: () =>
            'Expenses over $500 require manager approval. Expenses over $5,000 require VP approval.',
        } satisfies FieldDef,
      ]
    : []),
];

const expenseLinesField = (hiddenLabel: boolean): FieldDef => ({
  name: 'expenseLines',
  kind: 'repeater',
  label: 'Expense lines',
  hiddenLabel,
  span: 'full',
  minItems: 1,
  defaultValue: [
    { description: '', quantity: 1, unitPrice: 0, amount: 0, date: today() },
  ],
  // Repeater afterStateUpdated recomputes total_amount (§3.2).
  onChangeDerive: (value) => {
    const lines = normaliseLines(value);
    return lines ? { totalAmount: linesTotal(lines) } : null;
  },
  itemFields: [
    { name: 'description', kind: 'text', label: 'Description', required: true, maxLength: 255 },
    {
      name: 'quantity',
      kind: 'number',
      label: 'Quantity',
      required: true,
      integer: true,
      minValue: 1,
      maxValue: 2147483647,
      defaultValue: 1,
      onChangeDerive: (value, data) => ({
        amount: round2((Math.trunc(num(value)) || 0) * num(data.unitPrice)),
      }),
    },
    {
      name: 'unitPrice',
      kind: 'number',
      label: 'Unit price',
      required: true,
      prefix: '$',
      minValue: 0,
      maxValue: 99999999.99,
      onChangeDerive: (value, data) => ({
        amount: round2((Math.trunc(num(data.quantity)) || 0) * num(value)),
      }),
    },
    {
      name: 'amount',
      kind: 'number',
      label: 'Amount',
      prefix: '$',
      minValue: 0,
      maxValue: 99999999.99,
      disabled: true,
    },
    { name: 'date', kind: 'date', label: 'Date', required: true },
  ],
});

const expenseReviewFields: FieldDef[] = [
  {
    name: 'totalAmount',
    kind: 'number',
    label: 'Total amount',
    prefix: '$',
    minValue: 0,
    maxValue: 99999999.99,
    disabled: true,
  },
  {
    // Only option USD, disabled (§3.3). State CurrencyCode is lowercase
    // 'usd' (src/state/enums.ts), so the value is canonicalised to 'usd'
    // with the documented 'USD' label.
    name: 'currency',
    kind: 'select',
    label: 'Currency',
    required: true,
    disabled: true,
    defaultValue: 'usd',
    options: CURRENCY_CODE.filter((c) => c.value === 'usd').map(() => ({
      value: 'usd',
      label: 'USD',
    })),
  },
  // Directory `expense-receipts`; no type/size restrictions (§3.3).
  { name: 'receiptPath', kind: 'file', label: 'Receipt path' },
  { name: 'notes', kind: 'textarea', label: 'Notes', maxLength: 65535, span: 'full' },
];

/* Workflow actions (§2), shared by table and view header. */

function expenseSubmitAction(): DemoActionDef {
  return {
    name: 'submit',
    label: 'Submit',
    icon: 'o-paper-airplane',
    color: 'info',
    requiresConfirmation: true,
    hidden: (record) => record?.status !== 'draft',
    run: (ctx, record) => {
      if (!record) return;
      if (num(record.totalAmount) <= 0) {
        ctx.toast({
          title: 'Cannot submit an expense with no amount',
          status: 'danger',
        });
        return;
      }
      ctx.store.update('expenses', record.id, {
        status: 'submitted',
        submittedAt: nowIso(),
      });
      ctx.toast({
        title: `Expense ${str(record.expenseNumber)} submitted for approval`,
        status: 'success',
      });
    },
  };
}

function expenseApproveAction(): DemoActionDef {
  return {
    name: 'approve',
    label: 'Approve',
    icon: 'o-check',
    color: 'success',
    requiresConfirmation: true,
    hidden: (record) => record?.status !== 'submitted',
    run: (ctx, record) => {
      if (!record) return;
      // approvedBy is never set by any action in source (§5).
      ctx.store.update('expenses', record.id, {
        status: 'approved',
        approvedAt: nowIso(),
      });
      ctx.toast({ title: 'Expense approved', status: 'success' });
    },
  };
}

function expenseRejectAction(): DemoActionDef {
  return {
    name: 'reject',
    label: 'Reject',
    icon: 'o-x-mark',
    color: 'danger',
    modalWidth: 'md',
    submitLabel: 'Reject',
    hidden: (record) => record?.status !== 'submitted',
    form: [
      {
        name: 'rejectionReason',
        kind: 'textarea',
        label: 'Reason for rejection',
        required: true,
      },
    ],
    run: (ctx, record, data) => {
      if (!record) return;
      ctx.store.update('expenses', record.id, {
        status: 'rejected',
        notes: str(data.rejectionReason),
      });
      ctx.toast({ title: 'Expense rejected', status: 'danger' });
    },
  };
}

function expenseReimburseAction(): DemoActionDef {
  return {
    name: 'reimburse',
    label: 'Reimburse',
    icon: 'o-banknotes',
    color: 'success',
    requiresConfirmation: true,
    hidden: (record) => record?.status !== 'approved',
    run: (ctx, record) => {
      if (!record) return;
      ctx.store.update('expenses', record.id, { status: 'reimbursed' });
      ctx.toast({ title: 'Expense reimbursed', status: 'success' });
    },
  };
}

function expenseFlagAction(): DemoActionDef {
  return {
    // Always visible, from any status (§2).
    name: 'flag',
    label: 'Flag',
    icon: 'o-flag',
    color: 'warning',
    modalWidth: 'md',
    submitLabel: 'Flag',
    form: [
      {
        name: 'flagReason',
        kind: 'textarea',
        label: 'Reason for flagging',
        required: true,
      },
    ],
    run: (ctx, record, data) => {
      if (!record) return;
      ctx.store.update('expenses', record.id, {
        status: 'draft',
        notes: str(data.flagReason),
      });
      ctx.toast({
        title: 'Expense flagged and returned to draft',
        status: 'warning',
      });
    },
  };
}

const expensesResource: ResourceDef = {
  id: 'DEMO-RESOURCE-012',
  slug: 'hr/expenses',
  collection: 'expenses',
  label: 'Expenses',
  modelLabel: 'Expense',
  recordTitleField: 'expenseNumber',
  archetype: 'full-view',
  wizard: [
    {
      label: 'Details',
      icon: 'o-information-circle',
      schema: { sections: [{ columns: 2, fields: expenseDetailsFields(false) }] },
    },
    {
      label: 'Line Items',
      icon: 'o-list-bullet',
      schema: { sections: [{ fields: [expenseLinesField(false)] }] },
    },
    {
      label: 'Review',
      icon: 'o-check-circle',
      schema: { sections: [{ columns: 2, fields: expenseReviewFields }] },
    },
  ],
  // Edit form duplicates the wizard fields plus status (§3).
  form: {
    sections: [
      { heading: 'Details', columns: 2, fields: expenseDetailsFields(true) },
      { heading: 'Line Items', fields: [expenseLinesField(true)] },
      { heading: 'Summary', columns: 2, fields: expenseReviewFields },
    ],
  },
  infolist: {
    sections: [
      {
        heading: 'Expense Details',
        columns: 3,
        span: 'full',
        entries: [
          { name: 'expenseNumber', label: 'Expense number', copyable: true },
          {
            name: 'employeeId',
            label: 'Employee',
            getState: (record, ctx) => ctx.rel('employees', record.employeeId, 'name'),
          },
          {
            name: 'category',
            label: 'Category',
            kind: 'badge',
            color: enumBadge(EXPENSE_CATEGORY).color,
            icon: enumBadge(EXPENSE_CATEGORY).icon,
            format: (value) => enumLabel(EXPENSE_CATEGORY, str(value) as never),
          },
          {
            name: 'status',
            label: 'Status',
            kind: 'badge',
            color: enumBadge(EXPENSE_STATUS).color,
            icon: enumBadge(EXPENSE_STATUS).icon,
            format: (value) => enumLabel(EXPENSE_STATUS, str(value) as never),
          },
          { name: 'totalAmount', label: 'Total amount', money: 'usd' },
          { name: 'currency', label: 'Currency' },
          {
            name: 'projectId',
            label: 'Project',
            placeholder: 'No project',
            getState: (record, ctx) => ctx.rel('projects', record.projectId, 'name') || null,
          },
          {
            name: 'submittedAt',
            label: 'Submitted at',
            dateTime: true,
            placeholder: 'Not submitted',
          },
          {
            name: 'approvedAt',
            label: 'Approved at',
            dateTime: true,
            placeholder: 'Not approved',
          },
          { name: 'description', label: 'Description', span: 'full' },
          { name: 'notes', label: 'Notes', placeholder: 'No notes', span: 'full' },
          // Receipt is not shown (§3.4).
        ],
      },
      {
        heading: 'Line Items',
        span: 'full',
        entries: [
          {
            name: 'expenseLines',
            label: 'Expense lines',
            getState: (record, ctx) =>
              ctx.all('expenseLines').filter((line) => line.expenseId === record.id),
            repeatable: {
              entries: [
                { name: 'description', label: 'Description' },
                { name: 'quantity', label: 'Quantity' },
                { name: 'unitPrice', label: 'Unit price', money: 'usd' },
                { name: 'amount', label: 'Amount', money: 'usd' },
                { name: 'date', label: 'Date', date: true },
              ],
            },
          },
        ],
      },
    ],
  },
  columns: (ctx) => [
    {
      name: 'expenseNumber',
      label: 'Expense number',
      copyable: true,
      sortable: true,
      searchable: true,
    },
    {
      name: 'employeeId',
      label: 'Employee name',
      sortable: true,
      searchable: true,
      getState: (record) => ctx.rel('employees', record.employeeId, 'name'),
    },
    badgeColumn('category', 'Category', EXPENSE_CATEGORY),
    badgeColumn('status', 'Status', EXPENSE_STATUS),
    {
      name: 'totalAmount',
      label: 'Total amount',
      money: 'usd',
      alignment: 'end',
      sortable: true,
      summaries: [{ kind: 'sum', label: 'Sum', money: 'usd' }],
    },
    {
      name: 'projectId',
      label: 'Project name',
      sortable: true,
      toggleable: true,
      placeholder: 'No project',
      getState: (record) => ctx.rel('projects', record.projectId, 'name') || null,
    },
    {
      name: 'submittedAt',
      label: 'Submitted at',
      dateTime: true,
      sortable: true,
      toggleable: true,
    },
  ],
  // No filters — tabs instead (§4).
  defaultSort: { column: 'createdAt', direction: 'desc' },
  tabs: [
    { id: 'all', label: 'All', badge: (ctx) => ctx.all('expenses').length },
    ...EXPENSE_STATUS.map((status) => ({
      id: status.value,
      label: status.label,
      badge: (ctx: DemoCtx) =>
        ctx.all('expenses').filter((r) => r.status === status.value).length,
      filter: (record: DemoRecord) => record.status === status.value,
    })),
  ],
  // ExpenseStats (§6), bound to the filtered query.
  headerStats: (records) => {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const avg = records.length
      ? Math.round(records.reduce((sum, r) => sum + num(r.totalAmount), 0) / records.length)
      : 0;
    const reimbursed = Math.round(
      records
        .filter((r) => r.status === 'reimbursed')
        .reduce((sum, r) => sum + num(r.totalAmount), 0),
    );
    return [
      {
        label: 'Pending Approval',
        value: records.filter((r) => r.status === 'submitted').length,
        color: 'warning',
      },
      {
        label: 'Approved This Month',
        value: records.filter(
          (r) =>
            r.status === 'approved' &&
            r.approvedAt &&
            Date.parse(str(r.approvedAt)) >= monthStart.getTime(),
        ).length,
        color: 'success',
      },
      { label: 'Avg Expense', value: `$${avg.toLocaleString('en-US')}`, color: 'info' },
      {
        label: 'Total Reimbursed',
        value: `$${reimbursed.toLocaleString('en-US')}`,
        color: 'primary',
      },
    ];
  },
  recordActions: [
    viewLinkAction('hr/expenses'),
    editLinkAction('hr/expenses'),
    // Table workflow order: approve, reject, submit, reimburse, flag (§4).
    expenseApproveAction(),
    expenseRejectAction(),
    expenseSubmitAction(),
    expenseReimburseAction(),
    expenseFlagAction(),
    blockedDeleteAction(),
  ],
  recordActionsGrouped: true,
  bulkActions: [blockedDeleteAction()],
  tableDeleteBlocked: true,
  viewHeaderActions: [
    expenseSubmitAction(),
    expenseApproveAction(),
    expenseRejectAction(),
    expenseReimburseAction(),
    expenseFlagAction(),
  ],
  createDefaults: () => ({
    expenseNumber: generateExpenseNumber(),
    status: 'draft',
    currency: 'usd',
    totalAmount: 0,
    projectId: null,
    submittedAt: null,
    approvedAt: null,
    approvedBy: null,
    receiptPath: null,
    notes: null,
    expenseLines: [
      { description: '', quantity: 1, unitPrice: 0, amount: 0, date: today() },
    ],
  }),
  beforeSave: (_ctx, data, operation) => {
    const { policyNotice: _policyNotice, ...rest } = data;
    const lines = normaliseLines(data.expenseLines);
    return {
      ...rest,
      // Line amounts + total recomputed on save; create forces draft (§3.2).
      ...(lines ? { expenseLines: lines, totalAmount: linesTotal(lines) } : {}),
      ...(operation === 'create'
        ? {
            status: 'draft',
            expenseNumber: data.expenseNumber
              ? str(data.expenseNumber)
              : generateExpenseNumber(),
          }
        : {}),
      currency: 'usd',
      projectId: data.projectId ? str(data.projectId) : null,
      receiptPath: data.receiptPath ? str(data.receiptPath) : null,
      notes: data.notes ? str(data.notes) : null,
    };
  },
  afterSave: (ctx, record, data) => {
    const lines = normaliseLines(data.expenseLines);
    if (!lines) return;
    // Replace the expense's lines with the repeater state (create + edit).
    for (const existing of ctx
      .all('expenseLines')
      .filter((line) => line.expenseId === record.id)) {
      ctx.store.remove('expenseLines', existing.id);
    }
    for (const line of lines) {
      ctx.store.create('expenseLines', { expenseId: record.id, ...line });
    }
  },
};

export const hrResources: ResourceDef[] = [
  employeesResource,
  departmentsResource,
  leaveRequestsResource,
  expensesResource,
];
