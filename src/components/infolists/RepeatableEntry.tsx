/**
 * RepeatableEntry — INFO-008
 *
 * Pinned source:
 * - packages/infolists/src/Components/RepeatableEntry.php
 * - packages/infolists/resources/css/components/repeatable.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - ul.fi-in-repeatable gap-4 -> .fi-in-repeatable-item per item.
 * - Contained item: rounded-xl (12px) bg-white p-4 shadow-xs ring-1 gray-950/5; dark white/5, white/10.
 * - Table: rounded-xl bg-white shadow-sm ring-1; header th px-3 py-2 text-sm font-semibold bg-gray-50.
 * - Table responsive: container query @xl (36rem) — below stacked grid rows p-6 gap-6 with labels shown;
 *   above real table with entry labels hidden and cells px-3 py-2.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import type { ReactNode } from 'react';
import { Grid } from '../schemas/Grid';
import type { ColumnsConfig } from '../schemas/types';
import { EntryPlaceholder, EntryShell } from './EntryShell';
import { isEmptyEntryValue, type BaseEntryProps } from './types';

export interface RepeatableEntryTableColumn {
  key: string;
  label: string;
  /** Hide column header/cell on smaller viewports (reappears >= @xl) */
  hiddenOnMobile?: boolean;
  /** Explicit column width CSS class */
  widthClass?: string;
}

export interface RepeatableEntryProps<T = Record<string, unknown>> extends BaseEntryProps {
  /** Array of item records */
  items: readonly T[] | null | undefined;
  /** Wrap each item in a contained rounded-xl card (default true) */
  contained?: boolean;
  /** Inner grid columns for card mode (default 1) */
  columns?: ColumnsConfig;
  /** Optional TableColumn definitions switching to responsive table mode */
  tableColumns?: readonly RepeatableEntryTableColumn[];
  /** Item renderer for card / stacked mobile rows */
  renderItem: (item: T, index: number) => ReactNode;
  /** Optional cell renderer for desktop table mode */
  renderTableCell?: (item: T, index: number, column: RepeatableEntryTableColumn) => ReactNode;
  /** Optional stable key extractor */
  getItemKey?: (item: T, index: number) => string | number;
}

export function RepeatableEntry<T = Record<string, unknown>>({
  items,
  contained = true,
  columns = 1,
  tableColumns,
  renderItem,
  renderTableCell,
  getItemKey,
  placeholder = '—',
  ...shellProps
}: RepeatableEntryProps<T>) {
  if (!items || isEmptyEntryValue(items)) {
    return (
      <EntryShell {...shellProps}>
        <EntryPlaceholder>{placeholder}</EntryPlaceholder>
      </EntryShell>
    );
  }

  const keyFor = (item: T, idx: number): string | number => {
    if (getItemKey) return getItemKey(item, idx);
    if (item && typeof item === 'object' && 'id' in item) {
      const id = (item as Record<string, unknown>).id;
      if (typeof id === 'string' || typeof id === 'number') return id;
    }
    return idx;
  };

  if (tableColumns && tableColumns.length > 0) {
    return (
      <EntryShell {...shellProps}>
        <div className="fi-in-table-repeatable-ctn">
          <div className="fi-in-table-repeatable">
            {/* Desktop table (>= @xl container width) */}
            <table className="fi-in-table-repeatable-desktop">
              <thead>
                <tr>
                  {tableColumns.map((col) => (
                    <th key={col.key} scope="col" className={col.widthClass}>
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={keyFor(item, idx)}>
                    {tableColumns.map((col) => (
                      <td key={col.key} className={col.widthClass}>
                        {renderTableCell
                          ? renderTableCell(item, idx, col)
                          : item && typeof item === 'object'
                            ? String((item as Record<string, unknown>)[col.key] ?? '—')
                            : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile stacked rows (< @xl container width) */}
            <div className="fi-in-table-repeatable-mobile">
              {items.map((item, idx) => (
                <div key={keyFor(item, idx)} className="fi-in-table-repeatable-mobile-row">
                  {renderItem(item, idx)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </EntryShell>
    );
  }

  return (
    <EntryShell {...shellProps}>
      <ul className="fi-in-repeatable">
        {items.map((item, idx) => (
          <li
            key={keyFor(item, idx)}
            className={[
              'fi-in-repeatable-item',
              contained ? 'fi-in-repeatable-item-contained' : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {columns === 1 ? (
              renderItem(item, idx)
            ) : (
              <Grid columns={columns} dense>
                {renderItem(item, idx)}
              </Grid>
            )}
          </li>
        ))}
      </ul>
    </EntryShell>
  );
}
