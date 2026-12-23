# Visual tests

Run: `bun run test -- tests/visual` (also part of the full suite).

- `fixtures.tsx` — one deterministic representative fixture per
  component category (10/10), at desktop (1440×900) and mobile
  (390×844) viewports.
- `harness.ts` — compiles `src/index.css` with Tailwind v4's
  compiler, injects it into jsdom, and samples `getComputedStyle`.
  Expected token values are traced to the Filament source the
  library recreates; the a11y check is a small hand-rolled subset.

jsdom has no layout engine, so these tests assert compiled tokens,
computed styles and contrast — not geometry or screenshots.
