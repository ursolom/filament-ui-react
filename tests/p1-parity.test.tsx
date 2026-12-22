/**
 * P1 parity fixes (docs/OVERNIGHT_SUMMARY.md): table grouping,
 * record danger tints, stackedOnMobile, Order ship_and_notify +
 * inline customer create, Payments order scoping, Timesheet
 * task-by-project options, CustomerGrowth filter reactivity.
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DataTable } from '../src/components/tables/DataTable';
import { NotificationProvider } from '../src/components/notifications';

interface Row {
  id: string;
  name: string;
  projectId: string;
  createdAt: string;
  overdue?: boolean;
}

const rows: Row[] = [
  { id: '1', name: 'Alpha', projectId: 'p1', createdAt: '2026-12-20T09:00:00Z', overdue: true },
  { id: '2', name: 'Beta', projectId: 'p2', createdAt: '2026-12-20T15:00:00Z' },
  { id: '3', name: 'Gamma', projectId: 'p1', createdAt: '2026-12-21T09:00:00Z' },
];

const projectNames: Record<string, string> = { p1: 'Apollo', p2: 'Zeus' };

function renderTable(extra: Record<string, unknown> = {}) {
  return render(
    <NotificationProvider>
      <DataTable<Row>
        records={rows}
        columns={[{ name: 'name', label: 'Name' }]}
        paginated={false}
        {...extra}
      />
    </NotificationProvider>,
  );
}

describe('DataTable grouping engine support', () => {
  it('shows the group selector for a single defined group and groups by date value', async () => {
    renderTable({
      groups: [
        {
          name: 'createdAt',
          label: 'Order date',
          collapsible: true,
          getValue: (record: Row) => record.createdAt.slice(0, 10),
          getTitle: (value: unknown) => `Date ${String(value)}`,
        },
      ],
    });
    const select = screen.getByLabelText('Group by');
    await userEvent.selectOptions(select, 'createdAt');
    // Two orders on the same day share one date group header.
    expect(screen.getByText('Date 2026-12-20')).toBeInTheDocument();
    expect(screen.getByText('Date 2026-12-21')).toBeInTheDocument();
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
    // Collapsible: clicking the header hides that group's rows.
    await userEvent.click(screen.getByText('Date 2026-12-20'));
    await waitFor(() =>
      expect(screen.queryByText('Alpha')).not.toBeInTheDocument(),
    );
    expect(screen.getByText('Gamma')).toBeInTheDocument();
  });

  it('groups by a relation value resolved through getValue', async () => {
    renderTable({
      groups: [
        {
          name: 'project.name',
          label: 'Project',
          getValue: (record: Row) => projectNames[record.projectId],
        },
      ],
    });
    await userEvent.selectOptions(screen.getByLabelText('Group by'), 'project.name');
    expect(screen.getByText('Apollo')).toBeInTheDocument();
    expect(screen.getByText('Zeus')).toBeInTheDocument();
  });

  it('applies recordClasses danger tint only to matching rows', () => {
    const { container } = renderTable({
      recordClasses: (record: Row) =>
        record.overdue ? 'fi-record-danger' : undefined,
    });
    const tinted = container.querySelectorAll('tr.fi-record-danger');
    expect(tinted).toHaveLength(1);
    expect(tinted[0].textContent).toContain('Alpha');
  });

  it('marks the table stacked-on-mobile when requested', () => {
    const { container } = renderTable({ stackedOnMobile: true });
    expect(container.querySelector('.fi-ta-stacked-on-mobile')).not.toBeNull();
  });
});

/* ------------------------------------------------------------------ */
/* Descriptor-level P1 definitions against the seeded demo state       */
/* ------------------------------------------------------------------ */

import { buildSeedState } from '../src/demo/lib/seed';
import { CustomerResource } from '../src/demo/panels/admin/resources/Customer/CustomerResource';
import { customerAddressesRelationManager } from '../src/demo/panels/admin/resources/Customer/relation-managers/AddressesRelationManager';
import { brandAddressesRelationManager } from '../src/demo/panels/admin/resources/Brand/relation-managers/AddressesRelationManager';
import { DepartmentResource } from '../src/demo/panels/admin/resources/Department/DepartmentResource';
import { OrderResource } from '../src/demo/panels/admin/resources/Order/OrderResource';
import { projectTasksRelationManager } from '../src/demo/panels/admin/resources/Project/relation-managers/TasksRelationManager';
import { TaskResource } from '../src/demo/panels/admin/resources/Task/TaskResource';
import { taskRecordClasses } from '../src/demo/panels/admin/resources/Task/tables/TasksTable';
import { TimesheetResource } from '../src/demo/panels/admin/resources/Timesheet/TimesheetResource';
import type { DemoCtx, DemoRecord } from '../src/demo/types';

function seedCtx(): DemoCtx {
  const state = buildSeedState('demo');
  const all = (collection: never, includeTrashed = false) =>
    Object.values(state.entities[collection]).filter(
      (record) =>
        includeTrashed ||
        !(record as { deletedAt?: string | null }).deletedAt,
    ) as unknown as DemoRecord[];
  const get = (collection: never, id: unknown) =>
    id
      ? ((state.entities[collection] as Record<string, DemoRecord>)[
          String(id)
        ] ?? null)
      : null;
  return {
    state,
    all,
    get,
    rel: (collection: never, id: unknown, field = 'name') => {
      const record = get(collection, id);
      return record ? String(record[field] ?? '') : '';
    },
    navigate: () => undefined,
    toast: () => undefined,
    notifyDb: () => undefined,
    store: {},
  } as unknown as DemoCtx;
}

describe('P1 descriptor definitions', () => {
  it('Orders: one collapsible date group "Order date", not default', () => {
    const ctx = seedCtx();
    const groups = OrderResource.groups!(ctx);
    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({ label: 'Order date', collapsible: true });
    expect(OrderResource.defaultGroup).toBeUndefined();
    const order = ctx.all('orders')[0];
    expect(groups[0].getValue!(order)).toBe(String(order.createdAt).slice(0, 10));
  });

  it('Tasks: project/status/priority/assignee groups, scoped variant drops project', () => {
    const ctx = seedCtx();
    expect(TaskResource.groups!(ctx).map((g) => g.label)).toEqual([
      'Project',
      'Status',
      'Priority',
      'Assignee',
    ]);
    expect(TaskResource.groups!(ctx).every((g) => !g.collapsible)).toBe(true);
    const parent = ctx.all('projects')[0];
    expect(
      projectTasksRelationManager.groups!(ctx, parent).map((g) => g.label),
    ).toEqual(['Status', 'Priority', 'Assignee']);
    const task = ctx.all('tasks')[0];
    const projectGroup = TaskResource.groups!(ctx)[0];
    expect(projectGroup.getValue!(task)).toBe(
      ctx.rel('projects', task.projectId, 'name'),
    );
    expect(TaskResource.groups!(ctx)[1].getTitle!('in_progress', [])).toBe(
      'In Progress',
    );
  });

  it('Timesheets: collapsible Employee/Project/Date groups', () => {
    const ctx = seedCtx();
    const groups = TimesheetResource.groups!(ctx);
    expect(groups.map((g) => g.label)).toEqual(['Employee', 'Project', 'Date']);
    expect(groups.every((g) => g.collapsible)).toBe(true);
    const entry = ctx.all('timesheets')[0];
    expect(groups[2].getValue!(entry)).toBe(String(entry.date).slice(0, 10));
  });

  it('overdue tint: incomplete past-due only, never completed', () => {
    const today = '2026-12-22';
    expect(
      taskRecordClasses({ id: '1', status: 'todo', dueDate: '2026-12-21' }, today),
    ).toBe('fi-record-danger');
    expect(
      taskRecordClasses(
        { id: '2', status: 'completed', dueDate: '2026-12-21' },
        today,
      ),
    ).toBeUndefined();
    expect(
      taskRecordClasses({ id: '3', status: 'todo', dueDate: '2026-12-22' }, today),
    ).toBeUndefined();
    expect(
      taskRecordClasses({ id: '4', status: 'todo', dueDate: null }, today),
    ).toBeUndefined();
  });

  it('department tint: over a positive headcount limit only', () => {
    const ctx = seedCtx();
    const department = ctx.all('departments')[0];
    const count = ctx
      .all('employees')
      .filter((e) => e.departmentId === department.id).length;
    expect(
      DepartmentResource.recordClasses!(
        { ...department, headcountLimit: Math.max(0, count - 1) },
        ctx,
      ),
    ).toBe(count > 0 ? 'fi-record-danger' : undefined);
    expect(
      DepartmentResource.recordClasses!(
        { ...department, headcountLimit: 0 },
        ctx,
      ),
    ).toBeUndefined();
    expect(
      DepartmentResource.recordClasses!(
        { ...department, headcountLimit: count + 5 },
        ctx,
      ),
    ).toBeUndefined();
  });

  it('stackedOnMobile: Customers and customer Addresses only', () => {
    expect(CustomerResource.stackedOnMobile).toBe(true);
    expect(customerAddressesRelationManager.stackedOnMobile).toBe(true);
    expect(brandAddressesRelationManager.stackedOnMobile).toBe(false);
  });
});

/* ------------------------------------------------------------------ */
/* Order ship_and_notify + inline create customer                      */
/* ------------------------------------------------------------------ */

import { vi } from 'vitest';
import { toActionDef } from '../src/demo/engine/actions';
import { FieldRenderer } from '../src/demo/engine/form/FieldRenderer';
import { orderDetailsFields } from '../src/demo/panels/admin/resources/Order/schemas/OrderFormSchema';

describe('Order ship slide-over', () => {
  it('exposes ship_and_notify extra footer action with documented label/color', () => {
    const ctx = seedCtx();
    const ship = OrderResource.recordActions as Exclude<
      typeof OrderResource.recordActions,
      'default' | undefined
    >;
    const shipDef = ship.find((a) => a.name === 'ship')!;
    expect(shipDef.slideOver).toBe(true);
    expect(shipDef.submitLabel).toBe('Ship');
    expect(shipDef.extraModalActions).toHaveLength(1);
    expect(shipDef.extraModalActions![0]).toMatchObject({
      name: 'ship_and_notify',
      label: 'Ship & notify customer',
      color: 'info',
      successTitle: 'Order shipped & customer notified',
    });
    const actionDef = toActionDef(shipDef, ctx);
    expect(actionDef.modal?.extraActions?.[0]).toMatchObject({
      name: 'ship_and_notify',
      label: 'Ship & notify customer',
      color: 'info',
    });
  });

  it('ship_and_notify ships, overwrites notes, toasts and closes', async () => {
    const updates: unknown[] = [];
    const toasts: unknown[] = [];
    const ctx = {
      ...seedCtx(),
      store: {
        update: (...args: unknown[]) => updates.push(args),
      },
      toast: (input: unknown) => toasts.push(input),
    } as unknown as DemoCtx;
    const shipDef = (
      OrderResource.recordActions as { name: string }[]
    ).find((a) => a.name === 'ship') as never;
    const extra = toActionDef(shipDef, ctx).modal!.extraActions![0];
    const close = vi.fn();
    await extra.onClick({
      data: { notes: 'Leave at door' },
      record: { id: 'o1', status: 'processing' },
      submit: async () => true,
      close,
    });
    expect(updates).toEqual([
      ['orders', 'o1', { status: 'shipped', notes: 'Leave at door' }],
    ]);
    expect(toasts).toEqual([
      { title: 'Order shipped & customer notified', status: 'success' },
    ]);
    expect(close).toHaveBeenCalledOnce();
  });
});

describe('Order inline create customer', () => {
  it('customer select carries the documented create-option form', () => {
    const customer = orderDetailsFields().find((f) => f.name === 'customerId')!;
    expect(customer.createOption?.heading).toBe('Create customer');
    expect(customer.createOption?.submitLabel).toBe('Create customer');
    expect(
      customer.createOption?.fields.map((f) => [f.name, f.label, f.required]),
    ).toEqual([
      ['name', 'Name', true],
      ['email', 'Email address', true],
      ['phone', 'Phone', undefined],
    ]);
  });

  it('creates the customer and selects it from the modal', async () => {
    const created: unknown[] = [];
    const ctx = {
      ...seedCtx(),
      store: {
        create: (collection: string, data: Record<string, unknown>) => {
          created.push([collection, data]);
          return { id: 'new-customer', ...data };
        },
      },
    } as unknown as DemoCtx;
    const field = orderDetailsFields().find((f) => f.name === 'customerId')!;
    const onChange = vi.fn();
    render(
      <NotificationProvider>
        <FieldRenderer
          field={field}
          data={{ customerId: null }}
          errors={{}}
          ctx={ctx}
          operation="create"
          onChange={onChange}
        />
      </NotificationProvider>,
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Create customer' }),
    );
    // The modal's mount/focus timing wipes keystrokes typed in the
    // same tick it opens; let it settle first.
    await new Promise((resolve) => setTimeout(resolve, 100));
    await userEvent.type(screen.getByLabelText(/Name/), 'Ada Lovelace');
    await userEvent.type(
      screen.getByLabelText(/Email address/),
      'ada@example.com',
    );
    // Submit button shares the heading text; it is the last match.
    const submits = screen.getAllByRole('button', { name: 'Create customer' });
    await userEvent.click(submits[submits.length - 1]);
    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith({ customerId: 'new-customer' }),
    );
    expect(created).toEqual([
      [
        'customers',
        expect.objectContaining({
          name: 'Ada Lovelace',
          email: 'ada@example.com',
        }),
      ],
    ]);
  });
});

/* ------------------------------------------------------------------ */
/* Payments order scoping + Timesheet task-by-project options          */
/* ------------------------------------------------------------------ */

import { optionsFor } from '../src/demo/engine/form/form-data';
import { customerPaymentsRelationManager } from '../src/demo/panels/admin/resources/Customer/relation-managers/PaymentsRelationManager';

describe('Customer Payments order scoping', () => {
  it('order options are restricted to the parent customer orders', () => {
    const ctx = seedCtx();
    const field = customerPaymentsRelationManager.form!.sections[0].fields.find(
      (f) => f.name === 'orderId',
    )!;
    // Hidden on edit, shown on create (shop-customers.md §5.2).
    expect(field.visibleWhen!({}, 'create')).toBe(true);
    expect(field.visibleWhen!({}, 'edit')).toBe(false);
    const customer = ctx
      .all('customers')
      .find((c) => ctx.all('orders', true).some((o) => o.customerId === c.id))!;
    const expected = ctx
      .all('orders', true)
      .filter((o) => o.customerId === customer.id)
      .map((o) => o.id)
      .sort();
    const options = optionsFor(field, ctx, {}, customer);
    expect(options.map((o) => o.value).sort()).toEqual(expected);
    expect(options.length).toBeLessThan(ctx.all('orders', true).length);
    // Rows stay scoped through the customer's orders as before.
    const rows = customerPaymentsRelationManager.rows(ctx, customer);
    const orderIds = new Set(expected);
    expect(rows.every((r) => orderIds.has(String(r.orderId)))).toBe(true);
  });
});

describe('Timesheet task-by-project options', () => {
  it('task options follow the selected project, all tasks when unset', () => {
    const ctx = seedCtx();
    const field = TimesheetResource.form.sections[0].fields.find(
      (f) => f.name === 'taskId',
    )!;
    const all = optionsFor(field, ctx, {});
    expect(all).toHaveLength(ctx.all('tasks').length);
    const project = ctx
      .all('projects')
      .find(
        (p) =>
          ctx.all('tasks').some((t) => t.projectId === p.id) &&
          ctx.all('tasks').some((t) => t.projectId !== p.id),
      )!;
    const scoped = optionsFor(field, ctx, { projectId: project.id });
    const expected = ctx
      .all('tasks')
      .filter((t) => t.projectId === project.id)
      .map((t) => t.id)
      .sort();
    expect(scoped.map((o) => o.value).sort()).toEqual(expected);
    expect(scoped.length).toBeLessThan(all.length);
  });
});

/* ------------------------------------------------------------------ */
/* CustomerGrowth filter reactivity                                    */
/* ------------------------------------------------------------------ */

import { customersInDateRange } from '../src/demo/panels/admin/widgets/shop/CustomerGrowthWidget';
import { byMonth } from '../src/demo/lib/metrics';

describe('CustomerGrowth filter reactivity', () => {
  const customers = [
    { id: '1', createdAt: '2026-01-15T00:00:00Z' },
    { id: '2', createdAt: '2026-06-15T00:00:00Z' },
    { id: '3', createdAt: '2026-12-15T00:00:00Z' },
  ] as DemoRecord[];

  it('no date filter keeps every customer', () => {
    expect(customersInDateRange(customers, null, null)).toHaveLength(3);
  });

  it('start/end dates scope customers by created_at, inclusive', () => {
    expect(
      customersInDateRange(customers, '2026-06-01', '2026-06-30').map(
        (c) => c.id,
      ),
    ).toEqual(['2']);
    expect(
      customersInDateRange(customers, '2026-06-15', null).map((c) => c.id),
    ).toEqual(['2', '3']);
    expect(
      customersInDateRange(customers, null, '2026-06-15').map((c) => c.id),
    ).toEqual(['1', '2']);
    // A range excluding everything yields an empty chart series.
    const none = customersInDateRange(customers, '2027-01-01', null);
    expect(none).toHaveLength(0);
    expect(byMonth(none, 'createdAt').every((v) => v === 0)).toBe(true);
  });
});
