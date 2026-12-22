# Callout (Schemas)

Callout schema layout component for composing forms, infolists and page content.

- Docs: /docs/components/schemas-callout
- Markdown: /ai/schemas-callout.md
- Source: src/components/schemas/Callout.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add schemas-callout
```

```tsx
import { Callout } from 'filament-ui-react/components/schemas/schemas-callout';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| color | `FilamentColor` | — |
| icon | `IconName` | — |
| iconColor | `FilamentColor` | — |
| iconSize | `FilamentIconSize` | — |
| heading | `ReactNode` | — |
| description | `ReactNode` | — |
| footer | `ReactNode` | — |
| controls | `ReactNode` | — |
| children | `ReactNode` | — |
