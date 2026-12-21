# Visual parity — Sidebar / navigation

| Element / property | Official (px) | Ours (px) | Official source | Ours source | Fix applied | Verification | Status |
|---|---|---|---|---|---|---|---|
| Sidebar width | 320 | 320 | HasSidebar.php#L11 | tokens --sidebar-width 20rem | — | static | SOURCE-MATCH |
| Sidebar collapsed | 72 | 72 | HasSidebar.php#L13 | tokens --sidebar-collapsed-width 4.5rem | — | static | SOURCE-MATCH |
| Topbar height (app panel) | 64 | 64 | topbar.css#L2 | tokens --topbar-height 4rem | fidelity batch | static | SOURCE-MATCH |
| Admin topbar | absent (topbar(false)) | absent | Demo panel config | src/layout | — | route smoke | SOURCE-MATCH |
| Nav item icon | 20 (size-5) | 20 | icon.css size-5 | tokens --icon-size-md | — | static | SOURCE-MATCH |
| Nav item font | 14/20 text-sm | 14 | sidebar item text-sm | navigation.css | — | static | SOURCE-MATCH |
| Group label font | 13 (0.8125rem in ours) | 13 | TODO-VERIFY exact | layout.css:452 | — | static only | OPEN |
| Mobile drawer breakpoint | lg 1024 | 1024 | sidebar lg: classes | layout.css | — | static | SOURCE-MATCH |
| Brand logo | SVG logo files | text mark | Demo brandLogo | DemoApp logo span | none yet | visual | OPEN |

## Method & limits (honest)

- Official values: pinned Filament source CSS/PHP (`5a081a5`) via spec package
  `01-design-system` + component specs; class/file cited per row.
- Ours values: this repo's tokens/CSS (file cited), px = rem x 16.
- Verification so far: static source/CSS comparison + build/tests. **No live
  side-by-side pixel measurement against demo.filamentphp.com has been run by
  this agent yet** (browser comparison findings from parent integrate here).
  Rows are `SOURCE-MATCH` (values equal in source) not `PIXEL-PASS` until a
  browser-measured row lands. Do not claim 100% from this file alone.
