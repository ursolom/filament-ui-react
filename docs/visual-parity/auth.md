# Visual parity — Auth

| Element / property | Official (px) | Ours (px) | Official source | Ours source | Fix applied | Verification | Status |
|---|---|---|---|---|---|---|---|
| Simple layout max-width | 512 max-w-lg | 512 | SimpleLayout | tokens --simple-max-width 32rem | — | static | SOURCE-MATCH |
| Heading | 24/32 text-2xl bold center | 24/32 | simple layout heading | layout.css:791-809 | — | static | SOURCE-MATCH |
| Input padding/font | 12/6, 14/24 | 12/6, 14/24 | input.css | primitives.css .fi-input | focus fix | static | SOURCE-MATCH |
| Password reveal icon | 20 size-5 | 20 | icon size-5 | tokens --icon-size-md | — | static | SOURCE-MATCH |
| Auth copy/cooldown | TODO-VERIFY | implemented | PANEL-011 | AuthPages.tsx | — | static | OPEN |

## Method & limits (honest)

- Official values: pinned Filament source CSS/PHP (`5a081a5`) via spec package
  `01-design-system` + component specs; class/file cited per row.
- Ours values: this repo's tokens/CSS (file cited), px = rem x 16.
- Verification so far: static source/CSS comparison + build/tests. **No live
  side-by-side pixel measurement against demo.filamentphp.com has been run by
  this agent yet** (browser comparison findings from parent integrate here).
  Rows are `SOURCE-MATCH` (values equal in source) not `PIXEL-PASS` until a
  browser-measured row lands. Do not claim 100% from this file alone.
