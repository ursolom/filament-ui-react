# PaginationItem (Primitives)

Pagination & PaginationItem — (@container; @4xl overview + numbered strip; @md full vs compact per-page select). aria-current="page", disabled ellipsis items.

- Docs: /docs/components/pagination-item
- Markdown: /ai/pagination-item.md
- Source: src/components/primitives/Pagination.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add pagination-item
```

```tsx
import { PaginationItem } from 'filament-ui-react/components/primitives/pagination-item';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| active | `boolean` | false |
| ariaLabel | `string` | — |
| disabled | `boolean` | false |
| icon | `IconName` | — |
| label | `ReactNode` | — |
| onClick | `() => void` | — |
