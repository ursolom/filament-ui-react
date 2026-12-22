# ActionRenderer (Actions)

One renderer for every trigger variant (button default / icon-button / link / badge / grouped) and one modal host implementing the lifecycle: mount (fillForm) → confirmation/form modal → validate → before

- Docs: /docs/components/action-renderer
- Markdown: /ai/action-renderer.md
- Source: src/components/actions/Action.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add action-renderer
```

```tsx
import { ActionRenderer } from 'filament-ui-react/components/actions/action-renderer';
```

Styles: import tokens + the actions sheet once (see /llms.txt).

## Backend wiring

Actions are data (ActionDef). Backend call: request={{url, method, noBody, mapData}} or onRun handler; modal form data becomes the JSON body; bulk sends {ids: selectedIds}.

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
