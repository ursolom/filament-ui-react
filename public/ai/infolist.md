# Infolist (Infolists)

Infolist read-only infolist entry for view pages, composed inside an Infolist schema.

- Docs: /docs/components/infolist
- Markdown: /ai/infolist.md
- Source: src/components/infolists/EntryShell.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add infolist
```

```tsx
import { Infolist } from 'filament-ui-react/components/infolists/infolist';
```

Styles: import tokens + the infolists sheet once (see /llms.txt).

## Backend wiring

Read-only: pass the record/entry values from your API; compose with schema layouts.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| record | `Record<string, unknown>` | — |
| columns | `ColumnsConfig` | 2 |
| gap | `boolean` | true |
| dense | `boolean` | false |
| className | `string` | '' |
| children * | `ReactNode` | — |
