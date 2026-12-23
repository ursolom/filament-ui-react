/**
 * Final-integration fixes: server select-all return handling,
 * embedded ErrorPage, list/manage page label parity.
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataTable } from '../src/components/tables/DataTable';
import { ErrorPage } from '../src/components/panels/ErrorPage';
import { ListRecordsPage } from '../src/components/panels/ListRecordsPage';
import { NotificationProvider } from '../src/components/notifications';

interface Row {
  id: string;
  name: string;
}

const page: Row[] = [
  { id: '1', name: 'Alpha' },
  { id: '2', name: 'Beta' },
];
const all: Row[] = [...page, { id: '3', name: 'Gamma' }];

describe('server select-all-matching', () => {
  it('merges returned records into selection and bulk actions', async () => {
    const onRun = vi.fn();
    render(
      <NotificationProvider>
        <DataTable<Row>
          records={page}
          columns={[{ name: 'name', label: 'Name' }]}
          serverSide
          totalRecords={3}
          totalSelectableRecords={3}
          onSelectAllMatching={async () => all}
          bulkActions={[{ name: 'archive', label: 'Archive', onRun }]}
        />
      </NotificationProvider>,
    );
    await userEvent.click(screen.getAllByLabelText('Select record')[0]);
    await userEvent.click(
      screen.getByRole('button', { name: 'Select all 3 records' }),
    );
    await waitFor(() =>
      expect(screen.getByText(/3 records selected/)).toBeInTheDocument(),
    );
    await userEvent.click(screen.getByRole('button', { name: /Archive/ }));
    await waitFor(() => expect(onRun).toHaveBeenCalled());
    const ctx = onRun.mock.calls[0][0] as { records?: Row[] };
    expect(ctx.records?.map((r) => r.id).sort()).toEqual(['1', '2', '3']);
  });
});

describe('ErrorPage embedded', () => {
  it('renders heading/status/back without simple-layout landmarks', async () => {
    const onHome = vi.fn();
    const { container } = render(
      <ErrorPage
        embedded
        status={404}
        homeUrl={null}
        homeLabel="Back to Welcome"
        onHome={onHome}
      />,
    );
    expect(
      screen.getByRole('heading', { name: 'Page not found' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Error 404')).toBeInTheDocument();
    expect(container.querySelector('.fi-simple-layout')).toBeNull();
    expect(container.querySelector('main')).toBeNull();
    await userEvent.click(
      screen.getByRole('button', { name: 'Back to Welcome' }),
    );
    expect(onHome).toHaveBeenCalledTimes(1);
  });
});

describe('ListRecordsPage labels', () => {
  it('derives heading and breadcrumb target from model labels', () => {
    render(
      <NotificationProvider>
        <ListRecordsPage<Row>
          modelLabel="Product"
          modelLabelPlural="Products"
          listUrl="/admin/shop/products"
          table={{ records: page, columns: [{ name: 'name', label: 'Name' }] }}
        />
      </NotificationProvider>,
    );
    expect(
      screen.getByRole('heading', { name: 'Products' }),
    ).toBeInTheDocument();
    // Single default breadcrumb is the current page (plain text,
    // aria-current) per Breadcrumbs contract; listUrl targets it
    // when a host appends further trail items.
    expect(screen.getByText('Products', { selector: '[aria-current]' })).toBeInTheDocument();
  });
});

describe('deferred filters reset', () => {
  it('Reset clears applied filters immediately, without Apply', async () => {
    render(
      <NotificationProvider>
        <DataTable<Row>
          records={[...page, { id: '3', name: 'Gamma' }]}
          columns={[{ name: 'name', label: 'Name' }]}
          filtersLayout="above-content"
          deferFilters
          initialQuery={{
            filters: {
              qb: {
                type: 'group',
                boolean: 'and',
                rules: [
                  { type: 'constraint', field: 'name', operator: 'contains', value: 'Alpha' },
                ],
              },
            } as never,
          }}
          filters={[
            {
              name: 'qb',
              kind: 'query-builder',
              label: 'Rules',
              constraints: [{ name: 'name', label: 'Name', type: 'text' }],
            } as never,
          ]}
        />
      </NotificationProvider>,
    );
    // Applied rule filters to Alpha only.
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.queryByText('Beta')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(screen.getByText('Beta')).toBeInTheDocument());
    expect(screen.getByText('Gamma')).toBeInTheDocument();
  });
});

describe('syncQueryToUrl restore', () => {
  it('restores search from the URL on mount', async () => {
    window.history.replaceState(null, '', '/admin/shop/products?tableSearch=Alpha');
    try {
      render(
        <NotificationProvider>
          <DataTable<Row>
            records={[...page, { id: '3', name: 'Gamma' }]}
            columns={[{ name: 'name', label: 'Name', searchable: true }]}
            searchable
            searchDebounceMs={0}
            syncQueryToUrl
          />
        </NotificationProvider>,
      );
      await waitFor(() =>
        expect(screen.queryByText('Beta')).not.toBeInTheDocument(),
      );
      expect(screen.getByText('Alpha')).toBeInTheDocument();
    } finally {
      window.history.replaceState(null, '', '/');
    }
  });
});
