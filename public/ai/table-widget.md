# TableWidget (Widgets)

Table Widget dashboard widget from the Filament widgets system.

- Docs: /docs/components/table-widget
- Markdown: /ai/table-widget.md
- Source: src/components/widgets/TableWidget.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add table-widget
```

```tsx
import { TableWidget } from 'filament-ui-react/components/widgets/table-widget';
```

Styles: import tokens + the widgets sheet once (see /llms.txt).

## Backend wiring

Presentational: pass computed data (stats/chart series) from your API; onPoll/onFilterChange hooks refetch.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| columnSpan | `ColumnSpan` | — |
| columnStart | `ColumnStart` | — |
| sort | `number` | — |
| lazy | `boolean` | — |
| isLoading | `boolean` | — |
| canView | `boolean` | — |
| pollingInterval | `boolean \| number` | — |
| onPoll | `() => void` | — |
| className | `string` | — |
| records | `Row[]` | — |
| dataSource | `TableDataSource<Row>` | — |
| totalRecords | `number` | — |
| onDataSourceError | `(error: Error) => void` | — |
| onDataSourceSuccess | `( result: TableDataResult<Row>, query: TableQueryState, ) => void` | — |
| initialQuery | `Partial<TableQueryState>` | — |
| reloadKey | `string \| number` | — |
| serverSide | `boolean` | — |
| serverSummaries | `TableSummaries` | — |
| columns * | `ColumnDef<Row>[]` | — |
| getRecordId | `(record: Row) => RowId` | — |
| heading | `ReactNode` | — |
| description | `ReactNode` | — |
| headerActions | `(ActionDef<Row> \| ActionGroupDef<Row>)[]` | — |
| toolbarActions | `(ActionDef<Row> \| ActionGroupDef<Row>)[]` | — |
| recordActions | `(ActionDef<Row> \| ActionGroupDef<Row>)[]` | — |
| recordActionsGrouped | `boolean \| RecordActionsGroupedOptions` | — |
| bulkActions | `(ActionDef<Row> \| ActionGroupDef<Row>)[]` | — |
| filters | `FilterDef<Row>[]` | — |
| filtersLayout | `FiltersLayout` | — |
| deferFilters | `boolean` | — |
| searchable | `boolean` | — |
| searchPlaceholder | `string` | — |
| searchDebounceMs | `number` | — |
| defaultSort | `{ column: string; direction?: SortDirection }` | — |
| paginated | `boolean` | — |
| paginationMode | `'default' \| 'simple' \| 'cursor'` | — |
| pageSizeOptions | `(number \| 'all')[]` | — |
| defaultPerPage | `number \| 'all'` | — |
| selectable | `boolean` | — |
| maxSelectableRecords | `number` | — |
| checkIfRecordIsSelectable | `(record: Row) => boolean` | — |
| groups | `GroupDef<Row>[]` | — |
| defaultGroup | `string` | — |
| reorderable | `boolean` | — |
| onReorder | `(records: Row[]) => void` | — |
| striped | `boolean` | — |
| stackedOnMobile | `boolean` | — |
| contentGrid | `number` | — |
| columnManager | `boolean` | — |
| columnManagerLayout | `'dropdown' \| 'modal'` | — |
| isLoading | `boolean` | — |
| emptyState | `{ heading?: string; description?: string; icon?: IconName; actions?: ActionDef<Row>[]; }` | — |
| recordUrl | `(record: Row) => string \| undefined` | — |
| recordUrlNewTab | `boolean` | — |
| deferColumnManager | `boolean` | — |
| recordClasses | `(record: Row) => string \| undefined` | — |
| onRecordClick | `(record: Row) => void` | — |
| onRecordUpdate | `(record: Row, column: string, value: unknown) => void` | — |
| selectedIds | `string[]` | — |
| onSelectionChange | `(ids: string[]) => void` | — |
| pollIntervalMs | `number` | — |
| onPoll | `() => void` | — |
| onQueryChange | `(query: TableQueryState) => void` | — |
