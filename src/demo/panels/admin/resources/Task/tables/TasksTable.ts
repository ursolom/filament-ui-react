/** Tasks table columns/filters, reused project-scoped by the Project manager. */

import {
  enumOptions,
  badgeColumn,
  relationFilterOptions,
} from '../../shared/projects';
import {
  type DemoCtx,
  type DemoRecord,
} from '../../../../../types';
import {
  type ColumnDef,
  type FilterDef,
} from '../../../../../../components/tables/types';
import {
  TASK_PRIORITY,
  TASK_STATUS,
} from '../../../../../../state/enums';

/* ------------------------------------------------------------------ */
/* DEMO-RESOURCE-014 — Tasks (table reused project-scoped, §5.1)       */
/* ------------------------------------------------------------------ */

/**
 * Full Tasks table columns; `projectScoped` removes the project column
 * (project-tasks.md §4, projects.md §5.1). Grouping (project/status/
 * priority/assignee) and overdue row highlighting have no descriptor
 * fields — TODO-VERIFY engine support; not invented here.
 */
export const taskColumns = (ctx: DemoCtx, projectScoped: boolean): ColumnDef<DemoRecord>[] => [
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
          label: 'Project',
          sortable: true,
          searchable: true,
          getState: (record: DemoRecord) => ctx.rel('projects', record.projectId, 'name'),
        } satisfies ColumnDef<DemoRecord>,
      ]),
  {
    name: 'assignedTo',
    label: 'Assignee',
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

export const taskFilters = (ctx: DemoCtx, projectScoped: boolean): FilterDef<DemoRecord>[] => [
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
