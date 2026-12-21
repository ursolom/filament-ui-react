/**
 * Phase 7 QA — DataTable search/sort/filter/selection.
 */
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DataTable } from '../src/components/tables/DataTable';
import { NotificationProvider } from '../src/components/notifications';

interface Row {
  id: string;
  name: string;
  price: number;
  status: string;
}

const rows: Row[] = [
  { id: '1', name: 'Alpha', price: 30, status: 'active' },
  { id: '2', name: 'Beta', price: 10, status: 'draft' },
  { id: '3', name: 'Gamma', price: 20, status: 'active' },
];

function renderTable(extra: Record<string, unknown> = {}) {
  return render(
    <NotificationProvider>
      <DataTable<Row>
        records={rows}
        columns={[
          { name: 'name', label: 'Name', sortable: true, searchable: true },
          { name: 'price', label: 'Price', sortable: true },
          { name: 'status', label: 'Status' },
        ]}
        searchable
        searchDebounceMs={0}
        selectable
        paginated={false}
        filters={[
          {
            name: 'status',
            kind: 'select',
            label: 'Status',
            options: [
              { value: 'active', label: 'Active' },
              { value: 'draft', label: 'Draft' },
            ],
          },
        ]}
        {...extra}
      />
    </NotificationProvider>,
  );
}

function bodyNames(): string[] {
  return screen
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getAllByRole('cell')[1]?.textContent ?? '');
}

describe('DataTable', () => {
  it('renders all records', () => {
    renderTable();
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
    expect(screen.getByText('Gamma')).toBeInTheDocument();
  });

  it('search filters rows and clear restores', async () => {
    renderTable();
    const search = screen.getByPlaceholderText(/search/i);
    await userEvent.type(search, 'alph');
    await waitFor(() => expect(screen.queryByText('Beta')).not.toBeInTheDocument());
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    await userEvent.clear(search);
    await waitFor(() => expect(screen.getByText('Beta')).toBeInTheDocument());
  });

  it('sort header toggles ascending/descending with aria-sort', async () => {
    renderTable();
    const priceHeader = screen.getByRole('button', { name: /price/i });
    await userEvent.click(priceHeader);
    await waitFor(() => expect(bodyNames()[0]).toContain('Beta'));
    await userEvent.click(priceHeader);
    await waitFor(() => expect(bodyNames()[0]).toContain('Alpha'));
    const th = priceHeader.closest('th');
    expect(th?.getAttribute('aria-sort')).toBeTruthy();
  });

  it('selection reports ids and shows count', async () => {
    const onSelectionChange = vi.fn();
    renderTable({ onSelectionChange });
    const checkboxes = screen.getAllByRole('checkbox');
    // first checkbox is select-all; pick first row checkbox
    await userEvent.click(checkboxes[1]);
    await waitFor(() =>
      expect(onSelectionChange).toHaveBeenCalledWith(expect.arrayContaining(['1'])),
    );
  });

  it('select filter narrows rows to matching status', async () => {
    renderTable({ filtersLayout: 'above-content' });
    const trigger = await screen.findByRole('combobox');
    await userEvent.click(trigger);
    const option = await screen.findByRole('option', { name: 'Active' });
    await userEvent.click(option);
    await waitFor(() =>
      expect(screen.queryByText('Beta')).not.toBeInTheDocument(),
    );
    expect(screen.getByText('Alpha')).toBeInTheDocument();
  });

  it('empty state when search matches nothing', async () => {
    renderTable();
    await userEvent.type(screen.getByPlaceholderText(/search/i), 'zzzz');
    await waitFor(() =>
      expect(screen.queryByText('Alpha')).not.toBeInTheDocument(),
    );
  });
});
