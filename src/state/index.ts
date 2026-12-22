/**
 * Phase 5 state layer — public API.
 *
 * Specs: STATE_MANAGEMENT.md, LOCALSTORAGE_CONTRACT.md,
 * MOCK_DATA_STRATEGY.md, DEMO_DATA_MODELS.md, DEMO_RELATIONSHIPS.md.
 * Only persistence.ts touches localStorage; the store core is DOM-free
 * and receives its storage adapter by injection. Seed data is also
 * injected (`buildSeed`): this layer ships no demo data and defaults
 * to an empty envelope (buildEmptyState in persistence.ts).
 *
 * The React bindings (StoreProvider, useStore, …) are deliberately
 * NOT re-exported here: they call createContext, which does not
 * exist in React Server Components, so bundling them into this
 * entry would make `filament-ui-react/state` unimportable from
 * server code. Import them from `filament-ui-react/state/react`
 * (in-repo: `../state/react`), which ships with a 'use client'
 * banner.
 */

export * from './types';
export * from './enums';
export * from './migrations';
export * from './persistence';
export * from './relationships';
export * from './query';
export * from './selectors';
export * from './store';
export * from './apiSync';
