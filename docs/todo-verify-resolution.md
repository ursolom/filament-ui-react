# TODO-VERIFY resolution register

Resolved 2026-12-23 against the pinned checkouts (local, read-only):
Filament `5a081a5ee54487f36924ccc6c7a3455184e2248d`, Demo
`c2e48081a5462083f2f8c6e84420374395360e96`, plus the spec package.
Baseline: 75 lines / 76 occurrences in `src/` (the "78" count also
included docs mentions). After this change: **0 occurrences in
`src/`**; items that cannot be made identical in React are listed
as documented limitations below instead of code TODOs.

## Fixed in code (upstream value differed from ours)

| Item | Evidence (pinned) | Change |
|---|---|---|
| Trashed filter labels | `packages/tables/resources/lang/en/table.php` filters.trashed: "Without/With/Only **deleted** records" | labels corrected |
| Ternary placeholder / Yes / No | `TernaryFilter.php` setUp: placeholder `-`, true/false from `filament-forms::components.select.boolean` = Yes/No | placeholder `All` → `-` |
| Badge default color | `TextColumn.php`: `$badgeColor = filled($color) ? $color : 'primary'` | gray → primary |
| Column placeholder glyph | `HasPlaceholder.php` default `null`; column views render placeholder only when filled | `—` → blank |
| Limited-list remainder | lang `columns.text.more_list_items` = `and :count more` (expand: `Show :count more`) | `+N more` → `and N more` |
| Select column placeholder | `SelectColumn.php` placeholder = lang `columns.select.placeholder` = "Select an option", option not disabled upstream | default text set |
| Reorder handle icon | `CanReorderRecords.php` / column-manager blade: `Heroicon::Bars2` | bars-3 → bars-2 |
| Empty-state icon | `HasEmptyState.php`: `Heroicon::OutlinedXMark`; heading lang `empty.heading` = "No :model" | circle-stack → o-x-mark |
| Filter trigger icon | `HasFilters.php`: `Heroicon::Funnel` (solid); column manager `Heroicon::ViewColumns`, reorder `Heroicon::ArrowsUpDown` (already solid) | o-funnel → funnel |
| Project progress | Demo `ProjectsTable.php`: `actual_hours/estimated_hours*100`, `0%` when estimated 0, uncapped | task-completion formula replaced |
| Button/badge/text contrast shades | `ButtonComponentColorMap` (candidates 600/500, 400/300+500; dark 600/500+700; dark text ≥800 first, white fallback, AA 4.5), `BadgeComponent`/`LinkComponent`/`ToggleComponent` slots via `ComponentColorMap`/`Color::findShade` | `colors.ts` now ports the algorithm over token palettes; amber primary button falls back to bg-400/hover-300 with dark text (600 produces dark text, white on it is 3.19:1, so upstream pass 1 skips it), blue demo primary keeps bg-600/white |

## Verified as already correct (comment updated with citation)

- QueryBuilder operators/labels: upstream operators are direct/inverse
  pairs (`packages/query-builder/.../Operators/*`, lang
  `query-builder.php`): text Contains/Ends with/Equals/Starts with
  (+ inverse), number Equals/Is maximum/Is minimum (inverse =
  does-not-equal / greater-than / less-than, i.e. `!=`, `>`, `<`;
  `>=`/`<=` are the direct min/max), boolean Is true/Is false,
  select Is/Is not, Is filled/Is blank (our isEmpty/isNotEmpty are
  the inverse/direct of IsFilled, whose query is
  `whereNull or = ''`). Apply semantics: text via
  `apply_search_constraint` (LIKE pattern, case-insensitive forced
  only on pgsql), select inverse via `whereNotIn`/`whereNot`
  (SQL NULL rows excluded — our client `isNot` including nulls is a
  documented client-side difference, kept so incomplete rules do
  not hide rows). Unknown operators cannot occur upstream (closed
  operator set); pass-through is a React-only guard.
- QueryBuilder summary/active count: `QueryBuilder.php`
  `getRuleSummaries()` joins OR groups with ` AND ` inside groups and
  ` OR ` between, parentheses only when >1 summary (and iteration>1
  for OR); `getActiveCount()` counts leaf rules that pass validation,
  OR blocks structural. Our indicator count matches leaf-rule count
  for complete rules.
- QueryBuilder limits: `maxRules`/`maxNestingDepth` default `null`
  (unlimited) in both `QueryBuilder.php` and `RuleBuilder.php`;
  our depth-5 cap is a UI guard only, now documented as such.
- Summary default scope: summaries render page + all + group scopes
  (`CanSummarizeRecords.php`, page summary only when paginated);
  a summarizer has no scope of its own upstream.
- Cursor pagination: `CanPaginateRecords.php` uses Laravel
  `cursorPaginate` (prev/next cursors, no page numbers/total);
  client emulation as prev/next is the honest equivalent.
- Table CSS: striped = `bg-gray-50 dark:bg-white/5` (`row.css`);
  content grid = `gap-4 p-4 sm:px-6`, cards `rounded-xl shadow-sm
  ring-1 ring-gray-950/5` (`content.css`); stacked-on-mobile =
  block rows `py-2`, cells `px-4`, thead hidden (`table.css`);
  column-manager items `pt-6` with `-mt-6` list offset
  (`column-manager.css`); search field has no width of its own
  upstream (toolbar flex item, input wrapper sizing).
- Column layouts: grid gap sm=1/lg=3 (`columns/layout/grid.css`),
  split `items-center gap-3`, stacking below breakpoint with
  `flex-col gap-2` (`split.css`), stack space-y 1/2/3 by gap size
  (`stack.css`); image height default `2.5rem` (`2rem` stacked),
  width only when circular/square (`ImageColumn.php`); boolean icons
  `OutlinedCheckCircle`/`OutlinedXCircle` (`IconColumn.php`).
- Formats: date `M j, Y`, dateTime `M j, Y H:i:s`, time `H:i:s`,
  currency `usd`, number locale = app locale
  (`HasDefaultDataFormattingSettings.php`, `CanFormatState.php`);
  since = Carbon `diffForHumans()`. Intl equivalents kept.
- Widgets CSS: stat card/content/label/value/description/chart
  metrics from `stats-overview-widget.css` (chart canvas `h-6`,
  absolute bottom, so content overlap is by design upstream);
  `.fi-wi` gap-6 (`widget.css`); account widget avatar `size="lg"`
  = size-10, section content `flex items-center gap-x-3`
  (`account-widget.blade.php`/`account-widget.css`, avatar.css);
  filament-info logo `h-5`, version `mt-2 text-xs`, links
  `flex flex-col items-end gap-y-1` (blade + css).
- Chart.js: upstream `chart.js ^4.4.7`, Filament overrides only
  legend position bottom, animation duration 0, font family, grid/
  border display, arc legend labels darkened 0.2, bar/scatter/line
  color normalization (`packages/widgets/resources/js/components/chart.js`).
  Chart.js defaults (verified against installed chart.js): font
  12px, line borderWidth 3, arc borderWidth 2, point radius 3,
  bar value scale `beginAtZero: true`, polarArea r `beginAtZero:
  true`. Our SVG renderer is an approximation of canvas output —
  see limitations.
- Schema headings: `HasHeadings.php` level = root level + index,
  `>6` renders `<p>` (not clamp to h6); child root = level +
  headings count (Section = 1 when it has a heading).
- Code entry: `code.css` sets only overflow/radius/padding/ring on
  `.phiki`; font size comes from Phiki output/inheritance — no
  upstream monospace size exists to copy.
- Import action: `ImportAction.php` schema = FileUpload (CSV types,
  hidden label) + Fieldset "columns" (1 column, inline label) of
  per-column Selects over CSV headers, guesses auto-mapped
  case-insensitively, visible only after upload; queued job +
  notifications are server-side.
- Action group placement: nested groups default `right-top`
  (`ActionGroup.php`), bulk groups `bottom-start`; our placement
  scale carries the same strings.
- Create-another preserve: `CreateAction::preserveFormDataWhenCreatingAnother(array|Closure)`
  keeps named fields (or closure result) from raw state.
- Demo state: payment providers are exactly `stripe`/`paypal`
  (relation managers + factory; column is a plain string);
  product units default kg/cm/cm/cm/l (products migration; free
  strings, no enum); Brand/ProductCategory/Post use Spatie
  InteractsWithMedia (media collections, no image column); Post
  tags via Spatie HasTags; Project `plan` is json/array cast with
  Builder blocks milestone/task_group/checkpoint (ProjectForm);
  money columns are `decimal(10,2)`/`decimal(12,2)` major units;
  order `total_price` is a stored decimal column (factory-random in
  demo, not derived from items — our computed total is a React
  consistency helper, documented); notifications `data` json shape
  is `{actions, body, status, title, ...}` per
  `Notification::toArray()`/`fromArray()`.
- Icon alias status: host-registered aliases have no upstream
  verification by definition; status renamed in comments only.

## Documented limitations (impossible to make identical in React)

1. **Server-component (PHP) fields** — React-only product decision:
   `LivewireField`, the schemas `Livewire` component and the host
   bridge were removed entirely (187 components). Custom fields are
   plain React host components via `ViewField`/`JsField`, bound to
   schema state by name; there is no PHP/server-component mount.
2. **Chart.js canvas rendering** — tick generation, arc/line
   geometry and tooltips are Chart.js internals; our SVG matches
   defaults above but is not pixel-identical canvas output.
3. **Phiki highlighting** — server-side PHP highlighter; client
   tokenizer approximates token colors, not Phiki themes.
4. **SQL semantics** — LIKE collation, NULL handling in inverse
   operators, relationship/aggregate constraints, and cursor
   pagination are database behaviors; client predicates document
   where they differ.
5. **Importer queue/notifications, media library, tags** — server
   systems; React exposes handler contracts and flattened shapes.
6. **Palette contrast conflicts** — upstream gray-400 placeholder
   text (`entry.css` fi-in-placeholder, 2.51:1), gray-500
   notification body on white, and success/amber text shades chosen
   by the upstream color maps are parity surfaces: recoloring them
   would diverge from Filament. Contrast was fixed where upstream
   itself resolves shades by contrast (button/badge/link/toggle/
   outlined) and in non-parity docs chrome. Remaining axe
   color-contrast nodes are enumerated in
   `docs/visual-audit/component-matrix.md`.

## Parity pass 2026-12-23 (pinned 5a081a5)

- TabsItem: `tag` decides element; `aria-current="true"` for button,
  `"page"` for anchor (`tabs/item.blade.php:51`); badge default color
  primary (`badge.blade.php:2`); `iconColor`/`badgeTooltip` honoured.
- DropdownListItem: `tag="form"` (form + submit button) and
  `tag="div"|"span"|"li"` (`dropdown/list/item.blade.php`);
  `keyBindings` click the item; `tooltip`/`badgeTooltip`/`iconColor`;
  badge default primary.
- Infolist `record` was inert: now context (`useInfolistRecord`,
  `useEntryState`); Text/Color/Icon entries default to `record[name]`
  (dot paths), explicit `value` wins.
- InputSelect `inlineSuffix` is declared-but-unused upstream
  (`input/select.blade.php`) — parity, not a gap.
- Evidence: `tests/parity-pass-2026-12-23.test.tsx` (8 tests).
  100% parity is NOT claimed: no per-component PHP reference render
  exists; visual cells stay BLOCKED/FAIL in the audit matrix.
