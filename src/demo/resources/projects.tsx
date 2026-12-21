/**
 * DEMO-RESOURCE-013..015 — Projects / Tasks / Timesheets.
 *
 * Specs: 04-demo-analysis/resources/projects.md (DEMO-RESOURCE-013),
 * project-tasks.md (DEMO-RESOURCE-014), project-timesheets.md
 * (DEMO-RESOURCE-015). Slugs are unprefixed in the original
 * (`projects`, `tasks`, `timesheets`) and preserved here.
 *
 * Descriptor API only (src/demo/types.ts): callbacks resolve relations
 * through ctx.all/get/rel and mutate through ctx.store; feedback goes
 * through ctx.toast. Enum options come from ../../state/enums mapped to
 * { value, label, color }.
 */

import type { ColumnDef, FilterDef } from '../../components/tables/types';
import {
  PROJECT_STATUS,
  TASK_PRIORITY,
  TASK_STATUS,
  type EnumOption,
  type ProjectStatus,
  type TaskPriority,
  type TaskStatus,
} from '../../state/enums';
import {
  BLOCKED_DELETE_MESSAGE,
  type DemoActionDef,
  type DemoCtx,
  type DemoRecord,
  type FieldOptionDef,
  type ResourceDef,
} from '../types';

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const enumOptions = (options: readonly EnumOption[]): FieldOptionDef[] =>
  options.map(({ value, label, color }) => ({ value, label, color }));

const enumColor =
  (options: readonly EnumOption[]) =>
  (value: unknown) =>
    options.find((o) => o.value === value)?.color;

const enumLabelMap = (options: readonly EnumOption[]): Record<string, string> =>
  Object.fromEntries(options.map((o) => [o.value, o.label]));

const enumLabel = (options: readonly EnumOption[], value: unknown): string =>
  options.find((o) => o.value === value)?.label ?? String(value ?? '');

/** Enum icons are Heroicon component names; the Icon primitive takes kebab. */
const kebabIcon = (name: string | undefined): string | undefined =>
  name?.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const enumIcon =
  (options: readonly EnumOption[]) =>
  (value: unknown) =>
    kebabIcon(options.find((o) => o.value === value)?.icon);

const badgeColumn = (
  name: string,
  label: string,
  options: readonly EnumOption[],
): ColumnDef<DemoRecord> => ({
  name,
  label,
  badge: true,
  options: enumLabelMap(options),
  color: enumColor(options),
  icon: enumIcon(options),
});

const relationFilterOptions = (
  ctx: DemoCtx,
  collection: 'departments' | 'projects' | 'employees',
  labelField = 'name',
): { value: string; label: string }[] =>
  ctx.all(collection).map((r) => ({ value: r.id, label: String(r[labelField] ?? r.id) }));

const num = (value: unknown): number => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const today = (): string => new Date().toISOString().slice(0, 10);

const slugify = (value: unknown): string =>
  String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** Row/bulk delete is blocked with a warning toast in all three resources. */
const blockedDeleteAction = (name = 'delete'): DemoActionDef => ({
  name,
  label: 'Delete',
  icon: 'trash',
  color: 'danger',
  run: (ctx) => {
    ctx.toast({ title: BLOCKED_DELETE_MESSAGE, status: 'warning' });
  },
});

const editAction = (slug: string): DemoActionDef => ({
  name: 'edit',
  label: 'Edit',
  icon: 'pencil-square',
  href: (record) => `/admin/${slug}/${record?.id}/edit`,
});

/* ------------------------------------------------------------------ */
/* DEMO-RESOURCE-013 — Projects                                        */
/* ------------------------------------------------------------------ */

/**
 * Progress per projects.md §4/§6: actual/estimated × 100 rounded, 0% when
 * estimated is 0. (selectors.projectProgress is task-completion based and
 * marked TODO-VERIFY there; the verified spec formula is used instead.)
 */
const projectProgressPercent = (record: DemoRecord): number =>
  num(record.estimatedHours) > 0
    ? Math.round((num(record.actualHours) / num(record.estimatedHours)) * 100)
    : 0;

/** Workflow actions shared by the view header and the table (projects.md §2/§4). */
const projectWorkflowActions = (): DemoActionDef[] => [
  {
    name: 'change_status',
    label: 'Change status',
    icon: 'arrow-path-rounded-square',
    color: 'gray',
    modalWidth: 'md',
    submitLabel: 'Save',
    // TODO-VERIFY: sticky modal footer (projects.md §2) has no descriptor flag.
    form: [
      {
        name: 'status',
        kind: 'toggle-buttons',
        label: 'Status',
        required: true,
        inline: true,
        options: enumOptions(PROJECT_STATUS),
      },
    ],
    fillForm: (record) => ({ status: record?.status }),
    run: (ctx, record, data) => {
      if (!record) return;
      // No notification on change_status (projects.md §2).
      ctx.store.update('projects', record.id, { status: data.status as ProjectStatus });
    },
  },
  {
    name: 'put_on_hold',
    label: 'Put on hold',
    icon: 'pause',
    color: 'warning',
    hidden: (record) => record?.status !== 'active',
    requiresConfirmation: true,
    modalHeading: 'Put Project On Hold',
    modalDescription: 'This will pause all work on this project.',
    modalIcon: 'exclamation-triangle',
    run: (ctx, record) => {
      if (!record) return;
      ctx.store.update('projects', record.id, { status: 'on_hold' });
      ctx.toast({ title: 'Project put on hold', status: 'warning' });
    },
  },
  {
    name: 'resume',
    label: 'Resume',
    icon: 'play',
    color: 'success',
    hidden: (record) => record?.status !== 'on_hold',
    run: (ctx, record) => {
      if (!record) return;
      ctx.store.update('projects', record.id, { status: 'active' });
      ctx.toast({ title: 'Project resumed', status: 'success' });
    },
  },
  {
    name: 'complete',
    label: 'Complete',
    icon: 'check-circle',
    color: 'success',
    hidden: (record) => record?.status !== 'active' && record?.status !== 'on_hold',
    requiresConfirmation: true,
    run: (ctx, record) => {
      if (!record) return;
      // Completing overwrites end_date with today (projects.md §2/§7).
      ctx.store.update('projects', record.id, { status: 'completed', endDate: today() });
      ctx.toast({ title: 'Project completed', status: 'success' });
    },
  },
];

/* ------------------------------------------------------------------ */
/* DEMO-RESOURCE-014 — Tasks (table reused project-scoped, §5.1)       */
/* ------------------------------------------------------------------ */

/**
 * Full Tasks table columns; `projectScoped` removes the project column
 * (project-tasks.md §4, projects.md §5.1). Grouping (project/status/
 * priority/assignee) and overdue row highlighting have no descriptor
 * fields — TODO-VERIFY engine support; not invented here.
 */
const taskColumns = (ctx: DemoCtx, projectScoped: boolean): ColumnDef<DemoRecord>[] => [
  {
    name: 'title',
    label: 'Title',
    sortable: true,
    searchable: true,
    limit: 40,
  },
  ...(projectScoped
    ? []
    : [
        {
          name: 'projectId',
          label: 'Project name',
          sortable: true,
          searchable: true,
          getState: (record: DemoRecord) => ctx.rel('projects', record.projectId, 'name'),
        } satisfies ColumnDef<DemoRecord>,
      ]),
  {
    name: 'assignedTo',
    label: 'Assignee name',
    sortable: true,
    searchable: true,
    toggleable: true,
    placeholder: 'Unassigned',
    getState: (record) => ctx.rel('employees', record.assignedTo, 'name') || null,
  },
  badgeColumn('status', 'Status', TASK_STATUS),
  badgeColumn('priority', 'Priority', TASK_PRIORITY),
  {
    name: 'estimatedHours',
    label: 'Estimated hours',
    numeric: true,
    alignment: 'end',
    sortable: true,
    toggleable: true,
  },
  { name: 'dueDate', label: 'Due date', date: true, sortable: true, toggleable: true },
];

const taskFilters = (ctx: DemoCtx, projectScoped: boolean): FilterDef<DemoRecord>[] => [
  { name: 'status', kind: 'select', label: 'Status', options: enumOptions(TASK_STATUS) },
  { name: 'priority', kind: 'select', label: 'Priority', options: enumOptions(TASK_PRIORITY) },
  ...(projectScoped
    ? []
    : [
        {
          name: 'project',
          kind: 'select',
          label: 'Project',
          attribute: 'projectId',
          options: relationFilterOptions(ctx, 'projects'),
        } satisfies FilterDef<DemoRecord>,
      ]),
  {
    name: 'assignee',
    kind: 'select',
    label: 'Assignee',
    attribute: 'assignedTo',
    options: relationFilterOptions(ctx, 'employees'),
  },
];

/** Workflow record actions (project-tasks.md §4), in documented order. */
const taskWorkflowActions = (): DemoActionDef[] => [
  {
    name: 'start',
    label: 'Start',
    icon: 'play',
    color: 'success',
    hidden: (record) => record?.status !== 'backlog' && record?.status !== 'todo',
    run: (ctx, record) => {
      if (!record) return;
      ctx.store.update('tasks', record.id, { status: 'in_progress' });
      ctx.toast({ title: 'Task started', status: 'success' });
    },
  },
  {
    name: 'send_to_review',
    label: 'Send to review',
    icon: 'eye',
    color: 'info',
    hidden: (record) => record?.status !== 'in_progress',
    run: (ctx, record) => {
      if (!record) return;
      ctx.store.update('tasks', record.id, { status: 'in_review' });
      ctx.toast({ title: 'Task sent to review', status: 'success' });
    },
  },
  {
    name: 'complete',
    label: 'Complete',
    icon: 'check-circle',
    color: 'success',
    hidden: (record) => record?.status !== 'in_progress' && record?.status !== 'in_review',
    modalWidth: 'md',
    submitLabel: 'Complete',
    form: [
      {
        name: 'actualHours',
        kind: 'number',
        label: 'Actual hours',
        step: 0.5,
        minValue: 0,
        maxValue: 99999.9,
        suffix: 'hours',
      },
    ],
    fillForm: (record) => ({ actualHours: record?.actualHours }),
    run: (ctx, record, data) => {
      if (!record) return;
      ctx.store.update('tasks', record.id, {
        status: 'completed',
        completedAt: new Date().toISOString(),
        actualHours: num(data.actualHours),
      });
      ctx.toast({ title: 'Task completed', status: 'success' });
    },
  },
  {
    name: 'assign',
    label: 'Assign',
    icon: 'user-plus',
    modalWidth: 'md',
    submitLabel: 'Assign',
    form: [
      {
        name: 'assignedTo',
        kind: 'select',
        label: 'Assigned to',
        required: true,
        searchable: true,
        relation: { collection: 'employees', labelField: 'name' },
      },
    ],
    run: (ctx, record, data) => {
      if (!record) return;
      // No notification, no color set (project-tasks.md §4).
      ctx.store.update('tasks', record.id, { assignedTo: String(data.assignedTo) });
    },
  },
  {
    name: 'set_priority',
    label: 'Set priority',
    icon: 'flag',
    modalWidth: 'md',
    submitLabel: 'Save',
    form: [
      {
        name: 'priority',
        kind: 'toggle-buttons',
        label: 'Priority',
        required: true,
        inline: true,
        options: enumOptions(TASK_PRIORITY),
      },
    ],
    // Not pre-filled in source (project-tasks.md §4/§9).
    fillForm: () => ({}),
    run: (ctx, record, data) => {
      if (!record) return;
      ctx.store.update('tasks', record.id, { priority: data.priority as TaskPriority });
    },
  },
  {
    name: 'replicate',
    label: 'Replicate',
    icon: 'document-duplicate',
    requiresConfirmation: true,
    run: (ctx, record) => {
      if (!record) return;
      // Excludes id, completed_at, actual_hours, sort (project-tasks.md §4);
      // status/priority/labels copied as-is. State types actualHours/sort as
      // numbers, so the excluded values reset to 0 instead of null.
      const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = record;
      ctx.store.create('tasks', {
        ...rest,
        completedAt: null,
        actualHours: 0,
        sort: 0,
      } as never);
    },
  },
];

const taskBulkActions = (): DemoActionDef[] => [
  {
    name: 'set_status',
    label: 'Set status',
    icon: 'arrow-path-rounded-square',
    color: 'gray',
    form: [
      {
        name: 'status',
        kind: 'toggle-buttons',
        label: 'Status',
        required: true,
        inline: true,
        options: enumOptions(TASK_STATUS),
      },
    ],
    run: (ctx, _record, data, selected) => {
      const rows = selected ?? [];
      // Bulk set_status does not stamp completed_at (project-tasks.md §7).
      for (const row of rows) {
        ctx.store.update('tasks', row.id, { status: data.status as TaskStatus });
      }
      ctx.toast({
        title: `Updated ${rows.length} tasks to ${enumLabel(TASK_STATUS, data.status)}`,
        status: 'success',
      });
    },
  },
  {
    name: 'assign',
    label: 'Assign',
    icon: 'user-plus',
    color: 'info',
    form: [
      {
        name: 'assignedTo',
        kind: 'select',
        label: 'Assigned to',
        required: true,
        searchable: true,
        relation: { collection: 'employees', labelField: 'name' },
      },
    ],
    run: (ctx, _record, data, selected) => {
      // No toast (project-tasks.md §4).
      for (const row of selected ?? []) {
        ctx.store.update('tasks', row.id, { assignedTo: String(data.assignedTo) });
      }
    },
  },
  blockedDeleteAction(),
];

/* ------------------------------------------------------------------ */
/* Resources                                                           */
/* ------------------------------------------------------------------ */

const projectsResource: ResourceDef = {
  id: 'DEMO-RESOURCE-013',
  slug: 'projects',
  collection: 'projects',
  label: 'Projects',
  modelLabel: 'Project',
  recordTitleField: 'name',
  archetype: 'full-view',
  form: {
    sections: [
      {
        // Tab "Overview" (projects.md §3.1), columns(2).
        columns: 2,
        fields: [
          {
            name: 'name',
            kind: 'text',
            label: 'Name',
            required: true,
            maxLength: 255,
            // live(onBlur), create-only slug auto-fill.
            onChangeDerive: (value, _data, operation) =>
              operation === 'create' ? { slug: slugify(value) } : null,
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
          { name: 'description', kind: 'rich', label: 'Description', span: 'full' },
          {
            name: 'departmentId',
            kind: 'select',
            label: 'Department',
            searchable: true,
            relation: { collection: 'departments', labelField: 'name' },
          },
          {
            name: 'status',
            kind: 'toggle-buttons',
            label: 'Status',
            required: true,
            inline: true,
            defaultValue: 'planning',
            options: enumOptions(PROJECT_STATUS),
          },
          {
            name: 'priority',
            kind: 'toggle-buttons',
            label: 'Priority',
            required: true,
            inline: true,
            defaultValue: 'medium',
            options: enumOptions(TASK_PRIORITY),
          },
          { name: 'color', kind: 'color', label: 'Color' },
          { name: 'startDate', kind: 'date', label: 'Start date', required: true },
          {
            name: 'endDate',
            kind: 'date',
            label: 'End date',
            // minDate(start_date)
            validate: (value, data) =>
              value && data.startDate && String(value) < String(data.startDate)
                ? 'The end date must be a date after or equal to start date.'
                : null,
          },
        ],
      },
      {
        // Tab "Plan" (projects.md §3.1): Builder, hidden label, full span.
        // Block inner field names are camelCase translations of the spec's
        // snake_case (target_date -> targetDate); state `plan` shape is
        // TODO-VERIFY in src/state/types.ts.
        fields: [
          {
            name: 'plan',
            kind: 'builder',
            label: 'Plan',
            hiddenLabel: true,
            span: 'full',
            defaultValue: [],
            blocks: [
              {
                type: 'milestone',
                label: 'Milestone',
                icon: 'flag',
                fields: [
                  { name: 'title', kind: 'text', label: 'Title', required: true },
                  { name: 'targetDate', kind: 'date', label: 'Target date', required: true },
                  { name: 'description', kind: 'textarea', label: 'Description', rows: 2 },
                ],
              },
              {
                type: 'task_group',
                label: 'Task group',
                icon: 'list-bullet',
                fields: [
                  { name: 'title', kind: 'text', label: 'Title', required: true },
                  {
                    name: 'assignee',
                    kind: 'select',
                    label: 'Assignee',
                    // All employees pluck(name, id); not searchable in source.
                    options: (ctx) =>
                      ctx
                        .all('employees')
                        .map((r) => ({ value: r.id, label: String(r.name ?? r.id) })),
                  },
                  {
                    name: 'tasks',
                    kind: 'tags',
                    label: 'Tasks',
                    placeholder: 'Add tasks',
                  },
                ],
              },
              {
                type: 'checkpoint',
                label: 'Checkpoint',
                icon: 'check-circle',
                fields: [
                  { name: 'title', kind: 'text', label: 'Title', required: true },
                  { name: 'date', kind: 'date', label: 'Date', required: true },
                  {
                    name: 'status',
                    kind: 'select',
                    label: 'Status',
                    options: [
                      { value: 'pending', label: 'Pending' },
                      { value: 'passed', label: 'Passed' },
                      { value: 'failed', label: 'Failed' },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        // Tab "Budget" (projects.md §3.1), columns(2). spent/actual_hours
        // are disabled + dehydrated; nothing in source updates them
        // (UNVERIFIED for seed/observer updates — TODO-VERIFY).
        columns: 2,
        fields: [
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
            name: 'spent',
            kind: 'number',
            label: 'Spent',
            required: true,
            prefix: '$',
            minValue: 0,
            maxValue: 9999999999.99,
            disabled: true,
            defaultValue: 0,
          },
          {
            name: 'estimatedHours',
            kind: 'number',
            label: 'Estimated hours',
            required: true,
            suffix: 'hours',
            minValue: 0,
            maxValue: 9999999.9,
            defaultValue: 0,
          },
          {
            name: 'actualHours',
            kind: 'number',
            label: 'Actual hours',
            required: true,
            suffix: 'hours',
            minValue: 0,
            maxValue: 9999999.9,
            disabled: true,
            defaultValue: 0,
          },
        ],
      },
    ],
    tabs: [
      { label: 'Overview', icon: 'information-circle', sectionIndexes: [0] },
      { label: 'Plan', icon: 'clipboard-document-list', sectionIndexes: [1] },
      { label: 'Budget', icon: 'currency-dollar', sectionIndexes: [2] },
    ],
  },
  infolist: {
    // Overview + Budget only — no Plan tab on view (projects.md §3.2).
    sections: [
      {
        columns: 2,
        entries: [
          { name: 'name', label: 'Name' },
          { name: 'slug', label: 'Slug', copyable: true },
          {
            name: 'departmentId',
            label: 'Department',
            placeholder: 'No department',
            getState: (record, ctx) => ctx.rel('departments', record.departmentId, 'name') || null,
          },
          {
            name: 'status',
            label: 'Status',
            kind: 'badge',
            format: (value) => enumLabel(PROJECT_STATUS, value),
            color: enumColor(PROJECT_STATUS),
            icon: enumIcon(PROJECT_STATUS),
          },
          {
            name: 'priority',
            label: 'Priority',
            kind: 'badge',
            format: (value) => enumLabel(TASK_PRIORITY, value),
            color: enumColor(TASK_PRIORITY),
            icon: enumIcon(TASK_PRIORITY),
          },
          { name: 'color', label: 'Color', kind: 'color', placeholder: 'No color' },
          { name: 'startDate', label: 'Start date', date: true },
          { name: 'endDate', label: 'End date', date: true, placeholder: 'No end date' },
          {
            name: 'description',
            label: 'Description',
            span: 'full',
            placeholder: 'No description',
          },
        ],
      },
      {
        columns: 2,
        entries: [
          { name: 'budget', label: 'Budget', money: 'usd', placeholder: '$0.00' },
          { name: 'spent', label: 'Spent', money: 'usd', placeholder: '$0.00' },
          {
            name: 'estimatedHours',
            label: 'Estimated hours',
            placeholder: '0',
            format: (value) => (value == null ? null : `${num(value)} hours`),
          },
          {
            name: 'actualHours',
            label: 'Actual hours',
            placeholder: '0',
            format: (value) => (value == null ? null : `${num(value)} hours`),
          },
        ],
      },
    ],
    tabs: [
      { label: 'Overview', icon: 'information-circle', sectionIndexes: [0] },
      { label: 'Budget', icon: 'currency-dollar', sectionIndexes: [1] },
    ],
  },
  columns: (ctx) => [
    { name: 'name', label: 'Name', sortable: true, searchable: true },
    badgeColumn('status', 'Status', PROJECT_STATUS),
    badgeColumn('priority', 'Priority', TASK_PRIORITY),
    {
      name: 'departmentId',
      label: 'Department name',
      sortable: true,
      toggleable: true,
      placeholder: 'No department',
      getState: (record) => ctx.rel('departments', record.departmentId, 'name') || null,
    },
    {
      name: 'budget',
      label: 'Budget',
      money: 'usd',
      alignment: 'end',
      sortable: true,
      summaries: [{ kind: 'sum', money: 'usd' }],
    },
    {
      name: 'spent',
      label: 'Spent',
      money: 'usd',
      alignment: 'end',
      sortable: true,
      summaries: [{ kind: 'sum', money: 'usd' }],
    },
    {
      name: 'progress',
      label: 'Progress',
      alignment: 'end',
      getState: (record) => projectProgressPercent(record),
      formatState: (value) => `${num(value)}%`,
    },
    { name: 'startDate', label: 'Start date', date: true, sortable: true, toggleable: true },
    { name: 'endDate', label: 'End date', date: true, sortable: true, toggleable: true },
  ],
  filters: (ctx) => [
    { name: 'status', kind: 'select', label: 'Status', options: enumOptions(PROJECT_STATUS) },
    { name: 'priority', kind: 'select', label: 'Priority', options: enumOptions(TASK_PRIORITY) },
    {
      name: 'department',
      kind: 'select',
      label: 'Department',
      attribute: 'departmentId',
      options: relationFilterOptions(ctx, 'departments'),
    },
    { name: 'trashed', kind: 'trashed', label: 'Trashed' },
  ],
  defaultSort: { column: 'startDate', direction: 'desc' },
  // ProjectStats (projects.md §6), bound to the filtered query.
  headerStats: (records) => {
    const withEstimate = records.filter((r) => num(r.estimatedHours) > 0);
    const avgCompletion =
      withEstimate.length === 0
        ? 0
        : Math.round(
            withEstimate.reduce(
              (sum, r) => sum + (num(r.actualHours) / num(r.estimatedHours)) * 100,
              0,
            ) / withEstimate.length,
          );
    return [
      {
        label: 'Active Projects',
        value: records.filter((r) => r.status === 'active').length,
        color: 'success',
      },
      {
        label: 'Total Budget',
        value: `$${Math.round(records.reduce((sum, r) => sum + num(r.budget), 0))}`,
        color: 'info',
      },
      {
        label: 'Total Spent',
        value: `$${Math.round(records.reduce((sum, r) => sum + num(r.spent), 0))}`,
        color: 'warning',
      },
      { label: 'Avg Completion', value: `${avgCompletion}%`, color: 'primary' },
    ];
  },
  recordActions: [
    {
      name: 'view',
      label: 'View',
      icon: 'eye',
      href: (record) => `/admin/projects/${record?.id}`,
    },
    editAction('projects'),
    ...projectWorkflowActions(),
    blockedDeleteAction(),
  ],
  recordActionsGrouped: true,
  bulkActions: [blockedDeleteAction()],
  tableDeleteBlocked: true,
  viewHeaderActions: [...projectWorkflowActions(), editAction('projects')],
  createDefaults: () => ({
    status: 'planning',
    priority: 'medium',
    budget: 0,
    spent: 0,
    estimatedHours: 0,
    actualHours: 0,
    plan: [],
    departmentId: null,
    color: null,
    endDate: null,
    description: null,
  }),
  beforeSave: (_ctx, data, _operation, record) => ({
    ...data,
    plan: Array.isArray(data.plan) ? data.plan : (record?.plan ?? []),
    spent: data.spent ?? record?.spent ?? 0,
    actualHours: data.actualHours ?? record?.actualHours ?? 0,
  }),
  relationManagers: [
    {
      // Tasks hasMany (projects.md §5.1): scoped Tasks table + narrower form.
      relationship: 'tasks',
      title: 'Tasks',
      collection: 'tasks',
      rows: (ctx, parent) => ctx.all('tasks').filter((t) => t.projectId === parent.id),
      columns: (ctx) => taskColumns(ctx, true),
      filters: (ctx) => taskFilters(ctx, true),
      form: {
        sections: [
          {
            columns: 2,
            fields: [
              { name: 'title', kind: 'text', label: 'Title', required: true, maxLength: 255 },
              {
                name: 'assignedTo',
                kind: 'select',
                label: 'Assigned to',
                searchable: true,
                relation: { collection: 'employees', labelField: 'name' },
              },
              {
                name: 'status',
                kind: 'toggle-buttons',
                label: 'Status',
                required: true,
                inline: true,
                defaultValue: 'backlog',
                options: enumOptions(TASK_STATUS),
              },
              {
                name: 'priority',
                kind: 'toggle-buttons',
                label: 'Priority',
                required: true,
                inline: true,
                defaultValue: 'medium',
                options: enumOptions(TASK_PRIORITY),
              },
              {
                name: 'estimatedHours',
                kind: 'number',
                label: 'Estimated hours',
                step: 0.5,
                minValue: 0,
                maxValue: 99999.9,
                suffix: 'hours',
              },
              { name: 'dueDate', kind: 'date', label: 'Due date' },
            ],
          },
        ],
      },
      createDefaults: (_ctx, parent) => ({
        projectId: parent.id,
        status: 'backlog',
        priority: 'medium',
        assignedTo: null,
        description: null,
        estimatedHours: 0,
        actualHours: 0,
        dueDate: null,
        completedAt: null,
        labels: [],
        sort: 0,
      }),
      canCreate: true,
      canEdit: true,
      // Row Delete stays blocked in the scoped manager (projects.md §5.1).
      canDelete: false,
      recordActions: taskWorkflowActions(),
      bulkActions: taskBulkActions(),
      defaultSort: { column: 'createdAt', direction: 'desc' },
    },
    {
      // Timesheets hasMany (projects.md §5.2): read-only, labeled summaries.
      relationship: 'timesheets',
      title: 'Timesheets',
      collection: 'timesheets',
      readOnly: true,
      canCreate: false,
      canEdit: false,
      canView: false,
      canDelete: false,
      rows: (ctx, parent) => ctx.all('timesheets').filter((t) => t.projectId === parent.id),
      columns: (ctx) => [
        {
          name: 'employeeId',
          label: 'Employee name',
          sortable: true,
          getState: (record) => ctx.rel('employees', record.employeeId, 'name'),
        },
        { name: 'date', label: 'Date', date: true, sortable: true },
        {
          name: 'hours',
          label: 'Hours',
          numeric: true,
          alignment: 'end',
          sortable: true,
          summaries: [{ kind: 'sum', label: 'Total hours', numeric: true }],
        },
        { name: 'isBillable', label: 'Billable', kind: 'icon', boolean: true },
        {
          name: 'totalCost',
          label: 'Total cost',
          money: 'usd',
          alignment: 'end',
          sortable: true,
          summaries: [{ kind: 'sum', label: 'Total cost', money: 'usd' }],
        },
      ],
      defaultSort: { column: 'date', direction: 'desc' },
    },
  ],
};

const tasksResource: ResourceDef = {
  id: 'DEMO-RESOURCE-014',
  slug: 'tasks',
  collection: 'tasks',
  label: 'Tasks',
  modelLabel: 'Task',
  recordTitleField: 'title',
  archetype: 'full',
  form: {
    sections: [
      {
        heading: 'Task Details',
        columns: 2,
        fields: [
          { name: 'title', kind: 'text', label: 'Title', required: true, maxLength: 255 },
          {
            name: 'projectId',
            kind: 'select',
            label: 'Project',
            required: true,
            searchable: true,
            relation: { collection: 'projects', labelField: 'name' },
          },
          {
            name: 'assignedTo',
            kind: 'select',
            label: 'Assigned to',
            searchable: true,
            relation: { collection: 'employees', labelField: 'name' },
          },
          {
            name: 'status',
            kind: 'toggle-buttons',
            label: 'Status',
            required: true,
            inline: true,
            span: 'full',
            defaultValue: 'backlog',
            options: enumOptions(TASK_STATUS),
          },
          {
            // Radio, not ToggleButtons (project-tasks.md §3).
            name: 'priority',
            kind: 'radio',
            label: 'Priority',
            required: true,
            inline: true,
            defaultValue: 'medium',
            options: enumOptions(TASK_PRIORITY),
          },
          {
            name: 'estimatedHours',
            kind: 'number',
            label: 'Estimated hours',
            step: 0.5,
            minValue: 0,
            maxValue: 99999.9,
            suffix: 'hours',
          },
          { name: 'dueDate', kind: 'date', label: 'Due date' },
          { name: 'description', kind: 'rich', label: 'Description', span: 'full' },
          {
            name: 'labels',
            kind: 'checkbox-list',
            label: 'Labels',
            span: 'full',
            // columns(4) in source; FieldDef has no option-columns setting
            // — TODO-VERIFY engine support.
            options: [
              { value: 'bug', label: 'Bug' },
              { value: 'feature', label: 'Feature' },
              { value: 'enhancement', label: 'Enhancement' },
              { value: 'documentation', label: 'Documentation' },
              { value: 'design', label: 'Design' },
              { value: 'testing', label: 'Testing' },
              { value: 'refactor', label: 'Refactor' },
              { value: 'urgent', label: 'Urgent' },
            ],
          },
          {
            name: 'completedAt',
            kind: 'datetime',
            label: 'Completed at',
            visibleWhen: (data) => data.status === 'completed',
          },
        ],
      },
    ],
  },
  columns: (ctx) => taskColumns(ctx, false),
  filters: (ctx) => taskFilters(ctx, false),
  defaultSort: { column: 'createdAt', direction: 'desc' },
  recordActions: [editAction('tasks'), ...taskWorkflowActions(), blockedDeleteAction()],
  recordActionsGrouped: true,
  bulkActions: taskBulkActions(),
  tableDeleteBlocked: true,
  createDefaults: () => ({
    status: 'backlog',
    priority: 'medium',
    assignedTo: null,
    description: null,
    estimatedHours: 0,
    actualHours: 0,
    dueDate: null,
    completedAt: null,
    labels: [],
    sort: 0,
  }),
};

/* ------------------------------------------------------------------ */
/* DEMO-RESOURCE-015 — Timesheets                                      */
/* ------------------------------------------------------------------ */

// FieldDef.onChangeDerive receives no ctx, so the employee options
// callback captures the latest ctx to resolve the employee's hourly
// rate for the auto-fill (project-timesheets.md §3 field 1).
// TODO-VERIFY: engine should pass ctx to onChangeDerive.
let capturedCtx: DemoCtx | null = null;

const timesheetTotal = (hours: unknown, hourlyRate: unknown): number =>
  Math.round(num(hours) * num(hourlyRate) * 100) / 100;

const timesheetsResource: ResourceDef = {
  id: 'DEMO-RESOURCE-015',
  slug: 'timesheets',
  collection: 'timesheets',
  label: 'Timesheets',
  modelLabel: 'Timesheet',
  // Record title attribute not set in source (INFERRED); falls back to #id.
  recordTitleField: 'id',
  archetype: 'full',
  form: {
    sections: [
      {
        heading: 'Timesheet Entry',
        columns: 2,
        fields: [
          {
            name: 'employeeId',
            kind: 'select',
            label: 'Employee',
            required: true,
            searchable: true,
            options: (ctx) => {
              capturedCtx = ctx;
              return ctx
                .all('employees')
                .map((r) => ({ value: r.id, label: String(r.name ?? r.id) }));
            },
            // live(): copies the employee's hourly_rate when they have one.
            onChangeDerive: (value, data) => {
              const employee = capturedCtx?.get('employees', value);
              if (!employee || employee.hourlyRate == null) return null;
              return {
                hourlyRate: employee.hourlyRate,
                totalCost: timesheetTotal(data.hours, employee.hourlyRate),
              };
            },
          },
          {
            name: 'projectId',
            kind: 'select',
            label: 'Project',
            required: true,
            searchable: true,
            relation: { collection: 'projects', labelField: 'name' },
          },
          {
            name: 'taskId',
            kind: 'select',
            label: 'Task',
            searchable: true,
            // Options are filtered to the selected project's tasks in
            // source; FieldDef options cannot see form data, so all tasks
            // are offered and the pairing is validated instead.
            // TODO-VERIFY: dependent select options in the descriptor API.
            relation: { collection: 'tasks', labelField: 'title' },
            validate: (value, data, ctx) => {
              if (!value || !data.projectId) return null;
              const task = ctx.get('tasks', value);
              return task && task.projectId !== data.projectId
                ? 'The selected task does not belong to the selected project.'
                : null;
            },
          },
          { name: 'date', kind: 'date', label: 'Date', required: true },
          {
            name: 'hours',
            kind: 'number',
            label: 'Hours',
            required: true,
            step: 0.5,
            minValue: 0,
            maxValue: 999.9,
            suffix: 'hours',
            // live(onBlur) recomputes total cost (minutes ignored).
            onChangeDerive: (value, data) => ({
              totalCost: timesheetTotal(value, data.hourlyRate),
            }),
          },
          {
            name: 'minutes',
            kind: 'number',
            label: 'Minutes',
            required: true,
            integer: true,
            minValue: 0,
            maxValue: 59,
            suffix: 'min',
            defaultValue: 0,
            // Mask `99` in source; no descriptor mask field — TODO-VERIFY.
          },
          {
            name: 'isBillable',
            kind: 'toggle',
            label: 'Billable',
            span: 'full',
            defaultValue: true,
          },
          {
            name: 'hourlyRate',
            kind: 'number',
            label: 'Hourly rate',
            required: true,
            prefix: '$',
            minValue: 0,
            maxValue: 999999.99,
            onChangeDerive: (value, data) => ({
              totalCost: timesheetTotal(data.hours, value),
            }),
          },
          {
            name: 'totalCost',
            kind: 'number',
            label: 'Total cost',
            prefix: '$',
            minValue: 0,
            maxValue: 99999999.99,
            disabled: true,
          },
          {
            name: 'description',
            kind: 'textarea',
            label: 'Description',
            rows: 2,
            maxLength: 65535,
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
      summaries: [{ kind: 'count' }],
    },
    {
      name: 'projectId',
      label: 'Project name',
      sortable: true,
      searchable: true,
      getState: (record) => ctx.rel('projects', record.projectId, 'name'),
    },
    {
      name: 'taskId',
      label: 'Task title',
      searchable: true,
      toggleable: true,
      limit: 30,
      placeholder: 'No task',
      getState: (record) => ctx.rel('tasks', record.taskId, 'title') || null,
    },
    {
      name: 'date',
      label: 'Date',
      date: true,
      sortable: true,
      summaries: [{ kind: 'range' }],
    },
    {
      name: 'hours',
      label: 'Hours',
      numeric: true,
      alignment: 'end',
      sortable: true,
      summaries: [
        { kind: 'sum', label: 'Total', numeric: true },
        { kind: 'average', label: 'Avg', numeric: true },
      ],
    },
    { name: 'isBillable', label: 'Billable', kind: 'icon', boolean: true, toggleable: true },
    {
      name: 'hourlyRate',
      label: 'Hourly rate',
      money: 'usd',
      alignment: 'end',
      sortable: true,
      toggleable: true,
      copyable: true,
    },
    {
      name: 'totalCost',
      label: 'Total cost',
      money: 'usd',
      alignment: 'end',
      sortable: true,
      summaries: [{ kind: 'sum', money: 'usd' }],
    },
  ],
  filters: (ctx) => [
    {
      name: 'employee',
      kind: 'select',
      label: 'Employee',
      attribute: 'employeeId',
      options: relationFilterOptions(ctx, 'employees'),
    },
    {
      name: 'project',
      kind: 'select',
      label: 'Project',
      attribute: 'projectId',
      options: relationFilterOptions(ctx, 'projects'),
    },
    { name: 'is_billable', kind: 'ternary', label: 'Billable', attribute: 'isBillable' },
    {
      name: 'date_range',
      kind: 'filter',
      label: 'Date range',
      // Custom from/until DatePickers in source; the descriptor has no
      // filter-form schema, so only predicate + indicators are declared.
      // TODO-VERIFY: engine rendering of the date-range filter form.
      apply: (record, value) => {
        const range = (value ?? {}) as { from?: string; until?: string };
        const date = String(record.date ?? '').slice(0, 10);
        if (range.from && date < range.from) return false;
        if (range.until && date > range.until) return false;
        return true;
      },
      indicators: (value) => {
        const range = (value ?? {}) as { from?: string; until?: string };
        return [
          ...(range.from ? [`From ${range.from}`] : []),
          ...(range.until ? [`Until ${range.until}`] : []),
        ];
      },
    },
  ],
  defaultSort: { column: 'date', direction: 'desc' },
  // TimesheetStats (project-timesheets.md §6), bound to the filtered
  // query. The computed-but-unshown avgHoursPerDay is not displayed.
  headerStats: (records) => {
    const now = new Date();
    // Current week start–end; week start day not specified in spec —
    // Monday assumed (Laravel startOfWeek default). TODO-VERIFY.
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    const iso = (d: Date) => d.toISOString().slice(0, 10);
    const weekHours = records
      .filter((r) => {
        const date = String(r.date ?? '').slice(0, 10);
        return date >= iso(monday) && date <= iso(sunday);
      })
      .reduce((sum, r) => sum + num(r.hours), 0);
    const billablePercent =
      records.length === 0
        ? 0
        : Math.round((records.filter((r) => r.isBillable).length / records.length) * 100);
    return [
      { label: 'Hours This Week', value: weekHours.toFixed(1), color: 'success' },
      { label: 'Billable %', value: `${billablePercent}%`, color: 'info' },
      {
        label: 'Total Entries',
        value: records.length.toLocaleString('en-US'),
        color: 'warning',
      },
      {
        label: 'Total Cost',
        value: `$${Math.round(records.reduce((sum, r) => sum + num(r.totalCost), 0))}`,
        color: 'primary',
      },
    ];
  },
  recordActions: [
    {
      // Icon-button only, no label/tooltip in source; flips is_billable,
      // disabled when the entry date is before 7 days ago. DemoActionDef
      // color is static, so the success/gray swap cannot be expressed —
      // TODO-VERIFY dynamic action color; icon still swaps.
      name: 'toggle_billable',
      label: 'Toggle billable',
      variant: 'icon-button',
      color: 'success',
      icon: (record) => (record?.isBillable ? 'currency-dollar' : 'no-symbol'),
      disabled: (record) => {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 7);
        return String(record?.date ?? '').slice(0, 10) < cutoff.toISOString().slice(0, 10);
      },
      run: (ctx, record) => {
        if (!record) return;
        ctx.store.update('timesheets', record.id, { isBillable: !record.isBillable });
      },
    },
    editAction('timesheets'),
    // No row Delete (project-timesheets.md §4).
  ],
  bulkActions: [
    {
      name: 'mark_billable',
      label: 'Mark billable',
      icon: 'currency-dollar',
      color: 'success',
      requiresConfirmation: true,
      run: (ctx, _record, _data, selected) => {
        // No 7-day guard on bulk, no toast (project-timesheets.md §4).
        for (const row of selected ?? []) {
          ctx.store.update('timesheets', row.id, { isBillable: true });
        }
      },
    },
    {
      name: 'mark_non_billable',
      label: 'Mark non-billable',
      icon: 'no-symbol',
      color: 'gray',
      requiresConfirmation: true,
      run: (ctx, _record, _data, selected) => {
        for (const row of selected ?? []) {
          ctx.store.update('timesheets', row.id, { isBillable: false });
        }
      },
    },
    blockedDeleteAction(),
  ],
  // Bulk delete blocked; there is no row delete to block.
  tableDeleteBlocked: true,
  createDefaults: () => ({
    date: today(),
    minutes: 0,
    isBillable: true,
    taskId: null,
    description: null,
    totalCost: 0,
  }),
  // Server-side recompute on create/edit: total_cost = hours × hourly_rate.
  // Minutes are stored but never affect cost (project-timesheets.md §3).
  beforeSave: (ctx, data) => {
    let hourlyRate = data.hourlyRate;
    if (hourlyRate == null && data.employeeId) {
      hourlyRate = ctx.get('employees', data.employeeId)?.hourlyRate ?? hourlyRate;
    }
    return {
      ...data,
      hourlyRate,
      totalCost: timesheetTotal(data.hours, hourlyRate),
    };
  },
};

export const projectResources: ResourceDef[] = [
  projectsResource,
  tasksResource,
  timesheetsResource,
];
