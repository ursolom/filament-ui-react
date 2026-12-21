/**
 * Demo data-format regressions: relation table headers are the bare
 * relation name (Customer/Department, not "Customer name"), budget is
 * formatted currency, progress renders a bar, order dates read
 * "Dec 20, 2026", tab badges match the filtered row count, and
 * employee rows stay single-line (nowrap cells).
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ALL_RESOURCES } from '../src/demo/panels/admin/resources';
import { DemoRoot } from '../src/demo/DemoRoot';
import { setSimulatedLatencyMs } from '../src/demo/lib/latency';
import type { DemoCtx, DemoRecord } from '../src/demo/types';
import type { ColumnDef } from '../src/components/tables/types';
import { buildSeedState } from '../src/demo/lib/seed';

setSimulatedLatencyMs(0);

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

function leafColumns(
  columns: ColumnDef<DemoRecord>[],
): ColumnDef<DemoRecord>[] {
  return columns.flatMap((column) =>
    column.columns?.length ? leafColumns(column.columns) : [column],
  );
}

function tabBadge(label: string): string {
  const item = [...document.querySelectorAll('.fi-tabs-item')].find(
    (el) => el.querySelector('.fi-tabs-item-label')?.textContent === label,
  );
  return item?.textContent?.replace(label, '').trim() ?? '';
}

describe('demo data format', () => {
  it('no resource or relation-manager header ends in " name"', () => {
    const ctx = seedCtx();
    for (const def of ALL_RESOURCES) {
      const columns = leafColumns(def.columns(ctx));
      for (const manager of def.relationManagers ?? []) {
        columns.push(
          ...leafColumns(manager.columns(ctx, { id: 'parent_1' })),
        );
      }
      if (def.manageRelated) {
        columns.push(
          ...leafColumns(
            def.manageRelated.manager.columns(ctx, { id: 'parent_1' }),
          ),
        );
      }
      for (const column of columns) {
        expect(column.label ?? '', `${def.label}.${column.name}`).not.toMatch(
          /.+ name$/,
        );
      }
    }
  });

  it('projects: Department header, currency budget, progress bar', async () => {
    render(<DemoRoot pathname="/admin/projects" navigate={vi.fn()} />);
    await waitFor(() =>
      expect(document.body.textContent).toContain('Website Redesign'),
    );
    const headers = screen
      .getAllByRole('columnheader')
      .map((el) => el.textContent?.trim());
    expect(headers).toContain('Department');
    expect(headers).not.toContain('Department name');
    // Budget renders as formatted USD currency, not a raw number.
    expect(document.body.textContent).toMatch(
      /\$\d{1,3}(?:,\d{3})+\.\d{2}/,
    );
    const bars = screen.getAllByRole('progressbar', { name: 'Progress' });
    expect(bars.length).toBeGreaterThan(0);
    for (const bar of bars) {
      const now = Number(bar.getAttribute('aria-valuenow'));
      expect(now).toBeGreaterThanOrEqual(0);
      expect(now).toBeLessThanOrEqual(100);
      expect(bar.parentElement?.textContent).toMatch(/\d+%/);
    }
  });

  it('orders: Customer header, "Dec 20, 2026" dates, tab counts follow search', async () => {
    render(<DemoRoot pathname="/admin/shop/orders" navigate={vi.fn()} />);
    await waitFor(() =>
      expect(document.body.textContent).toContain('ORD-'),
    );
    const headers = screen
      .getAllByRole('columnheader')
      .map((el) => el.textContent?.trim());
    expect(headers).toContain('Customer');
    expect(headers).not.toContain('Customer name');
    expect(document.body.textContent).toMatch(
      /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, \d{4}/,
    );
    const total = document.body.textContent?.match(
      /Showing 1 to 10 of (\d+)/,
    )?.[1];
    expect(total).toBeTruthy();
    expect(tabBadge('All')).toBe(total);

    await userEvent.type(
      screen.getByPlaceholderText('Search'),
      'ORD-10000',
    );
    await waitFor(
      () =>
        expect(document.body.textContent).toContain('Showing 1 to 1 of 1'),
      { timeout: 3000 },
    );
    await waitFor(() => expect(tabBadge('All')).toBe('1'), { timeout: 3000 });
  });

  it('employees: every text cell is single-line (nowrap)', async () => {
    render(<DemoRoot pathname="/admin/hr/employees" navigate={vi.fn()} />);
    await waitFor(() =>
      expect(document.body.textContent).toContain('@example.com'),
    );
    const items = document.querySelectorAll('tbody .fi-ta-text-item');
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      expect(item.className).toContain('whitespace-nowrap');
    }
  });
});
