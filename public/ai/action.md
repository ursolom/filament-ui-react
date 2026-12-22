# Action (Actions)

One renderer for every trigger variant (button default / icon-button / link / badge / grouped) and one modal host implementing the lifecycle: mount (fillForm) → confirmation/form modal → validate → before

- Docs: /docs/components/action
- Markdown: /ai/action.md
- Source: src/components/actions/Action.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add action
```

```tsx
import { Action } from 'filament-ui-react/components/actions/action';
```

Styles: import tokens + the actions sheet once (see /llms.txt).

## Backend wiring

ActionDef.request: { url: '/api/products/{id}', method, noBody, mapData, headers } or handler; lifecycle before -> request -> onRun -> after; success/failure notifications built in.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| def * | `ActionDef<Row>` | — |
| record | `Row` | — |
| records | `Row[]` | — |
| selectedIds | `string[]` | — |
| arguments | `Record<string, unknown>` | — |
| grouped | `boolean` | — |
| hideTrigger | `boolean` | — |
| modalOpen | `boolean` | — |
| onModalOpenChange | `(open: boolean) => void` | — |
| className | `string` | — |
