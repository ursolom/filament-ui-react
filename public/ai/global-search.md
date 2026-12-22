# GlobalSearch (Navigation)

Field suffix hint: "⌘K" (spec + live official), plain text rather than a kbd chip. The command+k / ctrl+k bindings themselves still both open search.

- Docs: /docs/components/global-search
- Markdown: /ai/global-search.md
- Source: src/components/navigation/GlobalSearch.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add global-search
```

```tsx
import { GlobalSearch } from 'filament-ui-react/components/navigation/global-search';
```

Styles: import tokens + the navigation sheet once (see /llms.txt).

## Backend wiring

Presentational shell pieces driven by config objects (items, user, tenant); GlobalSearch takes onSearch(query) returning results from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| groups | `GlobalSearchGroupDef[]` | — |
| onSearch | `( query: string, ) => GlobalSearchGroupDef[] \| Promise<GlobalSearchGroupDef[]>` | — |
| onSelect | `(result: GlobalSearchResultDef, group: GlobalSearchGroupDef) => void` | — |
| placeholder | `string` | 'Search' |
| emptyMessage | `string` | 'No results found.' |
| keyBindings | `readonly string[]` | DEFAULT_KEY_BINDINGS |
| showKeyBindingSuffix | `boolean` | true |
| limitPerGroup | `number` | — |
| debounceMs | `number` | 0 |
| trigger | `'field' \| 'icon' \| 'none'` | 'field' |
| open | `boolean` | — |
| onOpenChange | `(open: boolean) => void` | — |
| className | `string` | '' |
