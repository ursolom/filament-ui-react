# ManageRecordsPage (Panels)

Manage Records Page panel surface from the Filament panel system (pages, shell and record screens).

- Docs: /docs/components/manage-records-page
- Markdown: /ai/manage-records-page.md
- Source: src/components/panels/ManageRecordsPage.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add manage-records-page
```

```tsx
import { ManageRecordsPage } from 'filament-ui-react/components/panels/manage-records-page';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| table * | `DataTableProps<Row>` | — |
| modelLabel | `string` | — |
| modelLabelPlural | `string` | — |
| form | `(ctx: ActionFormContext<Row>) => ReactNode` | — |
| fillForm | `ActionDef<Row>['fillForm']` | — |
| validate | `ActionDef<Row>['validate']` | — |
| onCreate | `(ctx: ActionRunContext<Row>) => void \| Promise<void>` | — |
| onEdit | `(ctx: ActionRunContext<Row>) => void \| Promise<void>` | — |
| onDelete | `(ctx: ActionRunContext<Row>) => void \| Promise<void>` | — |
| canCreate | `boolean` | — |
| canEdit | `boolean` | — |
| canDelete | `boolean` | — |
| children | `ReactNode` | — |
