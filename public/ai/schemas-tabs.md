# Tabs (Schemas)

Tabs with fallback schema state so panel fields bind by name.

- Docs: /docs/components/schemas-tabs
- Markdown: /ai/schemas-tabs.md
- Source: src/components/schemas/Tabs.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add schemas-tabs
```

```tsx
import { Tabs } from 'filament-ui-react/components/schemas/schemas-tabs';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| contained | `boolean` | — |
| vertical | `boolean` | — |
| label | `string` | — |
| className | `string` | — |
| children * | `ReactNode` | — |
