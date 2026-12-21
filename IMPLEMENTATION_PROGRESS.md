# Filament React UI & Demo Rebuild — Implementation Progress

Contract: **Filament 5.x production UI** (`packages/*` @ `5a081a5ee54487f36924ccc6c7a3455184e2248d`) themed with **official Filament Demo overrides** (`filamentphp/demo` @ `c2e48081a5462083f2f8c6e84420374395360e96` — Blue primary, Albert Sans, no topbar, SPA, database notifications, global search Cmd+K/Ctrl+K).

Frontend-only React 19 + TypeScript + Tailwind CSS 4. Tokens only (zero hard-coded hex values outside token files). Icons via `@heroicons/react` only.

---

## Completed Phases & Batches

| Phase / Batch | Scope | Coverage | Gallery Route | Status |
|---|---|---|---|---|
| Phase 0 — Understanding | Architecture & spec contract | Approved plan (`implementation_plan.md`) | — | DONE |
| Phase 1 — Design System | Color/type/spacing/radius/shadow/icon tokens (Demo + Prod, light/dark, RTL) | **158/158** tokens | `/gallery/tokens` | DONE |
| Phase 2 — UI Primitives (Batches 1–4) | Icon, Button, IconButton, Badge, Avatar, Link, ButtonGroup, Input, InputWrapper, InputCheckbox, InputRadio, Toggle, InputSelect, InputOneTimeCode, Dropdown, Modal, Tabs, Pagination, Breadcrumbs, Actions, Card, Callout, EmptyState, Fieldset, Section, LoadingIndicator, LoadingPlaceholder, LoadingSection | **28/28** primitives (`PRIM-001`–`PRIM-028`) | `/gallery` | DONE |
| Phase 3 — Schemas (Batches 1–2) | `SCHEMA_OVERVIEW` runtime + Grid, Group, Flex, Fieldset, Section, Tabs, Wizard, FusedGroup, Form, Actions, Text, Callout, EmbeddedSchema, EmbeddedTable, EmptyState, Html, Icon, Image, JsComponent, Livewire, RenderHook, UnorderedList, View | **24/24** schemas | `/gallery/schemas` | DONE |
| Cursor Behavior Audit & Fix | Verified Filament production cursor contract (`button.css`, `link.css`, `icon-button.css`, `badge.css`, dropdown trigger, toggle, collapsible headers, reorder handles, copyable entries, rich select disabled, editor disabled/wait) | Cross-cutting | All galleries | DONE |
| Phase 3 — Forms (Batches 1–3) | `FIELD_OVERVIEW` (`FieldWrapper`) + TextInput, Textarea, Select, MultiSelect, Checkbox, CheckboxList, Toggle, ToggleButtons, Radio, Hidden, Placeholder, DateTimePicker, DatePicker, TimePicker, FileUpload, KeyValue, TagsInput, ColorPicker, Slider, OneTimeCodeInput, MorphToSelect, ModalTableSelect, TableSelect, RichEditor, MarkdownEditor, CodeEditor, Repeater, RelationshipRepeater, Builder, ViewField, JsField, LivewireField | **33/33** component `.tsx` files (36 total files w/ `types.ts`, `index.ts`, `forms.css`) | `/gallery/forms` | DONE |
| Phase 3 — Infolists | `INFO-001` (`Infolist` & `EntryShell`) + `TextEntry`, `IconEntry`, `ImageEntry`, `ColorEntry`, `CodeEntry`, `KeyValueEntry`, `RepeatableEntry`, `ViewEntry` | **9/9** specs (`INFO-001`–`INFO-009`) | `/gallery/infolists` | DONE |
| Phase 3 — Notifications | `NOTIF-001` (`NotificationProvider` / overview), `NOTIF-002` (`Notification` toast), `NOTIF-003` (`DatabaseNotificationItem`), `NOTIF-004` (`BroadcastNotification` contract), `NOTIF-005` (`NotificationMailbox`), `NOTIF-006` (`ToastViewport` stack), `NOTIF-007` (`DatabaseNotificationsModal` + `DatabaseNotificationsBell`) | **7/7** specs (`NOTIF-001`–`NOTIF-007`) | `/gallery/notifications` | DONE |
| Phase 3 — Actions | `ACTION-000` overview/types, `ACTION-001` Action renderer + modal host, `ACTION-002` ActionGroup, `ACTION-003` BulkAction, `ACTION-004` BulkActionGroup, deprecated variant factories `ACTION-005/006/007`, presets Create/Edit/View/Delete/DeleteBulk/ForceDelete/ForceDeleteBulk/Restore/RestoreBulk/Replicate/Attach/Detach/DetachBulk/Associate/Dissociate/DissociateBulk/Import/Export/ExportBulk (`ACTION-008`–`ACTION-026`), `ACTION-027` SelectAction | **28/28** specs (`ACTION-000`–`ACTION-027`) | `/gallery/actions` | DONE |

| Phase 3 — Tables | `TABLE-001` DataTable engine (search 500ms debounce, sort, pagination default/simple/cursor, selection + bulk toolbar, grouping `TABLE-002`, summarizers `TABLE-003`, column manager `TABLE-004`, reorder drag, content grid, stacked, striped, empty/loading, polling), all 18 column kinds `TABLE-COLUMN-001`–`018` (text/badge/boolean/checkbox/color/icon/image/select/tags/text-input/toggle/view/column-group/layout-grid/panel/split/stack/view), all 7 filters `TABLE-FILTER-001`–`007` (custom/select/multi-select/ternary/trashed/query-builder/indicators); `TableSelect`/`ModalTableSelect` wired to real engine in gallery | **29/29** specs (4 tables + 18 columns + 7 filters) | `/gallery/tables` | DONE |

| Phase 3 — Widgets | `WIDGET-001` grid/registry, `WIDGET-002` base (lazy/polling/canView), `WIDGET-003` StatsOverview+Stat+sparkline, `WIDGET-004` ChartWidget base, `WIDGET-005`–`012` Line/Bar/Pie/Doughnut/PolarArea/Radar/Scatter/Bubble (client-side SVG, Chart.js version UNVERIFIED), `WIDGET-013` TableWidget, `WIDGET-014` Account, `WIDGET-015` FilamentInfo | **15/15** specs | `/gallery/widgets` | DONE |
| Phase 3 — Navigation | `NAV-001` assembly/Sidebar (320px/72px), `NAV-002` item, `NAV-003` group, `NAV-004` Topbar (64px; Demo topbar-off), `NAV-005` UserMenu, `NAV-006` GlobalSearch Cmd+K/Ctrl+K, `NAV-007` TenantMenu, `NAV-008` Breadcrumbs usage, `NAV-009` SubNavigation | **9/9** specs | `/gallery/navigation` | DONE |
| Phase 3 — Panels | `PANEL-001` Panel config/shell, `002` Dashboard, `003` ListRecords, `004` CreateRecord, `005` EditRecord, `006` ViewRecord, `007` ManageRecords, `008` ManageRelatedRecords, `009` CustomPage, `010` Cluster, `011` Auth pages (8 surfaces incl. MFA), `012` RelationManager(s), `013` Import/Export UI — composable templates, slots for widgets/nav, no Demo screens | **13/13** specs | `/gallery/panels` | DONE |
| Gallery docs top-nav | Docs-style header on all gallery pages: project mark, links to all 11 gallery pages, active-route state, overflow menu on small screens | Cross-cutting | All galleries | DONE |

**Phase 3 — Component Library: COMPLETE.** Full inventory tally: Schemas 24/24 + Forms 33/33 + Infolists 9/9 + Notifications 7/7 + Actions 28/28 + Tables/Columns/Filters 29/29 + Widgets 15/15 + Navigation 9/9 + Panels 13/13 = **167/167 specs**, on Phase 1 tokens 158/158 and Phase 2 primitives 28/28.
| Phase 4 — Layout System | `src/layout/` app shell per 02-layout-system (11 files) + Demo panels: admin shell NO topbar (Demo Blue/Albert Sans, sidebar 320/72 persisted, Cmd+K search, DB notifications bell, user menu in sidebar footer), app tenancy shell (topbar 64px, tenant menu, Settings), mobile off-canvas drawer + overlay + focus trap, page header/breadcrumbs/content containers (Width scale, default 7xl), SimpleLayout, LayoutGrid, render-hook slots, light/dark/system + RTL | 11/11 layout files | `/admin/*`, `/app/*` | DONE |
| Phase 5 — State Management | `src/state/` centralized store: `persistence.ts` sole localStorage toucher (versioned envelope `filament-react-spec:v1:*`, migrations registry, corrupt→quarantine+backup restore→reseed with notice, newer-version never wiped, reset/factory), typed CRUD over 23 Demo models + soft-delete (4 models) + delete rules (cascade/detach/null/block), relationship registry (belongsTo/hasMany/manyToMany/morph/hasManyThrough), query/search/sort/paginate, React hooks via useSyncExternalStore, deterministic seed (users 1, teams 2, brands 12, productCategories 12, products 36, customers 60, orders 80, orderItems 184, orderAddresses 80, payments 64, addresses 108, authors 8, postCategories 8, posts 24, comments 263, departments 6, employees 40, leaveRequests 60, projects 12, tasks 60, timesheets 240, expenses 48, expenseLines 118, databaseNotifications 12; 12 enums), smoke `scripts/state-smoke.ts` 69 PASS | 23/23 models, 12/12 enums | — (Phase 6 mounts StoreProvider) | DONE |

**Routing decision (Phase 4):** `/` → `/gallery`; `/gallery*` = component docs with top nav (separate from app shell); `/admin/*` = Demo admin panel shell (original is root-mounted — prefixed because `/` belongs to gallery); `/app/*` = tenancy panel shell (`/app/{tenant}/settings`, `/app/new`). Phase 6 Demo resources mount inside these shells; SPA pushState/popstate, Vercel rewrites cover deep links.

| Phase 6 — Demo Recreation | `src/demo/` descriptor-driven engine (types/fields/engine) composing Phase 3 components + Phase 5 store; 3 dashboards (Welcome Account+FilamentInfo+FeaturesOverview, Shop filters + 8 widgets, HR 5 widgets = 20 custom + 2 built-in), 15 resources (44 pages: list/create/edit/view/manage/manage-related, Orders+Expenses wizard create), 12 relation managers, auth (login prefilled demo account, register, password reset, email verification, profile), app tenancy (RegisterTeam, empty Settings), global search over 5 searchable resources, live nav badges, database notifications wired to store, import/export CSV, seed/reset in user menu; CRUD persists via LocalStorage envelope | 15/15 resources, 3/3 dashboards, 12/12 relation managers, 28/28 screens (checklist below) | `/admin/*`, `/app/*` | DONE |
| Fidelity batch — Forms (user-reported) | ColorPicker, DateTimePicker, FileUpload, Slider, MarkdownEditor, RichEditor rebuilt against pinned Filament source `5a081a5` blade/CSS/Alpine/PHP (read as text). Upstream libs installed pinned: filepond 4.32.7 + validate-size 2.2.8/validate-type 1.2.8/image-preview 4.6.11/image-exif-orientation 1.0.11, nouislider 15.8.1, easymde 2.18.0, @tiptap/* 3.31.4. ColorPicker = vanilla-colorful anatomy (200px SV area + hue/alpha, no swatches/format switcher in production); DateTimePicker = month select + year input, Monday-first grid, wrapping hour/minute/second inputs; FileUpload = real FilePond cards/grid/preview/reorder; Slider = real noUiSlider (vertical tooltip left of handle, grab cursors per source); Markdown = EasyMDE, documented toolbar, no write/preview tabs in production; Rich = TipTap, full documented toolbar registry + floating table/grid toolbars | 6/6 fields | `/gallery/forms` | DONE |
| Fidelity batch — Shell/Modal/Grid/Focus (user-reported) | Topbar (64px, verified anatomy, tenant menu in sidebar header for sidebar navigation, theme switcher in user menu), TenantMenu/UserMenu dropdowns, Modal + action modals + slide-over (widths/padding/header/footer/animation/focus/scroll per support modal source), schema Grid/layout grid (integer columns = lg only, breakpoint spans/gaps per HasColumns), input focus double-outline fixed globally (single wrapper focus-within ring, no inner outline, error/disabled states) | NAV-004/007, modal, grid, focus | `/gallery/navigation`, `/gallery/schemas`, `/gallery/forms` | DONE |

**Phase 6 — 28-screen checklist (DEMO-SCREEN-001..028):** 001 Login `/admin/login` ✓ · 002 Welcome `/admin` ✓ · 003 Shop Dashboard `/admin/shop` ✓ · 004 HR Dashboard `/admin/hr` ✓ · 005 Products list ✓ · 006 Product create/edit ✓ · 007 Orders list ✓ · 008 Order wizard create ✓ · 009 Order edit ✓ · 010 Customers ✓ · 011 Brands ✓ · 012 Shop Categories ✓ · 013 Posts list ✓ · 014 Post create/edit/view/comments ✓ · 015 Blog Categories manage ✓ · 016 Authors manage ✓ · 017 Employees list ✓ · 018 Employee create/edit ✓ · 019 Departments manage ✓ · 020 Leave Requests ✓ · 021 Expenses wizard/view ✓ · 022 Projects ✓ · 023 Tasks ✓ · 024 Timesheets ✓ · 025 Global Search Cmd+K ✓ · 026 Notifications bell ✓ · 027 App auth ✓ · 028 Register Team + Settings ✓. Resource routes under `/admin/{slug}` with documented slug quirks (hr/* prefixed, projects/tasks/timesheets bare); app panel `/app/*`.

**Phase 6 deviations / TODO-VERIFY:** FeaturesOverview rows cover documented patterns (~30 rows) — exact ~55-row widget-class list not transcribed in spec, TODO-VERIFY row parity. Header stats recompute from search/filters/tabs (column-search not included). Import is queued-job simulation + DB notification (no backend); export downloads real CSV. Login accepts seeded demo account only (prefilled per DEMO-PAGE-001); register creates mock user. Admin panel mounted at `/admin` (Phase 4 routing decision; original root-mounted). Exact per-widget dashboard queries, importer column-mapping UI, and several resource-spec UNVERIFIED items remain TODO-VERIFY in code comments. FileUpload crop/edit/resize/transform plugins not installed (no imageEditor prop yet). ColorPicker vanilla-colorful replicated in React (package not installed).

---

## Phase 7 — QA / Visual Audit (gate report)

- **Tests:** Vitest + React Testing Library added (`bun run test`):
  **37 tests, 6 files, all passing** — store CRUD/persistence recovery (9),
  Button/Action modal lifecycle/GlobalSearch keyboard (8), DataTable
  search/sort/filter/selection/empty (6), forms validation/ColorPicker/
  Slider vertical/DateTimePicker hour (6), Demo smoke login/list/dashboard/
  create-validation (4), simulated latency (4). State smoke still ALL PASS.
- **Code-splitting:** route-level lazy gallery pages + lazy Demo root +
  lazy heavy editors (TipTap/EasyMDE/FilePond/noUiSlider via
  `components/forms/lazyEditors.tsx`, upstream CSS lazy with fields).
  Initial JS **3,011 kB (gzip 758) -> 229 kB (gzip 72)**; initial CSS
  528 -> 495 kB (gzip 58 -> 52). Editor chunks: RichEditor 499 kB,
  MarkdownEditor 350 kB, FileUpload 157 kB, Slider 31 kB (on demand).
- **Simulated latency (user request):** `src/demo/lib/latency.ts`, central
  `SIMULATED_LATENCY_MS` default **100 ms** (env
  `VITE_SIMULATED_LATENCY_MS`, runtime `setSimulatedLatencyMs`). Demo
  resource tables (skeleton), relation managers, and dashboards (widget
  LoadingSection placeholders) show loading briefly, then data arrives.
  Mutations instant/persisting; gallery unaffected; tests set 0.
- **Defects fixed:** auth guard (logged-out deep link -> login + returnTo,
  admin + app), missing-record redirect to list with notification,
  unknown `/app/*` in-shell 404, factory-reset UI in user menu,
  per-route `document.title`, unused template deps removed
  (@google/genai, express, dotenv, tsx, lucide-react, @types/express).
- **Audits:** cursor grep — no global pointer rule; 33 scoped
  `cursor:pointer` rules + tailwind classes, default 9, move, text,
  not-allowed, wait, grab per contract. Hex outside tokens only as
  RichEditor text-color content palette + seed/gallery data values.
  Reduced-motion global rule verified (tokens.css). Route smoke:
  24 gallery/admin/app routes HTTP 200 on preview build.
- **Checklists (07-quality-assurance, 250 items):** static evidence
  mapping 144 evidenced-pass / 106 fail-or-unknown before Phase 7 fixes;
  remaining unknowns are browser/screen-reader/axe/screenshot items —
  see `docs/visual-audit/00-visual-audit-overview.md` (89 parity rows:
  70 PASS source-measured, 15 OPEN, 4 FAIL: brand logo, Chart.js x2,
  responsive screenshot set). **Gate NOT claimed 100%** until
  browser-measured rows land.
- README rewritten (routes/scripts/latency/docs).

## Next Categories & Phases (In Order)

1. **Pixel-perfect browser re-capture** — browser findings batch fixed
   (see docs/visual-audit overview fix-loop outcome); rows flip to
   PASS (browser) only after parent re-shoots official vs ours.

---

## Open `TODO-VERIFY` Register

| Category | Spec ID / Component | Open Item |
|---|---|---|
| Tokens / Colors | `ColorManager` / `colors.ts` | Exact Filament v5 `ColorComponent` shade numbers for each semantic color (solid button/text/badge/toggle) |
| Primitives / Icons | `Icon` (`PRIM-012-001`) | Full `PanelsIconAlias` / default glyph registry mapping |
| Primitives / Inputs | `InputCheckbox`, `InputRadio`, `Toggle` | Exact ARIA/focus details marked `INFERRED`/`UNVERIFIED` in primitive specs |
| Forms | `Toggle` (`FORM-007-001`) | `role="switch"` ARIA semantics on underlying primitive |
| Forms | `FileUpload` (`FORM-013-001`) | FilePond internals not documented; implemented client-side local preview/list/remove only |
| Forms | `TableSelect` / `ModalTableSelect` (`FORM-027/028`) | Wired to real DataTable via renderTable in gallery; modal width/selection UX still TODO-VERIFY per form specs |
| Forms | `RichEditor` (`FORM-014-001`) | TipTap version, `getDefaultToolbarButtons` body, and HTML sanitization rules (§13); client-side `contentEditable` + DOMParser allowlist used |
| Forms | `MarkdownEditor` (`FORM-015-001`) | JS editor library (`EasyMDE/CodeMirror` `INFERRED`) and full default toolbar button list (§1, §2, §13); client-side surface + safe React preview used |
| Forms | `CodeEditor` (`FORM-016-001`) | CodeMirror 6 theme, `tabSize` default, line-number defaults, and `@codemirror/*` packages/versions (§13); client-side guttered surface used |
| Forms | `Repeater` (`FORM-017-001`) | Exact table-mode cell CSS and `inset`/`compact` exact values (§5, §13) |
| Forms | `Builder` (`FORM-019-001`) | Exact block-picker blade CSS and preview interactivity rules (§8, §13) |
| Forms | `ViewField` (`FORM-030-001`) | Exact `view()` signature location (§13) |
| Forms | `JsField` (`FORM-031-001`) | Exact `js-field.js` props object shape (§13) |
| Forms | `LivewireField` (`FORM-032-001`) | Livewire state synchronization / entangle contract (§8, §13) |
| Infolists | `InfolistOverview` (`INFO-001`) | Schema grid default `gap-6` (24px) marked `INFERRED` in `infolist-overview.md` §5 |
| Infolists | `IconEntry` (`INFO-003`) | Exact `IconSize` px values in support icon CSS & default boolean icon constants (`o-check-circle`/`o-x-circle`) |
| Infolists | `ImageEntry` (`INFO-004`) | Default `imageWidth`/`imageHeight` when unset (currently `2.5rem`) |
| Infolists | `CodeEntry` (`INFO-006`) | Exact monospace font size from Phiki highlighter output (§5); Shiki/Phiki exact theme parity (§10 — safe lightweight React highlighter used) |
| Infolists | `KeyValueEntry` (`INFO-007`) | Exact nested value cast in `toEmbeddedHtml` (§8 — objects/arrays JSON-stringified) |
| Notifications | `NotificationOverview` / `LivewireNotifications` (`NOTIF-001` / `NOTIF-006`) | Default panel alignment/verticalAlignment in `HasNotifications` (`'end'`/`'start'` `INFERRED`); exact Alpine enter/leave/hover-pause JS |
| Notifications | `BroadcastNotification` (`NOTIF-004`) | Exact panel broadcasting method name in `HasBroadcasting` (§8); no Echo/Reverb server invented — disabled feature flag by default |
| Notifications | `DatabaseNotificationsModal` (`NOTIF-007`) | Exact unread badge hide-at-0 rule (§7) and mark-as-read-on-action-click behavior (§6) |
| Actions | `Action` (`ACTION-001`) | Support button/modal pixel metrics UNVERIFIED within action specs (own primitive specs); exact Alpine modal JS (focus/autofocus order) |
| Actions | `LinkAction` (`ACTION-007`) | No class exists at pinned SHA (verified); link variant only — icon position defaults per link spec |
| Actions | `ImportAction` (`ACTION-024`) | Exact importer column-mapping UI + queued job/notification payloads; client-side upload/mapping contract only, no backend invented |
| Actions | `ExportAction`/`ExportBulkAction` (`ACTION-025/026`) | Queued exporter + signed-download notification contract is caller's handler |
| Actions | `BulkActionGroup` (`ACTION-004`) | Exact bulk visibility gating lives in table rendering (INFERRED in spec) |
| Tables | `DataTable` (`TABLE-001`) | Exact UI copy (selection/indicator/reorder/empty strings), trigger icons, search-field width, striped shade, content-grid/stacked metrics; cursor pagination emulated client-side; reorder HTML5 mouse-only (no touch/keyboard); column reordering in manager + record-url new-tab have no props yet |
| Tables | Columns (`TABLE-COLUMN-*`) | Exact CanFormatState formats (date/money locale, since phrasing), default placeholder glyph, badge default color, boolean default glyphs, icon size/toggle colors/image alt (no ColumnDef fields), image default size/shape, layout gaps/breakpoints, per-child inline updates inside layouts |
| Tables | Filters (`TABLE-FILTER-*`) | QueryBuilder exact spacing (spec UNVERIFIED), operators beyond verified list + labels, relationship constraints/aggregates, exact lang wording, SQL-vs-client semantics (case-insensitive text, isNot includes nulls), maxRules/maxNestingDepth defaults |
| Widgets | `WIDGET-004`–`012` Charts | Chart.js version/defaults UNVERIFIED (ticks, tension, cutout, legend, palette order, bubble r units); client-side SVG with same data shape; dashboard/stats grid column defaults; Account/FilamentInfo blade layout + copy |
| Navigation | `NAV-001`–`009` | Item/group/topbar exact CSS metrics, collapse persistence key, search panel metrics/limit/debounce/copy, avatar URL generation, breadcrumb trail construction, mobile breakpoint; GlobalSearch modal shell vs anchored dropdown |
| Panels | `PANEL-001`–`013` | Page-header exact CSS (UNVERIFIED §5 all specs), SimpleLayout metrics, 403 composition, unsaved-changes copy, render-hook names, auth copy/cooldown, MFA step order, create redirect default, importer mapping UI |
| QA | All implemented batches | Phase 7: 37 vitest tests + route smoke + audits; browser pixel measurement still pending (docs/visual-audit) |
| Layout | Phase 4 shell | Exact `PanelsRenderHook` names (slot keys descriptive), sidebar-collapse/direction persistence keys, tenant-menu placement, brand logo SVGs (text mark used), seeded user/team names + nav badge counts (Phase 6), app auth routes render placeholder in shell until Phase 6 (SimpleLayout ready), sidebar group-collapse key differs from spec |
| State | Phase 5 store | Money minor-vs-major units, product dimension/shipping vocabularies, tag shape, builder block types, notification `data` shape, PaymentProvider full list, media shape, order-total/project-progress formulas; pre-existing persistence outside state (theme key, Section collapse, nav group collapse) + store `preferences.theme` duplication to reconcile in Phase 6; cross-tab/pagehide flush exposed as API, shell wiring Phase 6 |
