# Visual parity — Table list

| Element / property | Official (px) | Ours (px) | Official source | Ours source | Fix applied | Verification | Status |
|---|---|---|---|---|---|---|---|
| Header cell padding | 8 block / 12 inline, first/last 16, sm+ 24 | 8/12, 16, sm+ 24 | tables header cell CSS | tables.css .fi-ta-header-cell | — | static | SOURCE-MATCH |
| Header font | 14/20 weight 500 | 14/20 500 | text-sm font-medium | tables.css | — | static | SOURCE-MATCH |
| Cell font | 14/24 (text-sm leading-6) | 14/24 | text column | tables.css .fi-ta-text-item | — | static | SOURCE-MATCH |
| Search debounce | 500ms | 500ms | TABLE-001 §8 | DataTable searchDebounceMs default | — | unit test (0 override) | SOURCE-MATCH |
| Pagination per-page | 10/25/50 defaults | 10/25/50 | pagination spec | DataTable | — | static | SOURCE-MATCH |
| Striped shade | UNVERIFIED exact | role-hover-fill | spec TODO-VERIFY | tables.css | — | none | OPEN |
| Content-grid metrics | UNVERIFIED | implemented per spec inference | spec TODO-VERIFY | tables.css | — | none | OPEN |
| Sort header cursor | pointer | pointer | table sort CSS | tables.css cursor rules | cursor audit | grep | SOURCE-MATCH |
| Reorder handle cursor | move | move | reorder CSS | tables.css | — | grep | SOURCE-MATCH |

## Method & limits (honest)

- Official values: pinned Filament source CSS/PHP (`5a081a5`) via spec package
  `01-design-system` + component specs; class/file cited per row.
- Ours values: this repo's tokens/CSS (file cited), px = rem x 16.
- Verification so far: static source/CSS comparison + build/tests. **No live
  side-by-side pixel measurement against demo.filamentphp.com has been run by
  this agent yet** (browser comparison findings from parent integrate here).
  Rows are `SOURCE-MATCH` (values equal in source) not `PIXEL-PASS` until a
  browser-measured row lands. Do not claim 100% from this file alone.
