# DropdownListItem (Primitives)

Dropdown, DropdownHeader, DropdownList & DropdownListItem — shadow-lg, ring-1 ring-gray-950/5 dark:ring-white/10, 75ms transition; non-list divider divide-y divide-gray-100 dark:divide-white/5.

- Docs: /docs/components/dropdown-list-item
- Markdown: /ai/dropdown-list-item.md
- Source: src/components/primitives/Dropdown.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add dropdown-list-item
```

```tsx
import { DropdownListItem } from 'filament-ui-react/components/primitives/dropdown-list-item';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| color | `FilamentColor` | 'gray' |
| icon | `IconName` | — |
| image | `string` | — |
| badge | `ReactNode` | — |
| badgeColor | `FilamentColor` | — |
| selected | `boolean` | false |
| disabled | `boolean` | false |
| loading | `boolean` | false |
| closeOnClick | `boolean` | true |
| className | `string` | '' |
| children * | `ReactNode` | — |
| href | `string` | — |
| tag | `'a'` | — |
