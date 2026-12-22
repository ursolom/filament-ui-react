# ImportExportJobs (Panels)

Job status surface mirroring the database-notification completion flow : queued → processing → completed (download) / failed. Rendering it does not replace database notifications; it is the in-page integration point for hosts that list jobs.

- Docs: /docs/components/import-export-jobs
- Markdown: /ai/import-export-jobs.md
- Source: src/components/panels/ImportExportUi.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add import-export-jobs
```

```tsx
import { ImportExportJobs } from 'filament-ui-react/components/panels/import-export-jobs';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| jobs * | `ImportExportJob[]` | — |
| heading | `ReactNode` | 'Imports & exports' |
| description | `ReactNode` | — |
| onRefresh | `() => void` | — |
| isRefreshing | `boolean` | false |
| emptyHeading | `ReactNode` | 'No imports or exports yet' |
| className | `string` | '' |
