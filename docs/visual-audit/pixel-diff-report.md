# Pixel-diff + axe-core report — 2026-12-23

Local only; nothing pushed/deployed. Runner: `scripts/visual/pixel-diff.mjs`
(Playwright 1.66.1, Chromium 161.0.8219.4,
axe-core 4.14.1, pixelmatch 8.0.0
threshold 0.1, includeAA false, pngjs 7.0.0).
Raw data: `pixel-diff-results.json`. Screenshots: `screenshots/`
(34 PNGs, 2.10 MB total).

Method: identical viewport (desktop 1440x900, mobile 390x844), light theme
(`colorScheme: light`), deviceScaleFactor 1, reduced motion, animations/
transitions disabled, network-idle + fonts-ready + 700 ms settle, viewport
(not full-page) screenshots. Ours = local demo
(`../filament-ui-react-demo`, in-memory seed, vendored package tarball);
official = https://demo.filamentphp.com signed in with the login form's own prefilled public
demo account. Fixtures = `tests/visual/fixtures.tsx` served by Vite
(`scripts/visual/fixtures-entry.tsx`), element screenshots.
Official capture went through this VM's egress proxy (loopback CONNECT forwarder adding the environment's proxy auth; `ignoreHTTPSErrors` because the proxy's TLS CA is not in the headless-shell trust store).


## Pixel diff vs official demo

| Page | Viewport | Differing px | Total px | Differing | Screenshots (ours / official / diff) |
|---|---|---:|---:|---:|---|
| login | desktop 1440x900 | 29,112 | 1,296,000 | **2.25%** | ours-login-desktop.png / official-login-desktop.png / diff-login-desktop.png |
| login | mobile 390x844 | 25,058 | 329,160 | **7.61%** | ours-login-mobile.png / official-login-mobile.png / diff-login-mobile.png |
| dashboard | desktop 1440x900 | 86,428 | 1,296,000 | **6.67%** | ours-dashboard-desktop.png / official-dashboard-desktop.png / diff-dashboard-desktop.png |
| dashboard | mobile 390x844 | 34,375 | 329,160 | **10.44%** | ours-dashboard-mobile.png / official-dashboard-mobile.png / diff-dashboard-mobile.png |
| products | desktop 1440x900 | 46,061 | 1,296,000 | **3.55%** | ours-products-desktop.png / official-products-desktop.png / diff-products-desktop.png |
| orders | desktop 1440x900 | 43,714 | 1,296,000 | **3.37%** | ours-orders-desktop.png / official-orders-desktop.png / diff-orders-desktop.png |
| customers | desktop 1440x900 | 55,956 | 1,296,000 | **4.32%** | ours-customers-desktop.png / official-customers-desktop.png / diff-customers-desktop.png |
| product-create | desktop 1440x900 | 29,365 | 1,296,000 | **2.27%** | ours-product-create-desktop.png / official-product-create-desktop.png / diff-product-create-desktop.png |

**Read these numbers honestly:** the two demos do not render identical
content — seed records, counts, dates, chart data, images/avatars and
notification state differ — so the differing-pixel share is an upper bound
on visual divergence, not a parity score. It is useful for spotting gross
layout/theme breaks and for tracking change over time under the same
conditions; it does not prove or disprove pixel parity of shared
components. Content-identical comparison would need the same seed data on
both sides (official seed is not under our control).

## Fixture screenshots (ours only)

| Fixture | File | Size |
|---|---|---:|
| primitives-button-badge-callout | fixture-primitives-button-badge-callout-desktop.png | 19.2 KB |
| actions-action | fixture-actions-action-desktop.png | 4.9 KB |
| forms-text-checkbox-select | fixture-forms-text-checkbox-select-desktop.png | 15.8 KB |
| infolists-text-entry | fixture-infolists-text-entry-desktop.png | 12.3 KB |
| navigation-sidebar-breadcrumbs | fixture-navigation-sidebar-breadcrumbs-desktop.png | 17.9 KB |
| notifications-notification | fixture-notifications-notification-desktop.png | 13.3 KB |
| panels-dashboard-page | fixture-panels-dashboard-page-desktop.png | 18.0 KB |
| schemas-section-tabs | fixture-schemas-section-tabs-desktop.png | 17.6 KB |
| tables-data-table | fixture-tables-data-table-desktop.png | 23.9 KB |
| widgets-stats-overview | fixture-widgets-stats-overview-desktop.png | 20.6 KB |

## Axe-core (wcag2a/aa + wcag21a/aa tags)

| Target | Violation rules | Violation nodes | Incomplete rules | Passes | Rules (impact, nodes) |
|---|---:|---:|---:|---:|---|
| fixture:primitives-button-badge-callout | 1 | 2 | 0 | 15 | color-contrast (serious, 2) |
| fixture:actions-action | 1 | 1 | 0 | 18 | color-contrast (serious, 1) |
| fixture:forms-text-checkbox-select | 0 | 0 | 1 | 21 | — |
| fixture:infolists-text-entry | 1 | 2 | 0 | 15 | color-contrast (serious, 2) |
| fixture:navigation-sidebar-breadcrumbs | 0 | 0 | 0 | 20 | — |
| fixture:notifications-notification | 1 | 1 | 0 | 18 | color-contrast (serious, 1) |
| fixture:panels-dashboard-page | 0 | 0 | 0 | 7 | — |
| fixture:schemas-section-tabs | 0 | 0 | 0 | 22 | — |
| fixture:tables-data-table | 0 | 0 | 1 | 26 | — |
| fixture:widgets-stats-overview | 1 | 1 | 0 | 8 | color-contrast (serious, 1) |
| demo:login | 2 | 2 | 1 | 22 | aria-prohibited-attr (serious, 1), color-contrast (serious, 1) |
| demo:dashboard | 2 | 6 | 1 | 27 | aria-prohibited-attr (serious, 3), label-content-name-mismatch (serious, 3) |
| demo:products | 2 | 6 | 1 | 33 | aria-prohibited-attr (serious, 3), label-content-name-mismatch (serious, 3) |
| docs:/docs | 2 | 2 | 1 | 25 | color-contrast (serious, 1), label-content-name-mismatch (serious, 1) |
| docs:/docs/components | 2 | 2 | 1 | 26 | color-contrast (serious, 1), label-content-name-mismatch (serious, 1) |
| docs:/docs/components/button | 2 | 11 | 1 | 27 | color-contrast (serious, 10), label-content-name-mismatch (serious, 1) |

Incomplete = axe could not decide (commonly color-contrast over
gradients/images); it is not a pass. Violation detail (first 5 nodes/rule):

### fixture:primitives-button-badge-callout — `color-contrast` (serious): Elements must meet minimum color contrast ratio thresholds (2 node(s))
- `button:nth-child(1) > span:nth-child(2)` — <span>Save changes</span>
- `.fi-badge.fi-color > .fi-badge-label-ctn > .fi-badge-label` — <span class="fi-badge-label">Shipped</span>

### fixture:actions-action — `color-contrast` (serious): Elements must meet minimum color contrast ratio thresholds (1 node(s))
- `button > span:nth-child(3)` — <span>Publish</span>

### fixture:infolists-text-entry — `color-contrast` (serious): Elements must meet minimum color contrast ratio thresholds (2 node(s))
- `.fi-badge-label` — <span class="fi-badge-label">Processing</span>
- `.fi-in-placeholder` — <div class="fi-in-placeholder">No notes recorded</div>

### fixture:notifications-notification — `color-contrast` (serious): Elements must meet minimum color contrast ratio thresholds (1 node(s))
- `.fi-no-notification-body` — <div class="fi-no-notification-body">Carrier scanned the package at the Amsterdam hub.</div>

### fixture:widgets-stats-overview — `color-contrast` (serious): Elements must meet minimum color contrast ratio thresholds (1 node(s))
- `.fi-wi-stats-overview-stat-description > span` — <span>+12.5% vs last month</span>

### demo:login — `aria-prohibited-attr` (serious): Elements must only use permitted ARIA attributes (1 node(s))
- `.fi-no` — <div class="fi-no fi-no-align-right fi-no-valign-start" aria-label="Notifications"></div>

### demo:login — `color-contrast` (serious): Elements must meet minimum color contrast ratio thresholds (1 node(s))
- `.fi-btn > span:nth-child(2)` — <span>Sign in</span>

### demo:dashboard — `aria-prohibited-attr` (serious): Elements must only use permitted ARIA attributes (3 node(s))
- `.fi-no.fi-no-align-right.fi-no-valign-start:nth-child(8)` — <div class="fi-no fi-no-align-right fi-no-valign-start" aria-label="Notifications"></div>
- `.fi-no.fi-no-align-right.fi-no-valign-start:nth-child(9)` — <div class="fi-no fi-no-align-right fi-no-valign-start" aria-label="Notifications"></div>
- `.fi-no.fi-no-align-right.fi-no-valign-start:nth-child(10)` — <div class="fi-no fi-no-align-right fi-no-valign-start" aria-label="Notifications"></div>

### demo:dashboard — `label-content-name-mismatch` (serious): Elements must have their visible text as part of their accessible name (3 node(s))
- `.fi-layout-brand` — <button type="button" class="fi-layout-brand" aria-label="Filament Demo home">
- `.fi-layout-db-notifications-btn` — <button type="button" class="fi-layout-db-notifications-btn" aria-label="Open notifications">
- `.fi-user-menu-trigger` — <button type="button" class="fi-user-menu-trigger fi-variant-sidebar" aria-label="Demo User" aria-haspopup="menu" aria-expanded="false">

### demo:products — `aria-prohibited-attr` (serious): Elements must only use permitted ARIA attributes (3 node(s))
- `.fi-no.fi-no-align-right.fi-no-valign-start:nth-child(8)` — <div class="fi-no fi-no-align-right fi-no-valign-start" aria-label="Notifications"></div>
- `.fi-no.fi-no-align-right.fi-no-valign-start:nth-child(9)` — <div class="fi-no fi-no-align-right fi-no-valign-start" aria-label="Notifications"></div>
- `.fi-no.fi-no-align-right.fi-no-valign-start:nth-child(10)` — <div class="fi-no fi-no-align-right fi-no-valign-start" aria-label="Notifications"></div>

### demo:products — `label-content-name-mismatch` (serious): Elements must have their visible text as part of their accessible name (3 node(s))
- `.fi-layout-brand` — <button type="button" class="fi-layout-brand" aria-label="Filament Demo home">
- `.fi-layout-db-notifications-btn` — <button type="button" class="fi-layout-db-notifications-btn" aria-label="Open notifications">
- `.fi-user-menu-trigger` — <button type="button" class="fi-user-menu-trigger fi-variant-sidebar" aria-label="Demo User" aria-haspopup="menu" aria-expanded="false">

### docs:/docs — `color-contrast` (serious): Elements must meet minimum color contrast ratio thresholds (1 node(s))
- `a[href$="#introduction"]` — <a href="#introduction" aria-current="true">Introduction</a>

### docs:/docs — `label-content-name-mismatch` (serious): Elements must have their visible text as part of their accessible name (1 node(s))
- `.docs-search-button` — <button type="button" class="docs-search-button" aria-label="Search documentation">

### docs:/docs/components — `color-contrast` (serious): Elements must meet minimum color contrast ratio thresholds (1 node(s))
- `a[href$="#primitives"]` — <a href="#primitives" aria-current="true">Primitives</a>

### docs:/docs/components — `label-content-name-mismatch` (serious): Elements must have their visible text as part of their accessible name (1 node(s))
- `.docs-search-button` — <button type="button" class="docs-search-button" aria-label="Search documentation">

### docs:/docs/components/button — `color-contrast` (serious): Elements must meet minimum color contrast ratio thresholds (10 node(s))
- `.docs-preview-inner > div > .fi-color.fi-btn[type="button"] > span:nth-child(3)` — <span>Create record</span>
- `.docs-preview-inner > div > div:nth-child(1) > .fi-color.fi-btn[type="button"]:nth-child(1) > span:nth-child(2)` — <span>Primary</span>
- `.fi-color.fi-btn[type="button"]:nth-child(2) > span:nth-child(3)` — <span>Success</span>
- `div:nth-child(1) > .fi-color.fi-btn[type="button"]:nth-child(3) > span:nth-child(2)` — <span>Warning</span>
- `.fi-size-xs.fi-color.fi-btn > span:nth-child(2)` — <span>Extra small</span>

### docs:/docs/components/button — `label-content-name-mismatch` (serious): Elements must have their visible text as part of their accessible name (1 node(s))
- `.docs-search-button` — <button type="button" class="docs-search-button" aria-label="Search documentation">


## Findings & fixes applied (2026-12-23 run)

- Theme mismatch is the largest single diff driver on login/dashboard:
  official primary is blue, local demo primary is amber/orange, and the
  page background tint differs; official also shows its theme-switcher
  FAB. Layout geometry (card position/size, sidebar, table chrome)
  lines up closely in the screenshots. The Next.js dev badge in ours
  is hidden via CSS in settle() (dev overlay, not product UI).
- Fixed (shared/docs code, verified by re-running axe):
  NotificationProvider container got role="region" (was
  aria-prohibited-attr in fixtures + demo); docs sidebar/TOC/table
  headings moved from --role-placeholder (2.62:1 at 11px) to
  --role-muted (docs violation nodes 7->2, 11->2, 24->11);
  UserMenu avatar alt="" inside the labelled trigger
  (label-content-name-mismatch); docs-controls role="group".
  Demo axe numbers still show the old NotificationProvider/UserMenu
  because the demo consumes the vendored package tarball — they clear
  on the next tarball refresh, not from src alone.
- Not fixed, deliberately: remaining color-contrast violations are the
  upstream Filament palette itself (white on amber-600 #e17100 = 3.19:1,
  green-600 text/badges ~3.1-3.2:1, gray-400 placeholder 2.51:1).
  Recoloring would break parity with official; it is a product/design
  decision, not a bug fix. label-content-name-mismatch on the docs
  search button and layout brand/notifications buttons remains
  (search/layout files owned by other work in flight).
- Install note: `bun x playwright install chromium` and
  `--only-shell` both failed in this VM at ~90% ("Download failed:
  server closed connection", cdn.playwright.dev, 207.9/131.6 MiB);
  the same headless-shell zip fetched with curl succeeded and was
  unpacked into ~/.cache/ms-playwright/chromium_headless_shell-1260.
  The system Chromium at /opt/meta-chromium refuses to start under
  Playwright ("Hatch WebGL domain policy is required").

## Reproduce

```bash
bun add -d playwright axe-core pixelmatch pngjs   # already in devDependencies
bun x playwright install chromium                 # or CHROMIUM_PATH=/path/to/chrome
node scripts/visual/pixel-diff.mjs                # --skip-official reuses official PNGs
```
