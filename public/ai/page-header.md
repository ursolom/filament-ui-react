# PageHeader (Panels)

Breadcrumbs + heading/subheading + header actions subheading) +.fi-header-actions-ctn.

- Docs: /docs/components/page-header
- Markdown: /ai/page-header.md
- Source: src/components/panels/Page.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add page-header
```

```tsx
import { PageHeader } from 'filament-ui-react/components/panels/page-header';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| heading | `ReactNode` | — |
| subheading | `ReactNode` | — |
| breadcrumbs | `readonly BreadcrumbItem[]` | — |
| headerActions | `ActionDef<Row>[]` | — |
| record | `Row` | — |
| actions | `ReactNode` | — |
