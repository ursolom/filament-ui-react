# Breadcrumbs (Primitives)

Breadcrumbs UI primitive from the Filament support components, themed entirely by design tokens.

- Docs: /docs/components/breadcrumbs
- Markdown: /ai/breadcrumbs.md
- Source: src/components/primitives/Breadcrumbs.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add breadcrumbs
```

```tsx
import { Breadcrumbs } from 'filament-ui-react/components/primitives/breadcrumbs';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| items * | `readonly BreadcrumbItem[]` | — |
| ariaLabel | `string` | 'Breadcrumbs' |
| className | `string` | '' |
