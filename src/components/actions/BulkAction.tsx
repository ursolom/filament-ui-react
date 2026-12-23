/**
 * BulkAction — ACTION-003
 * Action operating on selected records; shown in the selection toolbar,
 * hidden until selection is non-empty. Handler receives selected records
 * (or IDs only with fetchSelectedRecords=false). Selection cleared only
 * when deselectAfterCompletion is configured.
 */

import { ActionRenderer } from './Action';
import type { ActionDef } from './types';

export interface BulkActionProps<Row = unknown> {
  def: ActionDef<Row>;
  records: Row[];
  selectedIds: string[];
  onDeselect?: () => void;
  className?: string;
}

export function BulkAction<Row = unknown>({
  def,
  records,
  selectedIds,
  onDeselect,
  className,
}: BulkActionProps<Row>) {
  if (selectedIds.length === 0) return null;
  return (
    <ActionRenderer
      def={{ ...def, onDeselect: def.onDeselect ?? onDeselect }}
      records={def.fetchSelectedRecords === false ? undefined : records}
      selectedIds={selectedIds}
      className={className}
    />
  );
}

/** Partial-failure counts helper for prebuilt bulk presets (ACTION-000 §7). */
export async function runBulkWithCounts<Row>(
  records: Row[],
  handler: (record: Row) => void | Promise<void>,
  authorize?: (record: Row) => boolean
): Promise<{ success: number; total: number; failures: Row[] }> {
  const failures: Row[] = [];
  let success = 0;
  for (const record of records) {
    if (authorize && !authorize(record)) {
      failures.push(record);
      continue;
    }
    try {
      await handler(record);
      success += 1;
    } catch {
      failures.push(record);
    }
  }
  return { success, total: records.length, failures };
}
