# ActionGroup (Actions)

Dropdown (default icon-button ellipsis-vertical trigger) or button-group containing actions/sub-groups. Hidden when all children hidden. BulkActionGroup —: near-empty subclass; same renderer with

- Docs: /docs/components/action-group
- Markdown: /ai/action-group.md
- Source: src/components/actions/ActionGroup.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add action-group
```

```tsx
import { ActionGroup } from 'filament-ui-react/components/actions/action-group';
```

Styles: import tokens + the actions sheet once (see /llms.txt).

## Backend wiring

Actions are data (ActionDef). Backend call: request={{url, method, noBody, mapData}} or onRun handler; modal form data becomes the JSON body; bulk sends {ids: selectedIds}.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| def * | `ActionGroupDef<Row>` | — |
| record | `Row` | — |
| records | `Row[]` | — |
| selectedIds | `string[]` | — |
| className | `string` | — |
