/**
 * Table row click — Filament recordUrl / recordAction parity.
 *
 * Clicking ANY cell navigates to the record destination the host
 * wired (view page, edit page, or manage/relation modal), except
 * interactive elements: selection checkbox, record actions, links,
 * inline-editable columns (checkbox/select/text-input/toggle) and
 * copyable cells. Keyboard: Enter/Space on the focused row only.
 */
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from '../src/components/tables/DataTable';
import type { ColumnDef } from '../src/components/tables/types';
import { ManageRecordsPage } from '../src/components/panels/ManageRecordsPage';
import { RelationManager } from '../src/components/panels/RelationManager';
import { NotificationProvider } from '../src/components/notifications';

interface Row {
  id: string;
  name: string;
  status: string;
  email: string;
  site: string;
  active: boolean;
  flag: boolean;
  plan: string;
  note: string;
  [key: string]: unknown;
}

const rows: Row[] = [
  {
    id: '1',
    name: 'Alpha',
    status: 'active',
    email: 'a@example.com',
    site: 'https://example.com',
    active: true,
    flag: false,
    plan: 'pro',
    note: 'first',
  },
  {
    id: '2',
    name: 'Beta',
    status: 'draft',
    email: 'b@example.com',
    site: 'https://example.org',
    active: false,
    flag: true,
    plan: 'free',
    note: 'second',
  },
];

const columns: ColumnDef<Row>[] = [
  { name: 'name', label: 'Name' },
  { name: 'status', label: 'Status', badge: true },
  { name: 'email', label: 'Email', copyable: true },
  { name: 'site', label: 'Site', url: (record) => record.site },
  { name: 'active', label: 'Active', kind: 'icon', boolean: true },
  { name: 'flag', label: 'Flag', kind: 'checkbox' },
  {
    name: 'plan',
    label: 'Plan',
    kind: 'select',
    selectOptions: [
      { value: 'free', label: 'Free' },
      { value: 'pro', label: 'Pro' },
    ],
  },
  { name: 'note', label: 'Note', kind: 'text-input' },
  { name: 'activeToggle', label: 'Toggle', kind: 'toggle', getState: (r) => r.active },
  {
    name: 'custom',
    label: 'Custom',
    kind: 'view',
    render: () => (
      <span>
        plain <button type="button">Inner action</button>
      </span>
    ),
  },
];

const openMock = vi.fn();

beforeEach(() => {
  openMock.mockClear();
  vi.stubGlobal('open', openMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderTable(extra: Record<string, unknown> = {}) {
  return render(
    <NotificationProvider>
      <DataTable<Row>
        records={rows}
        columns={columns}
        selectable
        paginated={false}
        recordActions={[
          { name: 'edit', label: 'Edit', href: (record) => `/records/${record?.id}/edit` },
        ]}
        recordUrl={(record) => `/records/${record.id}`}
        {...extra}
      />
    </NotificationProvider>,
  );
}

function firstRow(): HTMLElement {
  return screen.getByText('Alpha').closest('tr') as HTMLElement;
}

function cellOf(row: HTMLElement, label: string): HTMLElement {
  const cell = within(row)
    .getAllByRole('cell')
    .find((td) => td.getAttribute('data-label') === label);
  if (!cell) throw new Error(`no cell ${label}`);
  return cell;
}

describe('DataTable row click (recordUrl)', () => {
  it('clicking any plain cell navigates to the record URL', async () => {
    renderTable();
    const row = firstRow();
    // Text cell content, badge cell, icon/boolean cell, custom view
    // plain text, and bare cell padding all navigate.
    await userEvent.click(screen.getByText('Alpha'));
    await userEvent.click(screen.getByText('active'));
    await userEvent.click(cellOf(row, 'Active'));
    await userEvent.click(within(row).getByText(/plain/));
    await userEvent.click(cellOf(row, 'Name'));
    expect(openMock).toHaveBeenCalledTimes(5);
    expect(openMock).toHaveBeenCalledWith('/records/1', '_self');
  });

  it('interactive elements never navigate', async () => {
    renderTable();
    const row = firstRow();
    // Selection checkbox + its cell padding.
    await userEvent.click(within(row).getByLabelText('Select record'));
    await userEvent.click(row.querySelector('.fi-ta-checkbox-cell') as HTMLElement);
    // Record action link + actions cell padding.
    await userEvent.click(within(row).getByRole('link', { name: /edit/i }));
    await userEvent.click(row.querySelector('.fi-ta-actions-cell') as HTMLElement);
    // Url cell, inner custom button. (Copyable cells copy AND
    // activate the record since 0.1.7 — covered separately.)
    await userEvent.click(screen.getByText('https://example.com'));
    await userEvent.click(within(row).getByRole('button', { name: 'Inner action' }));
    // Inline-editable columns: control and cell padding alike.
    await userEvent.click(within(cellOf(row, 'Flag')).getByRole('checkbox'));
    await userEvent.click(cellOf(row, 'Flag'));
    await userEvent.click(cellOf(row, 'Plan'));
    await userEvent.click(cellOf(row, 'Note'));
    await userEvent.click(cellOf(row, 'Toggle'));
    expect(openMock).not.toHaveBeenCalled();
  });

  it('ctrl/cmd/shift and middle click open a new tab', async () => {
    renderTable();
    const name = screen.getByText('Alpha');
    fireEvent.click(name, { ctrlKey: true });
    fireEvent.click(name, { metaKey: true });
    fireEvent.click(name, { shiftKey: true });
    fireEvent.mouseDown(name, { button: 1 });
    fireEvent(name, new MouseEvent('auxclick', { bubbles: true, button: 1 }));
    expect(openMock).toHaveBeenCalledTimes(4);
    expect(openMock).toHaveBeenCalledWith(
      '/records/1',
      '_blank',
      'noopener,noreferrer',
    );
  });

  it('recordUrlNewTab opens a new tab on plain click', async () => {
    renderTable({ recordUrlNewTab: true });
    await userEvent.click(screen.getByText('Alpha'));
    expect(openMock).toHaveBeenCalledWith(
      '/records/1',
      '_blank',
      'noopener,noreferrer',
    );
  });

  it('a record whose URL is undefined stays inert, others navigate', async () => {
    renderTable({
      recordUrl: (record: Row) =>
        record.id === '1' ? undefined : `/records/${record.id}/edit`,
    });
    const inert = firstRow();
    expect(inert).not.toHaveClass('fi-clickable');
    expect(inert.tabIndex).toBe(-1);
    await userEvent.click(screen.getByText('Alpha'));
    expect(openMock).not.toHaveBeenCalled();
    const live = screen.getByText('Beta').closest('tr') as HTMLElement;
    expect(live).toHaveClass('fi-clickable');
    expect(live.tabIndex).toBe(0);
    await userEvent.click(screen.getByText('Beta'));
    expect(openMock).toHaveBeenCalledWith('/records/2/edit', '_self');
  });

  it('onRecordClick takes precedence over recordUrl', async () => {
    const onRecordClick = vi.fn();
    renderTable({ onRecordClick });
    await userEvent.click(screen.getByText('Alpha'));
    expect(onRecordClick).toHaveBeenCalledWith(rows[0]);
    expect(openMock).not.toHaveBeenCalled();
  });

  it('Enter/Space on the focused row activate; inner controls are not hijacked', async () => {
    renderTable();
    const row = firstRow();
    row.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(openMock).toHaveBeenCalledTimes(2);
    expect(openMock).toHaveBeenCalledWith('/records/1', '_self');

    // Space on the selection checkbox toggles selection only.
    const checkbox = within(row).getByLabelText('Select record');
    checkbox.focus();
    await userEvent.keyboard(' ');
    // Enter on the copyable button copies only.
    screen.getByText('a@example.com').focus();
    await userEvent.keyboard('{Enter}');
    expect(openMock).toHaveBeenCalledTimes(2);
  });

  it('content-grid cards navigate and are keyboard activatable', async () => {
    renderTable({ contentGrid: 2, selectable: false, recordActions: [] });
    const card = screen.getByText('Alpha').closest('article') as HTMLElement;
    expect(card).toHaveClass('fi-clickable');
    await userEvent.click(screen.getByText('active'));
    card.focus();
    await userEvent.keyboard('{Enter}');
    expect(openMock).toHaveBeenCalledTimes(2);
    expect(openMock).toHaveBeenCalledWith('/records/1', '_self');
  });
});

describe('ManageRecordsPage row click', () => {
  it('opens the edit modal (manage resources have no record page)', async () => {
    render(
      <NotificationProvider>
        <ManageRecordsPage<Row>
          modelLabel="Author"
          modelLabelPlural="Authors"
          form={() => <p>Author form</p>}
          table={{ records: rows, columns: [{ name: 'name', label: 'Name' }], paginated: false }}
        />
      </NotificationProvider>,
    );
    await userEvent.click(screen.getByText('Alpha'));
    expect(await screen.findByText('Author form')).toBeInTheDocument();
    expect(openMock).not.toHaveBeenCalled();
  });

  it('an explicit recordUrl wins over the manage modal', async () => {
    render(
      <NotificationProvider>
        <ManageRecordsPage<Row>
          modelLabel="Author"
          modelLabelPlural="Authors"
          form={() => <p>Author form</p>}
          table={{
            records: rows,
            columns: [{ name: 'name', label: 'Name' }],
            paginated: false,
            recordUrl: (record) => `/authors/${record.id}/edit`,
          }}
        />
      </NotificationProvider>,
    );
    await userEvent.click(screen.getByText('Alpha'));
    expect(openMock).toHaveBeenCalledWith('/authors/1/edit', '_self');
    expect(screen.queryByText('Author form')).not.toBeInTheDocument();
  });
});

describe('RelationManager row click', () => {
  const table = {
    records: rows,
    columns: [{ name: 'name', label: 'Name' }] as ColumnDef<Row>[],
    paginated: false,
  };

  it('opens the edit modal when there is no view action', async () => {
    render(
      <NotificationProvider>
        <RelationManager<Row>
          relationship="comments"
          modelLabel="Comment"
          form={() => <p>Comment form</p>}
          table={table}
        />
      </NotificationProvider>,
    );
    await userEvent.click(screen.getByText('Alpha'));
    expect(await screen.findByText('Comment form')).toBeInTheDocument();
    expect(openMock).not.toHaveBeenCalled();
  });

  it('opens the view modal when a view action is present', async () => {
    render(
      <NotificationProvider>
        <RelationManager<Row>
          relationship="comments"
          modelLabel="Comment"
          form={() => <p>Comment form</p>}
          infolist={() => <p>Comment infolist</p>}
          canView
          table={table}
        />
      </NotificationProvider>,
    );
    await userEvent.click(screen.getByText('Alpha'));
    expect(await screen.findByText('Comment infolist')).toBeInTheDocument();
    expect(screen.queryByText('Comment form')).not.toBeInTheDocument();
  });

  it('read-only managers stay inert', async () => {
    render(
      <NotificationProvider>
        <RelationManager<Row>
          relationship="timesheets"
          modelLabel="Timesheet"
          canCreate={false}
          canEdit={false}
          canDelete={false}
          table={table}
        />
      </NotificationProvider>,
    );
    const row = firstRow();
    expect(row).not.toHaveClass('fi-clickable');
    expect(row.tabIndex).toBe(-1);
    await userEvent.click(screen.getByText('Alpha'));
    expect(openMock).not.toHaveBeenCalled();
  });

  it('an explicit recordUrl wins over the relation modal', async () => {
    render(
      <NotificationProvider>
        <RelationManager<Row>
          relationship="comments"
          modelLabel="Comment"
          form={() => <p>Comment form</p>}
          table={{ ...table, recordUrl: (record) => `/comments/${record.id}` }}
        />
      </NotificationProvider>,
    );
    await userEvent.click(screen.getByText('Alpha'));
    expect(openMock).toHaveBeenCalledWith('/comments/1', '_self');
    expect(screen.queryByText('Comment form')).not.toBeInTheDocument();
  });
});
