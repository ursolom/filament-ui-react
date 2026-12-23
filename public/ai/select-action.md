# SelectAction (Actions)

Action rendered as a native <select> bound to a property (grouping / sort / page-size pickers in the table toolbar), not a record operation. Changing the value updates state live; no modal, no handler in typical use.

- Docs: /docs/components/select-action
- Markdown: /ai/select-action.md
- Source: src/components/actions/SelectAction.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add select-action
```

```tsx
import { SelectAction } from 'filament-ui-react/components/actions/select-action';
```

Styles: import tokens + the actions sheet once (see /llms.txt).

## Backend wiring

Actions are data (ActionDef). Backend call: request={{url, method, noBody, mapData}} or onRun handler; modal form data becomes the JSON body; bulk sends {ids: selectedIds}.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| name * | `string` | — |
| label | `string` | — |
| value * | `string \| null` | — |
| options * | `SelectActionOption[]` | — |
| placeholder | `string` | — |
| disabled | `boolean` | false |
| onChange * | `(value: string \| null) => void` | — |
| className | `string` | '' |
| showLabel | `boolean` | — |
