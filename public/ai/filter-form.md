# FilterForm (Tables)

Filters form body (dropdown/modal/above-content chrome is the host's). Container is `grid gap-y-4` per TABLE-.

- Docs: /docs/components/filter-form
- Markdown: /ai/filter-form.md
- Source: src/components/tables/filters.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add filter-form
```

```tsx
import { FilterForm } from 'filament-ui-react/components/tables/filter-form';
```

Styles: import tokens + the tables sheet once (see /llms.txt).

## Backend wiring

Client mode: records + columns. Server mode: dataSource={createTableDataSource({url})} or an async (query) => ({records, total}) function; see Backend adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| filters * | `FilterDef<Row>[]` | — |
| state * | `FilterState` | — |
| onChange * | `(state: FilterState) => void` | — |
| compact | `boolean` | — |
