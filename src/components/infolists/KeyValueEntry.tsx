/**
 * KeyValueEntry — INFO-007
 *
 * Pinned source:
 * - packages/infolists/src/Components/KeyValueEntry.php
 * - packages/infolists/resources/css/components/key-value.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - <table class="fi-in-key-value"> w-full table-auto divide-y gray-200 rounded-lg bg-white
 *   shadow-xs ring-1 gray-950/5; dark white/5 bg, white/10 ring.
 * - Header cell: px-3 py-2 text-sm font-medium gray-700 / dark gray-200.
 * - Body: font-mono text-base sm:text-sm sm:leading-6 divide-y.
 * - Cells: w-1/2 px-3 py-1.5 font-normal overflow-wrap:anywhere; column divider divide-x.
 * - Empty cell: w-full py-2 text-center font-sans placeholder.
 *
 * - Nested values JSON.stringify'd (KeyValueEntry.php toEmbeddedHtml
 *   casts state to array; scalar cells render as text).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import { EntryShell } from './EntryShell';
import type { BaseEntryProps } from './types';

export interface KeyValueEntryProps extends BaseEntryProps {
  /** Associative key/value record */
  data: Record<string, unknown> | null | undefined;
  /** Column header label for keys (default 'Key') */
  keyLabel?: string;
  /** Column header label for values (default 'Value') */
  valueLabel?: string;
  /** Message rendered when record is empty (default 'No entries') */
  emptyMessage?: string;
}

function formatEntryValue(val: unknown): string {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

export function KeyValueEntry({
  data,
  keyLabel = 'Key',
  valueLabel = 'Value',
  emptyMessage,
  placeholder,
  ...shellProps
}: KeyValueEntryProps) {
  const entries = data && typeof data === 'object' ? Object.entries(data) : [];

  return (
    <EntryShell {...shellProps}>
      <table className="fi-in-key-value">
        <thead>
          <tr>
            <th scope="col">{keyLabel}</th>
            <th scope="col">{valueLabel}</th>
          </tr>
        </thead>
        <tbody>
          {entries.length === 0 ? (
            <tr>
              <td colSpan={2} className="fi-in-key-value-empty">
                {emptyMessage ?? placeholder ?? 'No entries'}
              </td>
            </tr>
          ) : (
            entries.map(([k, v]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td>{formatEntryValue(v)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </EntryShell>
  );
}
