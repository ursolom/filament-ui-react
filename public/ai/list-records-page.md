# ListRecordsPage (Panels)

Header-action helper type re-export for list page authors.

- Docs: /docs/components/list-records-page
- Markdown: /ai/list-records-page.md
- Source: src/components/panels/ListRecordsPage.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add list-records-page
```

```tsx
import { ListRecordsPage } from 'filament-ui-react/components/panels/list-records-page';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| table | `DataTableProps<Row>` | — |
| tableSlot | `ReactNode` | — |
| tabs | `ListRecordsTab[]` | — |
| activeTabId | `string` | — |
| defaultActiveTabId | `string` | — |
| onTabChange | `(tabId: string) => void` | — |
| children | `ReactNode` | — |
