# Contributing

Thanks for your interest in filament-ui-react. This repository is the
**package + documentation site only**; the live demo is a separate
repo ([filament-ui-react-demo](https://github.com/ursolom/filament-ui-react-demo))
that consumes this package the way an external user would.

## Development setup

The repo uses [Bun](https://bun.sh) (a `bun.lock` is committed), but
npm/pnpm/yarn work too — just don't commit a second lockfile.

```bash
git clone https://github.com/ursolom/filament-ui-react.git
cd filament-ui-react
bun install
bun run dev            # docs site on http://localhost:3000/docs
```

No environment variables are needed.

## Checks

Run these before opening a pull request; CI runs the same set:

```bash
bun run lint           # tsc --noEmit
bun run test           # vitest (components, adapters, hooks, CLI, docs)
bun run build:package  # dist: ESM + CJS + types + CSS
bun run build          # docs site build
```

## How the repo is laid out

- `src/components/<category>/` — the 185 components, one CSS sheet
  per category. Components never import the docs site or demo data;
  if a component needs data, it takes a prop or an adapter.
- `src/tokens/` — design tokens, theme helpers, icon strategy.
- `src/layout/`, `src/state/` — app shell and the optional generic
  store (bring your own seed builder).
- `src/adapters.ts`, `src/hooks.ts` — the any-backend contracts.
- `src/docs/`, `app/` — the documentation site (a consumer of the
  library, never imported by it).
- `bin/cli.mjs`, `scripts/` — the shadcn-style CLI and the generators
  (entries, registry, AI docs, icon registry). Generated files say
  so in their header; regenerate instead of hand-editing:

```bash
bun run generate:entries    # after adding/renaming a component
bun run generate:icons      # after changing hard-coded glyphs
bun run generate:registry   # CLI payload
bun run generate:ai-docs    # llms.txt + public/ai/*.md
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the layer rules.

## Pull requests

- One feature or fix per PR, with a test that would have failed
  before it.
- Match the surrounding code style: controlled components, RTL-safe
  logical properties, Filament class names (`fi-*`) and tokens —
  no hard-coded colors or one-off spacing.
- Data-driven behaviour goes through an adapter prop (endpoint object
  or handler function), never a hard-coded fetch inside a component.
- Update the docs in the same PR when behaviour changes: the
  component page metadata, and the guides under `src/docs/` where
  relevant. Add a `CHANGELOG.md` entry under *Unreleased*.

## Reporting bugs

Open a GitHub issue with a minimal reproduction (component, props,
expected vs actual, browser/React/Tailwind versions). For security
issues, please email the maintainer instead of filing publicly.

## License

By contributing, you agree that your contributions are licensed
under the [MIT License](LICENSE).
