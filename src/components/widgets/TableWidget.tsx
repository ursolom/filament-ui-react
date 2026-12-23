/**
 * TableWidget — WIDGET-013
 *
 * Spec: 03-components/widgets/table-widget.md. Full Filament table embedded
 * as a dashboard widget: own heading (static $heading / getTableHeading(),
 * VERIFIED §5), pagination/search as configured; all table features via the
 * table config (§6). React guidance (§10): `<TableWidget>` = `<DataTable>`
 * in a widget grid cell with heading — composes the existing tables engine
 * unchanged (TABLE-001..004 etc.).
 *
 * Defaults from source: columnSpan 1 (Widget.php:28, TableWidget does
 * not override it) and simple pagination (TableWidget.php makeTable()
 * ->paginationMode(PaginationMode::Simple)).
 */

import { DataTable } from '../tables/DataTable';
import type { DataTableProps } from '../tables/types';
import { Widget } from './Widget';
import type { WidgetProps } from './types';

export interface TableWidgetProps<Row = Record<string, unknown>>
  extends Omit<WidgetProps, 'children'>,
    DataTableProps<Row> {}

export function TableWidget<Row = Record<string, unknown>>({
  columnSpan = 1,
  columnStart,
  sort,
  lazy,
  isLoading,
  canView,
  pollingInterval,
  onPoll,
  className,
  paginationMode = 'simple',
  ...tableProps
}: TableWidgetProps<Row>) {
  return (
    <Widget
      columnSpan={columnSpan}
      columnStart={columnStart}
      sort={sort}
      lazy={lazy}
      isLoading={isLoading}
      canView={canView}
      pollingInterval={pollingInterval}
      onPoll={onPoll}
      className={className}
    >
      <div className="fi-wi-table">
        <DataTable<Row> paginationMode={paginationMode} {...tableProps} />
      </div>
    </Widget>
  );
}
