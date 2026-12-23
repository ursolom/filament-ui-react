# RelationManager (Panels)

One relation manager: DataTable + modal CRUD / associate / detach actions composed from the actions presets. Extra actions in `table` are appended after the defaults; per-action authorization is expressed through can* flags and ActionDef.authorized.

- Docs: /docs/components/relation-manager
- Markdown: /ai/relation-manager.md
- Source: src/components/panels/RelationManager.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add relation-manager
```

```tsx
import { RelationManager } from 'filament-ui-react/components/panels/relation-manager';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| relationship * | `string` | — |
| title | `ReactNode` | — |
| icon | `IconName` | — |
| badge | `ReactNode` | — |
| badgeColor | `string` | — |
| badgeTooltip | `string` | — |
| table * | `DataTableProps<Row>` | — |
| modelLabel | `string` | — |
| modelLabelPlural | `string` | — |
| form | `(ctx: ActionFormContext<Row>) => ReactNode` | — |
| infolist | `(ctx: ActionFormContext<Row>) => ReactNode` | — |
| fillForm | `ActionDef<Row>['fillForm']` | — |
| validate | `ActionDef<Row>['validate']` | — |
| onCreate | `(ctx: ActionRunContext<Row>) => void \| Promise<void>` | — |
| onEdit | `(ctx: ActionRunContext<Row>) => void \| Promise<void>` | — |
| onDelete | `(ctx: ActionRunContext<Row>) => void \| Promise<void>` | — |
| associateOptions | `{ value: string; label: string }[]` | — |
| associateLabel | `string` | — |
| detachLabel | `string` | — |
| onAssociate | `(ctx: ActionRunContext<Row>) => void \| Promise<void>` | — |
| onDetach | `(ctx: ActionRunContext<Row>) => void \| Promise<void>` | — |
| canCreate | `boolean` | — |
| canEdit | `boolean` | — |
| canView | `boolean` | — |
| canDelete | `boolean` | — |
