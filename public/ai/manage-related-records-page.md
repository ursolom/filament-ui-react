# ManageRelatedRecordsPage (Panels)

(alternative to relation manager tab). template only, no Demo screens (Phase 6). Composes the same modal-CRUD table as ManageRecords, scoped by the host to the parent record's relationship; associate /

- Docs: /docs/components/manage-related-records-page
- Markdown: /ai/manage-related-records-page.md
- Source: src/components/panels/ManageRelatedRecordsPage.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add manage-related-records-page
```

```tsx
import { ManageRelatedRecordsPage } from 'filament-ui-react/components/panels/manage-related-records-page';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| parent * | `Parent` | — |
| relationship * | `string` | — |
| table * | `DataTableProps<Row>` | — |
| children | `ReactNode` | — |
