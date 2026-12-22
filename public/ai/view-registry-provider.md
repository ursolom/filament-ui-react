# ViewRegistryProvider (Schemas)

View Registry Provider schema layout component for composing forms, infolists and page content.

- Docs: /docs/components/view-registry-provider
- Markdown: /ai/view-registry-provider.md
- Source: src/components/schemas/View.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add view-registry-provider
```

```tsx
import { ViewRegistryProvider } from 'filament-ui-react/components/schemas/view-registry-provider';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| views * | `Record<string, SchemaViewComponent>` | — |
| children * | `ReactNode` | — |
