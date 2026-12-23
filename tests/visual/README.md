# Visual harness

Run: `node scripts/visual/run.mjs` (probes capabilities, runs the suite,
writes `docs/visual-audit/report.md` + `results.json`).
Or plain: `npx vitest run tests/visual`.

- `fixtures.tsx` — deterministic representative fixture per category
  (10/10). Reuse these exact fixtures for future Playwright screenshots
  and for a PHP Filament reference app, at the same viewports
  (desktop 1440x900, mobile 390x844, in `harness.ts`).
- `harness.ts` — compiles `src/index.css` with Tailwind v4's compiler,
  injects it into jsdom, samples `getComputedStyle`; expected values
  traced to filamentphp/filament @ 5a081a5 and re-verified against the
  pinned checkout when present; hand-rolled a11y subset (NOT axe-core).
- BLOCKED without new deps/a browser/PHP: screenshots, pixel diff,
  layout geometry (jsdom rects are 0), axe-core, PHP reference rendering.
  The runner probes and reports this; it never fakes a pass.

## Pixel diff + axe-core (Playwright)

`node scripts/visual/pixel-diff.mjs` (or `bun run visual:pixel-diff`):
screenshots these fixtures (via `scripts/visual/fixtures-entry.tsx`),
local docs/demo pages, and the same pages on demo.filamentphp.com at
identical viewports; pixelmatch-diffs ours vs official; runs real
axe-core on fixtures/docs/demo. Writes
`docs/visual-audit/pixel-diff-report.md`, `pixel-diff-results.json`,
`screenshots/*.png`. Needs the devDependencies playwright/axe-core/
pixelmatch/pngjs and `bun x playwright install chromium` (or
`CHROMIUM_PATH`). Flags: `--fixtures-only`, `--docs-only`,
`--pairs-only`, `--only=<pair-id>`, `--skip-official`, `--report-only`;
partial runs merge into the previous results.
