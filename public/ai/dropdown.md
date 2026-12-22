# Dropdown (Primitives)

Dropdown, DropdownHeader, DropdownList & DropdownListItem — shadow-lg, ring-1 ring-gray-950/5 dark:ring-white/10, 75ms transition; non-list divider divide-y divide-gray-100 dark:divide-white/5.

- Docs: /docs/components/dropdown
- Markdown: /ai/dropdown.md
- Source: src/components/primitives/Dropdown.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add dropdown
```

```tsx
import { Dropdown } from 'filament-ui-react/components/primitives/dropdown';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| trigger * | `ReactNode` | — |
| placement | `DropdownPlacement` | 'bottom-start' |
| offset | `number` | 8 |
| flip | `boolean` | true |
| shift | `boolean` | false |
| sizePadding | `number` | 16 |
| width | `DropdownWidth` | — |
| maxHeight | `string` | — |
| menu | `boolean` | true |
| teleport | `boolean` | true |
| open | `boolean` | — |
| onOpenChange | `(open: boolean) => void` | — |
| className | `string` | '' |
| children * | `ReactNode` | — |
