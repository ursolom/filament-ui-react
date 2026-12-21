# Visual parity — Gallery forms (component fidelity)

| Element / property | Official (px) | Ours (px) | Official source | Ours source | Fix applied | Verification | Status |
|---|---|---|---|---|---|---|---|
| ColorPicker panel | 200 SV + hue/alpha, no swatches | same | vanilla-colorful | ColorPicker.tsx | fidelity batch | unit test open | SOURCE-MATCH |
| DateTime hour | wrapping hour/minute/second inputs | same | datetime Alpine | DateTimePicker.tsx | fidelity batch | unit test hour=14 | SOURCE-MATCH |
| Markdown toolbar | EasyMDE documented set, no tabs | same lib 2.18.0 | markdown editor source | MarkdownEditor.tsx | fidelity batch | static | SOURCE-MATCH |
| Rich toolbar | TipTap full registry | same @tiptap 3.31.4 | rich editor source | RichEditor.tsx | fidelity batch | static | SOURCE-MATCH |
| Slider vertical | noUiSlider vertical, tooltip left | same 15.8.1 | nouislider | Slider.tsx | fidelity batch | unit render | SOURCE-MATCH |
| FileUpload card mode | FilePond grid cards + preview | same 4.32.7 + plugins | filepond | FileUpload.tsx | fidelity batch | static | SOURCE-MATCH |
| Cursor contract | pointer clickable, default disabled, text input, move reorder, grab slider | same | production CSS audit | all CSS grep: pointer 33 rules scoped, default 9, move 2, text 2, not-allowed 9, wait 6, grab 3 | cursor batches | grep audit Phase 7 | SOURCE-MATCH |

## Method & limits (honest)

- Official values: pinned Filament source CSS/PHP (`5a081a5`) via spec package
  `01-design-system` + component specs; class/file cited per row.
- Ours values: this repo's tokens/CSS (file cited), px = rem x 16.
- Verification so far: static source/CSS comparison + build/tests. **No live
  side-by-side pixel measurement against demo.filamentphp.com has been run by
  this agent yet** (browser comparison findings from parent integrate here).
  Rows are `SOURCE-MATCH` (values equal in source) not `PIXEL-PASS` until a
  browser-measured row lands. Do not claim 100% from this file alone.
