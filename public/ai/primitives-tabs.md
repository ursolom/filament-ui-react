# Tabs (Primitives)

Tabs & TabsItem — active bg-gray-50 dark:bg-white/5 with primary-700/400 label & icon.

- Docs: /docs/components/primitives-tabs
- Markdown: /ai/primitives-tabs.md
- Source: src/components/primitives/Tabs.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add primitives-tabs
```

```tsx
import { Tabs } from 'filament-ui-react/components/primitives/primitives-tabs';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| contained | `boolean` | false |
| vertical | `boolean` | false |
| label | `string` | — |
| className | `string` | '' |
| children * | `ReactNode` | — |
