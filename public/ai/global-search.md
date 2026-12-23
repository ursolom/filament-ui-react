# GlobalSearch (Navigation)

Field suffix from the first key binding, mirroring globalSearchFieldKeyBindingSuffix: Mac glyphs (⌘ ⌃ ⌥ ⇧), otherwise meta/alt words, uppercased.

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
| onSearch | `GlobalSearchHandler` | — |
| onSearchError | `(error: Error) => void` | — |
| errorMessage | `string` | 'Search has not completed. Reload the page to try again.' |
| onSelect | `(result: GlobalSearchResultDef, group: GlobalSearchGroupDef) => void` | — |
| placeholder | `string` | 'Search' |
| emptyMessage | `string` | 'No search results found.' |
| label | `string` | 'Global search' |
| keyBindings | `readonly string[]` | [] |
| showKeyBindingSuffix | `boolean` | false |
| suffix | `string` | — |
| limitPerGroup | `number` | 50 |
| debounceMs | `number` | 500 |
| position | `'topbar' \| 'sidebar'` | — |
| trigger | `'field' \| 'icon' \| 'none'` | 'field' |
| open | `boolean` | — |
| onOpenChange | `(open: boolean) => void` | — |
| className | `string` | '' |
