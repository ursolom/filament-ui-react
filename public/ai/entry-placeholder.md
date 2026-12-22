# EntryPlaceholder (Infolists)

Entry Placeholder read-only infolist entry for view pages, composed inside an Infolist schema.

- Docs: /docs/components/entry-placeholder
- Markdown: /ai/entry-placeholder.md
- Source: src/components/infolists/EntryShell.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add entry-placeholder
```

```tsx
import { EntryPlaceholder } from 'filament-ui-react/components/infolists/entry-placeholder';
```

Styles: import tokens + the infolists sheet once (see /llms.txt).

## Backend wiring

Read-only: pass the record/entry values from your API; compose with schema layouts.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| children | `ReactNode` | '—' |
| className | `string` | '' |
