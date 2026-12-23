# Pagination (Primitives)

Laravel UrlWindow with onEachSide (Filament tables use 0): all pages when total <= onEachSide*2 + 8, else first/last plus current ± onEachSide with ellipses over gaps.

- Docs: /docs/components/pagination
- Markdown: /ai/pagination.md
- Source: src/components/primitives/Pagination.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add pagination
```

```tsx
import { Pagination } from 'filament-ui-react/components/primitives/pagination';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| page * | `number` | — |
| pageCount * | `number` | — |
| total | `number` | — |
| perPage | `number` | — |
| pageOptions | `readonly number[]` | [] |
| extremeLinks | `boolean` | false |
| simple | `boolean` | false |
| onPageChange * | `(page: number) => void` | — |
| onPerPageChange | `(perPage: number) => void` | — |
| loading | `boolean` | false |
| ariaLabel | `string` | 'Pagination navigation' |
| className | `string` | '' |
