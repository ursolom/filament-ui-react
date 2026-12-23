# Visual audit — 2026-12-23

Local only. Fixtures: `tests/visual/fixtures.tsx` (10 categories).
Viewports (same for React fixtures and any future PHP reference):
desktop 1440x900, mobile 390x844.
Expected values traced to filamentphp/filament @
5a081a5ee54487f36924ccc6c7a3455184e2248d (see tests/visual/harness.ts).

## Capabilities

- **BLOCKED** — screenshot harness (Playwright/Puppeteer + browser): playwright dep: false, puppeteer dep: false, chromium/chrome on PATH: false
- **BLOCKED** — axe-core: no axe package in dependencies/devDependencies; hand-rolled subset used instead
- **BLOCKED** — PHP Filament reference app: php on PATH: false; pinned source checkout present: true
- OK — computed-style (Tailwind compiler + jsdom): tailwindcss compile() + jsdom getComputedStyle (cascade/var/calc resolve to px)
- **BLOCKED** — layout geometry (getBoundingClientRect): jsdom has no layout engine; rects are 0 by construction

Screenshots, pixel diffing, layout geometry and PHP-reference rendering
are BLOCKED above; nothing in this report claims them. Computed-style
and the a11y subset below are real measurements.

## Suite result

Vitest visual suite: **PASS**
(20 fixture/viewport renders recorded in results.json)

## A11y subset violations (hand-rolled, NOT axe-core)

None.

## Unblock path

1. Add Playwright + axe-core as devDependencies (needs user approval —
   new deps), screenshot FIXTURES at VIEWPORTS, diff against baselines.
2. Run a PHP Filament reference (needs PHP + the demo app) rendering
   the same fixtures at the same viewports for side-by-side diffing.
