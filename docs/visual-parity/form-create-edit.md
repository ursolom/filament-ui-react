# Visual parity — Form create/edit

| Element / property | Official (px) | Ours (px) | Official source | Ours source | Fix applied | Verification | Status |
|---|---|---|---|---|---|---|---|
| Input padding | 12 inline / 6 block (px-3 py-1.5) | 12/6 | input.css px-3 py-1.5 | primitives.css .fi-input | — | static | SOURCE-MATCH |
| Input font | 14/24 text-sm leading-6 | 14/24 | input.css | primitives.css .fi-input | — | static | SOURCE-MATCH |
| Control radius | 8 rounded-lg | 8 | rounded-lg | tokens --radius-control | — | static | SOURCE-MATCH |
| Field gap | 8 gap-y-2 | 8 | field.css | tokens --field-gap | — | static | SOURCE-MATCH |
| Schema gap | 24 gap-6, dense 12 | 24/12 | schema grid | tokens --schema-gap* | — | static | SOURCE-MATCH |
| Button padding | 12/8 px-3 py-2 | 12/8 | button.css | primitives.css .fi-btn | — | static | SOURCE-MATCH |
| Button radius/font | 8, 14 text-sm medium | 8, 14 | button.css | primitives.css .fi-btn | — | static | SOURCE-MATCH |
| Button gap icon-label | 6 gap-1.5 | 6 | button.css | primitives.css .fi-btn | — | static | SOURCE-MATCH |
| Focus ring | single ring, no double outline | single wrapper ring | input wrapper CSS | forms/primitives CSS | fidelity batch (user screenshot) | static; user re-check open | SOURCE-MATCH |
| ColorPicker SV area | 200px | 200 | vanilla-colorful anatomy | ColorPicker.tsx | fidelity batch | static | SOURCE-MATCH |
| Slider vertical tooltip | left of handle, grab cursor | same (noUiSlider 15.8.1) | nouislider CSS | Slider.tsx | fidelity batch | unit render | SOURCE-MATCH |
| FileUpload cards | FilePond 4.32.7 layout | same lib | filepond CSS | FileUpload.tsx | fidelity batch | static | SOURCE-MATCH |

## Method & limits (honest)

- Official values: pinned Filament source CSS/PHP (`5a081a5`) via spec package
  `01-design-system` + component specs; class/file cited per row.
- Ours values: this repo's tokens/CSS (file cited), px = rem x 16.
- Verification so far: static source/CSS comparison + build/tests. **No live
  side-by-side pixel measurement against demo.filamentphp.com has been run by
  this agent yet** (browser comparison findings from parent integrate here).
  Rows are `SOURCE-MATCH` (values equal in source) not `PIXEL-PASS` until a
  browser-measured row lands. Do not claim 100% from this file alone.
