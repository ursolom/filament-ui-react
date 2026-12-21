/**
 * Phase 5 state layer — public API.
 *
 * Specs: STATE_MANAGEMENT.md, LOCALSTORAGE_CONTRACT.md,
 * MOCK_DATA_STRATEGY.md, DEMO_DATA_MODELS.md, DEMO_RELATIONSHIPS.md.
 * Only persistence.ts touches localStorage; the store core is DOM-free
 * and receives its storage adapter by injection. Seed data is also
 * injected (`buildSeed`): this layer ships no demo data and defaults
 * to an empty envelope (buildEmptyState in persistence.ts).
 */

export * from './types';
export * from './enums';
export * from './migrations';
export * from './persistence';
export * from './relationships';
export * from './query';
export * from './selectors';
export * from './store';
export * from './react';
