# RenderHookRegistryProvider (Schemas)

Render Hook Registry Provider schema layout component for composing forms, infolists and page content.

- Docs: /docs/components/render-hook-registry-provider
- Markdown: /ai/render-hook-registry-provider.md
- Source: src/components/schemas/RenderHook.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add render-hook-registry-provider
```

```tsx
import { RenderHookRegistryProvider } from 'filament-ui-react/components/schemas/render-hook-registry-provider';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| hooks * | `RenderHookRegistryMap` | — |
| children * | `ReactNode` | — |
