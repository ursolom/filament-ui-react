# Visual parity — View / infolist

| Element / property | Official (px) | Ours (px) | Official source | Ours source | Fix applied | Verification | Status |
|---|---|---|---|---|---|---|---|
| Section padding | 24 | 24 | section p-6 | tokens --section-padding | — | static | SOURCE-MATCH |
| Entry label/value font | 14 text-sm | 14 | infolist entry CSS | infolists.css | — | static | SOURCE-MATCH |
| Schema gap | 24 (INFERRED gap-6) | 24 | infolist-overview §5 INFERRED | tokens --schema-gap | — | static | OPEN |
| Icon entry size | IconSize px UNVERIFIED | token sizes 12/16/20/24/28/32 | support icon CSS TODO | tokens --icon-size-* | — | none | OPEN |
| Image entry default | UNVERIFIED | 40 (2.5rem) | spec TODO-VERIFY | ImageEntry | — | none | OPEN |

## Method & limits (honest)

- Official values: pinned Filament source CSS/PHP (`5a081a5`) via spec package
  `01-design-system` + component specs; class/file cited per row.
- Ours values: this repo's tokens/CSS (file cited), px = rem x 16.
- Verification so far: static source/CSS comparison + build/tests. **No live
  side-by-side pixel measurement against demo.filamentphp.com has been run by
  this agent yet** (browser comparison findings from parent integrate here).
  Rows are `SOURCE-MATCH` (values equal in source) not `PIXEL-PASS` until a
  browser-measured row lands. Do not claim 100% from this file alone.
