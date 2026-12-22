# ViewRecordPage (Panels)

View Record Page panel surface from the Filament panel system (pages, shell and record screens).

- Docs: /docs/components/view-record-page
- Markdown: /ai/view-record-page.md
- Source: src/components/panels/ViewRecordPage.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add view-record-page
```

```tsx
import { ViewRecordPage } from 'filament-ui-react/components/panels/view-record-page';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| record * | `Row` | — |
| infolist | `ReactNode` | — |
| children | `ReactNode` | — |
| relationManagers | `ReactNode` | — |
