# Visual parity — Modal / actions

| Element / property | Official (px) | Ours (px) | Official source | Ours source | Fix applied | Verification | Status |
|---|---|---|---|---|---|---|---|
| Modal z-index | overlay 40 / content 50 | 40/50 | modal.css#L119 | tokens --z-modal* | — | static | SOURCE-MATCH |
| Modal motion | 300ms | 300 | modal transition | tokens --motion-overlay | — | static | SOURCE-MATCH |
| Modal widths | Width scale sm..screen | fi-width-* classes | modal width classes | Modal.tsx + primitives.css | fidelity batch | static | SOURCE-MATCH |
| Slide-over | full height h-dvh | 100dvh | modal slide-over CSS | primitives.css .fi-modal | fidelity batch | static | SOURCE-MATCH |
| Button in footer | 12/8 padding, 8 radius | 12/8, 8 | button.css | primitives.css .fi-btn | — | static | SOURCE-MATCH |
| Confirmation lifecycle | confirm before run | same | ACTION-001 | Action.tsx | — | unit test | SOURCE-MATCH |
| Validation keeps open | errors inline, modal stays | same | ACTION-001 §8 | Action.tsx | — | unit test | SOURCE-MATCH |

## Method & limits (honest)

- Official values: pinned Filament source CSS/PHP (`5a081a5`) via spec package
  `01-design-system` + component specs; class/file cited per row.
- Ours values: this repo's tokens/CSS (file cited), px = rem x 16.
- Verification so far: static source/CSS comparison + build/tests. **No live
  side-by-side pixel measurement against demo.filamentphp.com has been run by
  this agent yet** (browser comparison findings from parent integrate here).
  Rows are `SOURCE-MATCH` (values equal in source) not `PIXEL-PASS` until a
  browser-measured row lands. Do not claim 100% from this file alone.
