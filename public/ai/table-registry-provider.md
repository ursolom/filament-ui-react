# TableRegistryProvider (Schemas)

Table Registry Provider schema layout component for composing forms, infolists and page content.

- Docs: /docs/components/table-registry-provider
- Markdown: /ai/table-registry-provider.md
- Source: src/components/schemas/EmbeddedTable.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add table-registry-provider
```

```tsx
import { TableRegistryProvider } from 'filament-ui-react/components/schemas/table-registry-provider';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| hostTable | `EmbeddedTableRenderer` | — |
| tables | `Record<string, EmbeddedTableRenderer>` | {} |
| children * | `ReactNode` | — |
