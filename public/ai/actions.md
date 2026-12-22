# Actions components

6 components. Install the category with
`npx filament-ui-react add actions` or import from
`filament-ui-react/components/actions`.

- [Action](/ai/action.md) — One renderer for every trigger variant (button default / icon-button / link / badge / grouped) and one modal host implementing the lifecycle: mount (fillForm) → confirmation/form modal → validate → before
- [ActionGroup](/ai/action-group.md) — Dropdown (default icon-button ellipsis-vertical trigger) or button-group containing actions/sub-groups. Hidden when all children hidden. BulkActionGroup —: near-empty subclass; same renderer with
- [ActionRenderer](/ai/action-renderer.md) — One renderer for every trigger variant (button default / icon-button / link / badge / grouped) and one modal host implementing the lifecycle: mount (fillForm) → confirmation/form modal → validate → before
- [BulkAction](/ai/bulk-action.md) — Action operating on selected records; shown in the selection toolbar, hidden until selection is non-empty. Handler receives selected records (or IDs only with fetchSelectedRecords=false). Selection cleared only
- [BulkActionGroup](/ai/bulk-action-group.md) — Dropdown (default icon-button ellipsis-vertical trigger) or button-group containing actions/sub-groups. Hidden when all children hidden. BulkActionGroup —: near-empty subclass; same renderer with
- [SelectAction](/ai/select-action.md) — Action rendered as a native <select> bound to a property (grouping / sort / page-size pickers in the table toolbar), not a record operation. Changing the value updates state live; no modal, no handler in typical use.
