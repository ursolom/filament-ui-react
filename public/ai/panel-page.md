# PanelPage (Panels)

.fi-page-header-main-ctn > [mobile sub-nav, header,.fi-page-main > (sub-nav start/top,.fi-page-content, sub-nav end)]. Header/footer widgets render inside.fi-page-content around the children, like the source render hooks.

- Docs: /docs/components/panel-page
- Markdown: /ai/panel-page.md
- Source: src/components/panels/Page.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add panel-page
```

```tsx
import { PanelPage } from 'filament-ui-react/components/panels/panel-page';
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
