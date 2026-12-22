# ImportExportToolbar (Panels)

Header integration point : import/export buttons for a page.

- Docs: /docs/components/import-export-toolbar
- Markdown: /ai/import-export-toolbar.md
- Source: src/components/panels/ImportExportUi.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add import-export-toolbar
```

```tsx
import { ImportExportToolbar } from 'filament-ui-react/components/panels/import-export-toolbar';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| importer | `ImporterDefinition` | — |
| exporter | `ExporterDefinition` | — |
| modelLabel | `string` | — |
| modelLabelPlural | `string` | — |
| onImport | `(ctx: ActionRunContext<Row>) => void \| Promise<void>` | — |
| onExport | `(ctx: ActionRunContext<Row>) => void \| Promise<void>` | — |
| children | `ReactNode` | — |
