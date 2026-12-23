# CustomPage (Panels)

SimpleLayout,): logo, heading, form card, footer links — centered narrow layout used by auth pages.

- Docs: /docs/components/custom-page
- Markdown: /ai/custom-page.md
- Source: src/components/panels/CustomPage.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add custom-page
```

```tsx
import { CustomPage } from 'filament-ui-react/components/panels/custom-page';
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
| maxContentWidth | `string \| null` | — |
| subNavigation | `ReactNode` | — |
| subNavigationMobile | `ReactNode` | — |
| subNavigationPosition | `SubNavigationPosition` | — |
| headerWidgets | `ReactNode` | — |
| footerWidgets | `ReactNode` | — |
| authorized | `boolean` | — |
| unauthorizedHeading | `ReactNode` | — |
| unauthorizedDescription | `ReactNode` | — |
| onUnauthorized | `() => void` | — |
| isLoading | `boolean` | — |
| loadingLabel | `string` | — |
| className | `string` | — |
| children | `ReactNode` | — |
| navigation | `PageNavigationConfig` | — |
| widgets | `ReactNode` | — |
