# DropdownHeader (Primitives)

Dropdown, DropdownHeader, DropdownList & DropdownListItem — shadow-lg, ring-1 ring-gray-950/5 dark:ring-white/10, 75ms transition; non-list divider divide-y divide-gray-100 dark:divide-white/5.

- Docs: /docs/components/dropdown-header
- Markdown: /ai/dropdown-header.md
- Source: src/components/primitives/Dropdown.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add dropdown-header
```

```tsx
import { DropdownHeader } from 'filament-ui-react/components/primitives/dropdown-header';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| color | `FilamentColor` | — |
| icon | `IconName` | — |
| className | `string` | '' |
| children * | `ReactNode` | — |
