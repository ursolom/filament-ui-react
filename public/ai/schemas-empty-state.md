# EmptyState (Schemas)

Empty State schema layout component for composing forms, infolists and page content.

- Docs: /docs/components/schemas-empty-state
- Markdown: /ai/schemas-empty-state.md
- Source: src/components/schemas/EmptyState.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add schemas-empty-state
```

```tsx
import { EmptyState } from 'filament-ui-react/components/schemas/schemas-empty-state';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| heading * | `ReactNode` | — |
| headingAs | `'h1' \| 'h2' \| 'h3' \| 'h4'` | — |
| description | `ReactNode` | — |
| icon | `IconName` | — |
| iconColor | `FilamentColor` | 'primary' |
| iconSize | `FilamentIconSize` | — |
| compact | `boolean` | false |
| contained | `boolean` | true |
| footer | `ReactNode` | — |
| className | `string` | '' |
