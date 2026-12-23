# SimpleLayout (Panels)

SimpleLayout,): logo, heading, form card, footer links — centered narrow layout used by auth pages.

- Docs: /docs/components/simple-layout
- Markdown: /ai/simple-layout.md
- Source: src/components/panels/CustomPage.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add simple-layout
```

```tsx
import { SimpleLayout } from 'filament-ui-react/components/panels/simple-layout';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| logo | `ReactNode` | — |
| header | `ReactNode` | — |
| heading | `ReactNode` | — |
| subheading | `ReactNode` | — |
| footer | `ReactNode` | — |
| maxContentWidth | `string` | — |
| className | `string` | '' |
| children | `ReactNode` | — |
