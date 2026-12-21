# Visual parity — App panel (tenancy)

| Element / property | Official (px) | Ours (px) | Official source | Ours source | Fix applied | Verification | Status |
|---|---|---|---|---|---|---|---|
| Topbar height | 64 | 64 | topbar.css#L2 | tokens --topbar-height | fidelity batch | static | SOURCE-MATCH |
| Sidebar width | 320/72 | 320/72 | HasSidebar.php | tokens | — | static | SOURCE-MATCH |
| Tenant menu | dropdown anatomy per NAV-007 | same classes | tenant-menu blade | TenantMenu.tsx | fidelity batch | static | SOURCE-MATCH |
| Settings body | intentionally empty | empty | DEMO-PAGE-003 | DemoApp | — | route smoke | SOURCE-MATCH |
| Unknown /app/* route | 404 expected | in-shell Page not found + Back to Settings | checklist FUNCTIONAL §2 | DemoApp | Phase 7 QA fix | code + tsc | SOURCE-MATCH |

## Method & limits (honest)

- Official values: pinned Filament source CSS/PHP (`5a081a5`) via spec package
  `01-design-system` + component specs; class/file cited per row.
- Ours values: this repo's tokens/CSS (file cited), px = rem x 16.
- Verification so far: static source/CSS comparison + build/tests. **No live
  side-by-side pixel measurement against demo.filamentphp.com has been run by
  this agent yet** (browser comparison findings from parent integrate here).
  Rows are `SOURCE-MATCH` (values equal in source) not `PIXEL-PASS` until a
  browser-measured row lands. Do not claim 100% from this file alone.
