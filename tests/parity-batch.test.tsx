/**
 * Parity batch: recordActionsGrouped + XLSX export writer.
 *
 * recordActionsGrouped is the package-level form of the demo
 * engine's manual wrap ([{ label: 'Actions', icon:
 * 'o-ellipsis-vertical', actions }]): flat row actions become one
 * ellipsis dropdown, ManageRecordsPage defaults land inside the
 * group, and a pre-grouped single ActionGroup is never re-wrapped.
 *
 * createXlsx produces a real OOXML package (stored ZIP): the test
 * unzips it and checks the sheet XML cell-for-cell, including
 * formula-looking text staying text.
 */
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createXlsx, createXlsxBlob } from '../src/components/actions/export-file';
import { DataTable } from '../src/components/tables/DataTable';
import {
  groupRecordActions,
  type ColumnDef,
} from '../src/components/tables/types';
import { ManageRecordsPage } from '../src/components/panels/ManageRecordsPage';
import { NotificationProvider } from '../src/components/notifications';
import type { ActionDef } from '../src/components/actions/types';

interface Row {
  id: string;
  name: string;
  [key: string]: unknown;
}

const rows: Row[] = [
  { id: '1', name: 'Alpha' },
  { id: '2', name: 'Beta' },
];
const columns: ColumnDef<Row>[] = [{ name: 'name', label: 'Name' }];

function rowActions(onRun = vi.fn()): ActionDef<Row>[] {
  return [
    { name: 'edit', label: 'Edit', icon: 'o-pencil-square', onRun },
    { name: 'delete', label: 'Delete', icon: 'o-trash', color: 'danger', onRun },
  ];
}

describe('groupRecordActions', () => {
  it('wraps flat actions in one ellipsis group by default', () => {
    const actions = rowActions();
    const resolved = groupRecordActions(actions, true);
    expect(resolved).toHaveLength(1);
    expect(resolved[0]).toMatchObject({
      label: 'Actions',
      icon: 'o-ellipsis-vertical',
      actions,
    });
  });

  it('honours trigger overrides and leaves ungrouped/empty lists alone', () => {
    const actions = rowActions();
    expect(groupRecordActions(actions, { label: 'More' })[0]).toMatchObject({
      label: 'More',
      icon: 'o-ellipsis-vertical',
    });
    expect(groupRecordActions(actions, false)).toBe(actions);
    expect(groupRecordActions(actions, undefined)).toBe(actions);
    expect(groupRecordActions(undefined, true)).toEqual([]);
    expect(groupRecordActions([], true)).toEqual([]);
  });

  it('never re-wraps a single pre-grouped ActionGroup', () => {
    const grouped = [
      { label: 'Actions', icon: 'o-ellipsis-vertical' as const, actions: rowActions() },
    ];
    expect(groupRecordActions(grouped, true)).toBe(grouped);
  });
});

describe('DataTable recordActionsGrouped', () => {
  it('renders one Actions trigger per row; actions run from the dropdown', async () => {
    const onRun = vi.fn();
    render(
      <NotificationProvider>
        <DataTable<Row>
          records={rows}
          columns={columns}
          recordActions={rowActions(onRun)}
          recordActionsGrouped
          paginated={false}
        />
      </NotificationProvider>
    );
    // Flat labels are not inline; only the group triggers show.
    expect(screen.queryByText('Edit')).toBeNull();
    const triggers = screen.getAllByRole('button', { name: 'Actions' });
    expect(triggers).toHaveLength(2);

    fireEvent.click(triggers[0]);
    const menu = screen.getByRole('menu');
    fireEvent.click(within(menu).getByText('Edit').closest('button, [role="menuitem"], a') ?? within(menu).getByText('Edit'));
    await waitFor(() => expect(onRun).toHaveBeenCalledTimes(1));
    expect(onRun.mock.calls[0][0].record).toMatchObject({ id: '1' });
  });

  it('without the prop, actions stay inline (unchanged default)', () => {
    render(
      <NotificationProvider>
        <DataTable<Row>
          records={rows}
          columns={columns}
          recordActions={rowActions()}
          paginated={false}
        />
      </NotificationProvider>
    );
    expect(screen.getAllByText('Edit')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: 'Actions' })).toBeNull();
  });

  it('trigger disappears when every action is hidden for the record', () => {
    render(
      <NotificationProvider>
        <DataTable<Row>
          records={rows}
          columns={columns}
          recordActions={[
            {
              name: 'edit',
              label: 'Edit',
              hidden: (record) => record?.id === '2',
            },
          ]}
          recordActionsGrouped
          paginated={false}
        />
      </NotificationProvider>
    );
    expect(screen.getAllByRole('button', { name: 'Actions' })).toHaveLength(1);
  });

  it('ManageRecordsPage defaults land inside the group', () => {
    render(
      <NotificationProvider>
        <ManageRecordsPage<Row>
          heading="Rows"
          modelLabel="Row"
          modelLabelPlural="Rows"
          table={{
            records: rows,
            columns,
            paginated: false,
            recordActionsGrouped: true,
            recordActions: [
              { name: 'archive', label: 'Archive', onRun: vi.fn() },
            ],
          }}
        />
      </NotificationProvider>
    );
    const triggers = screen.getAllByRole('button', { name: 'Actions' });
    expect(triggers).toHaveLength(2);
    fireEvent.click(triggers[0]);
    const menu = screen.getByRole('menu');
    expect(within(menu).getByText('Edit')).toBeTruthy();
    expect(within(menu).getByText('Delete')).toBeTruthy();
    expect(within(menu).getByText('Archive')).toBeTruthy();
  });

  it('content-grid cards use the grouped trigger too', () => {
    render(
      <NotificationProvider>
        <DataTable<Row>
          records={rows}
          columns={columns}
          contentGrid={2}
          recordActions={rowActions()}
          recordActionsGrouped={{ label: 'More actions' }}
          paginated={false}
        />
      </NotificationProvider>
    );
    expect(
      screen.getAllByRole('button', { name: 'More actions' })
    ).toHaveLength(2);
  });
});

/** Minimal stored-ZIP reader: local headers in order. */
function unzipStored(bytes: Uint8Array): Map<string, string> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder();
  const out = new Map<string, string>();
  let pos = 0;
  while (view.getUint32(pos, true) === 0x04034b50) {
    const size = view.getUint32(pos + 18, true);
    const nameLen = view.getUint16(pos + 26, true);
    const extraLen = view.getUint16(pos + 28, true);
    const name = decoder.decode(bytes.subarray(pos + 30, pos + 30 + nameLen));
    const dataStart = pos + 30 + nameLen + extraLen;
    out.set(name, decoder.decode(bytes.subarray(dataStart, dataStart + size)));
    pos = dataStart + size;
  }
  return out;
}

describe('createXlsx', () => {
  const columnsDef = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'qty', label: 'Qty' },
    { key: 'active', label: 'Active' },
    { key: 'note', label: 'Note' },
  ];
  const data = [
    { id: 'p1', name: 'Acme & <Co>', qty: 3, active: true, note: '=SUM(A1:A2)' },
    { id: 'p2', name: 'Beta', qty: 0, active: false, note: null },
  ];

  it('produces the five OOXML parts with typed cells', () => {
    const parts = unzipStored(createXlsx(columnsDef, data, { sheetName: 'Products' }));
    expect([...parts.keys()]).toEqual([
      '[Content_Types].xml',
      '_rels/.rels',
      'xl/workbook.xml',
      'xl/_rels/workbook.xml.rels',
      'xl/worksheets/sheet1.xml',
    ]);
    expect(parts.get('xl/workbook.xml')).toContain('name="Products"');
    const sheet = parts.get('xl/worksheets/sheet1.xml')!;
    // Header labels, escaped text, numeric + boolean cells.
    expect(sheet).toContain('<c r="A1" t="inlineStr"><is><t>ID</t></is></c>');
    expect(sheet).toContain('Acme &amp; &lt;Co&gt;');
    expect(sheet).toContain('<c r="C2"><v>3</v></c>');
    expect(sheet).toContain('<c r="D2" t="b"><v>1</v></c>');
    expect(sheet).toContain('<c r="D3" t="b"><v>0</v></c>');
    expect(sheet).toContain('<c r="E3"/>');
    // Formula-looking text stays an inline string, never a formula.
    expect(sheet).toContain('t="inlineStr"><is><t>=SUM(A1:A2)</t>');
    expect(sheet).not.toContain('<f>');
  });

  it('is deterministic and Blob carries the spreadsheet MIME type', async () => {
    const a = createXlsx(['id'], [{ id: 'x' }]);
    const b = createXlsx(['id'], [{ id: 'x' }]);
    expect(a).toEqual(b);
    const blob = createXlsxBlob(['id'], [{ id: 'x' }]);
    expect(blob.type).toBe(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    expect(new Uint8Array(await blob.arrayBuffer())).toEqual(a);
  });

  it('sanitizes sheet names and enforces Excel limits', () => {
    const parts = unzipStored(
      createXlsx(['id'], [], { sheetName: 'a/b:c[d]e*f?g\\h' })
    );
    expect(parts.get('xl/workbook.xml')).toContain('name="a b c d e f g h"');
    expect(() => createXlsx([], [])).toThrow(RangeError);
    expect(() =>
      createXlsx(['id'], [{ id: 'x'.repeat(32_768) }])
    ).toThrow(RangeError);
  });
});
