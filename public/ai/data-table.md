# DataTable (Tables)

DataTable — table ENGINE (DataTableProps). Cell rendering:./columns (renderColumnCell, leafColumns, columnLabel, isLayoutColumn). Filters:./filters (applyFilters, FilterForm, filterIndicators, activeFilterCount).

- Docs: /docs/components/data-table
- Markdown: /ai/data-table.md
- Source: src/components/tables/DataTable.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add data-table
```

```tsx
import { DataTable } from 'filament-ui-react/components/tables/data-table';
```

Styles: import tokens + the tables sheet once (see /llms.txt).

## Backend wiring

Server mode: dataSource={createTableDataSource({ url: '/api/products', headers })} (GET ?search&page&per_page&sort&direction&filter[name]=; expects {data,total} or Laravel/DRF shapes) or dataSource={async (query) => ({records, total})}. Client mode: records. useTableQuery() is the headless equivalent.

## Props

| Prop | Type | Default |
| --- | --- | --- |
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
