/** Tables audit fix: server summary contract (all-scope totals in
 *  server mode), response mapping, FilterForm coverage. */
import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DataTable } from '../src/components/tables/DataTable';
import { FilterForm } from '../src/components/tables/filters';
import { mapTableResponse } from '../src/components/tables/types';
import { NotificationProvider } from '../src/components/notifications/NotificationProvider';

interface Row { id: string; name: string; price: number }
const columns = [
  { name: 'name', label: 'Name' },
  { name: 'price', label: 'Price', summaries: [
    { kind: 'sum' as const, scope: 'page' as const },
    { kind: 'sum' as const, scope: 'all' as const, label: 'Total' },
  ] },
];

describe('tables-summary', () => {
  it('mapTableResponse extracts summaries (top-level and meta)', () => {
    expect(mapTableResponse({ data: [], total: 0, summaries: { price: [{ kind: 'sum', value: 99 }] } }).summaries)
      .toEqual({ price: [{ kind: 'sum', value: 99 }] });
    expect(mapTableResponse({ data: [], meta: { total: 0, summaries: { price: [{ value: 5 }] } } }).summaries)
      .toEqual({ price: [{ value: 5 }] });
  });

  it('dataSource summaries render all-records total in server mode', async () => {
    render(
      <NotificationProvider>
        <DataTable<Row>
          columns={columns}
          dataSource={async () => ({
            records: [{ id: '1', name: 'Alpha', price: 10 }],
            total: 100,
            summaries: { price: [{ kind: 'sum', value: 12345 }] },
          })}
        />
      </NotificationProvider>,
    );
    expect(await screen.findByText('12,345')).toBeInTheDocument();
    expect(screen.getByText('All records')).toBeInTheDocument();
    expect(screen.getByText('This page')).toBeInTheDocument();
  });

  it('serverSide + serverSummaries prop renders all total', () => {
    render(
      <NotificationProvider>
        <DataTable<Row>
          columns={columns}
          records={[{ id: '1', name: 'Alpha', price: 10 }]}
          serverSide
          totalRecords={50}
          serverSummaries={{ price: [{ kind: 'sum', label: 'Total', value: 777 }] }}
        />
      </NotificationProvider>,
    );
    expect(screen.getByText('777')).toBeInTheDocument();
  });

  it('without a contract, all-scope stays hidden in server mode (no page-as-total)', async () => {
    render(
      <NotificationProvider>
        <DataTable<Row>
          columns={columns}
          dataSource={async () => ({ records: [{ id: '1', name: 'Alpha', price: 10 }], total: 100 })}
        />
      </NotificationProvider>,
    );
    await waitFor(() => expect(screen.getByText('Alpha')).toBeInTheDocument());
    expect(screen.queryByText('All records')).not.toBeInTheDocument();
  });

  it('client mode still computes all-scope from filtered records', () => {
    render(
      <NotificationProvider>
        <DataTable<Row>
          columns={columns}
          records={[
            { id: '1', name: 'Alpha', price: 10 },
            { id: '2', name: 'Beta', price: 20 },
          ]}
          paginated={false}
        />
      </NotificationProvider>,
    );
    expect(screen.getAllByText('30').length).toBeGreaterThan(0);
  });

  it('FilterForm renders filter controls', () => {
    render(
      <FilterForm
        filters={[{ name: 'status', kind: 'select', label: 'Status', options: [{ value: 'a', label: 'Active' }] }]}
        state={{}}
        onChange={() => {}}
      />,
    );
    expect(screen.getByText('Status')).toBeInTheDocument();
  });
});
