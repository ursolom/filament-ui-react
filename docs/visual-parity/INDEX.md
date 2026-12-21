# Visual parity — INDEX

Goal: pixel-perfect vs official Filament Demo. **Not claimed yet**: rows are
SOURCE-MATCH (official source value == our CSS value) until browser-measured
comparison rows from demo.filamentphp.com vs our deployment land per screen.

| Area | File | Rows | SOURCE-MATCH | OPEN / BLOCKED | Status |
|---|---|---|---|---|---|
| Dashboard | dashboard.md | 9 | 7 | 2 | IN PROGRESS |
| Sidebar/nav | sidebar-nav.md | 9 | 7 | 2 | IN PROGRESS |
| Table list | table-list.md | 9 | 7 | 2 | IN PROGRESS |
| Form create/edit | form-create-edit.md | 12 | 12 | 0 | SOURCE-MATCH |
| View/infolist | view-infolist.md | 5 | 2 | 3 | IN PROGRESS |
| Widgets/charts | widgets-charts.md | 5 | 2 | 3 | IN PROGRESS |
| Modal/actions | modal-actions.md | 7 | 7 | 0 | SOURCE-MATCH |
| Auth | auth.md | 5 | 4 | 1 | IN PROGRESS |
| App panel | app-panel.md | 5 | 5 | 0 | IN PROGRESS |
| Gallery forms | gallery-forms.md | 7 | 7 | 0 | SOURCE-MATCH |

Total: 73 rows, 60 SOURCE-MATCH, 13 OPEN/BLOCKED with evidence in each file.
Browser findings integrate here: add measured official px vs ours px rows,
fix in shared components/tokens, re-verify, flip status only with evidence.
