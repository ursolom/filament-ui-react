# RelationManagers (Panels)

Tabbed relation managers (: tabs when >1 manager; a single manager renders without a tab strip). Lazy managers show a placeholder until first activated .

- Docs: /docs/components/relation-managers
- Markdown: /ai/relation-managers.md
- Source: src/components/panels/RelationManager.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add relation-managers
```

```tsx
import { RelationManagers } from 'filament-ui-react/components/panels/relation-managers';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| managers * | `RelationManagerEntry[]` | — |
| activeId | `string` | — |
| defaultActiveId | `string` | — |
| onActiveChange | `(id: string) => void` | — |
| className | `string` | '' |
