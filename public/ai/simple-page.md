# SimplePage (Panels)

SimplePage template = SimpleLayout with page heading props .

- Docs: /docs/components/simple-page
- Markdown: /ai/simple-page.md
- Source: src/components/panels/CustomPage.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add simple-page
```

```tsx
import { SimplePage } from 'filament-ui-react/components/panels/simple-page';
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
| className | `string` | — |
| children | `ReactNode` | — |
