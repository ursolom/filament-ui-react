# TabsItem (Primitives)

Tabs & TabsItem — active bg-gray-50 dark:bg-white/5 with primary-700/400 label & icon.

- Docs: /docs/components/tabs-item
- Markdown: /ai/tabs-item.md
- Source: src/components/primitives/Tabs.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add tabs-item
```

```tsx
import { TabsItem } from 'filament-ui-react/components/primitives/tabs-item';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| active | `boolean` | false |
| icon | `IconName` | — |
| iconPosition | `'before' \| 'after'` | 'before' |
| badge | `ReactNode` | — |
| badgeColor | `FilamentColor` | — |
| badgeIcon | `IconName` | — |
| className | `string` | '' |
| children * | `ReactNode` | — |
| href | `string` | — |
| tag | `'a'` | — |
