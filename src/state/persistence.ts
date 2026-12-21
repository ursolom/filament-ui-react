/**
 * Persistence — LOCALSTORAGE_CONTRACT.md §§1–2, 5–7, 9–10.
 *
 * This is the ONLY file in `src/state/` that touches `localStorage`
 * (grep-verifiable). Everything else receives a `StorageAdapter` by
 * injection, so the store runs identically in the browser, in tests and
 * in the bun smoke script (memory adapter) with no DOM dependency.
 *
 * Keys (one namespaced family, §1):
 *   filament-react-spec:v1:db         full domain envelope
 *   filament-react-spec:v1:backup     previous known-good envelope
 *   filament-react-spec:v1:quarantine last corrupt payload, for inspection
 *
 * Note: pre-existing theme/section/sidebar persistence lives outside
 * `src/state/` (src/tokens/theme.ts, src/components/primitives/Section.tsx,
 * src/components/navigation/SidebarNavigationGroup.tsx, index.html) and is
 * intentionally not refactored here.
 */

import type { AppState, SeedProfile, StorageEnvelope } from './types';
import { COLLECTION_NAMES } from './types';
import { applyMigrations, CURRENT_SCHEMA_VERSION } from './migrations';

export const STORAGE_KEYS = {
  db: 'filament-react-spec:v1:db',
  backup: 'filament-react-spec:v1:backup',
  quarantine: 'filament-react-spec:v1:quarantine',
} as const;

/**
 * Seed injection: the generic state layer carries no demo data.
 * Hosts that want seeded content pass their own builder
 * (the demo passes `buildSeedState` from src/demo/lib/seed.ts);
 * without one, fresh/corrupt/unavailable loads start from
 * `buildEmptyState` — a valid envelope with empty collections.
 */
export type BuildSeed = (profile: SeedProfile, appVersion: string) => AppState;

/** Minimal empty envelope: every collection present but empty. */
export function buildEmptyState(
  profile: SeedProfile = 'minimal',
  appVersion = '0.0.0',
): AppState {
  const entities = Object.fromEntries(
    COLLECTION_NAMES.map((name) => [name, {}]),
  ) as AppState['entities'];
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    seededAt: new Date().toISOString(),
    seedProfile: profile,
    appVersion,
    session: { userId: null, panel: 'admin', tenantId: null },
    preferences: { theme: 'system', sidebarCollapsed: false, tables: {} },
    entities,
    databaseNotifications: {},
  };
}

/* ------------------------------------------------------------------ */
/* Adapter                                                             */
/* ------------------------------------------------------------------ */

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** In-memory adapter for tests / smoke / storage-unavailable fallback. */
export function createMemoryAdapter(initial: Record<string, string> = {}): StorageAdapter & {
  dump(): Record<string, string>;
} {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
    dump: () => Object.fromEntries(map),
  };
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Browser adapter. Pass a Storage-like object explicitly, or omit to use
 * the global `localStorage` when present. Returns null when storage is
 * unavailable (private mode / disabled / non-browser) so the caller can
 * run fully in-memory with a visible notice (§7.5).
 */
export function createLocalStorageAdapter(storage?: StorageLike): StorageAdapter | null {
  const candidate =
    storage ??
    (typeof globalThis !== 'undefined' && 'localStorage' in globalThis
      ? (globalThis as { localStorage?: StorageLike }).localStorage
      : undefined);
  if (!candidate) return null;
  try {
    const probe = 'filament-react-spec:v1:probe';
    candidate.setItem(probe, '1');
    candidate.removeItem(probe);
  } catch {
    return null;
  }
  return {
    getItem: (key) => candidate.getItem(key),
    setItem: (key, value) => candidate.setItem(key, value),
    removeItem: (key) => candidate.removeItem(key),
  };
}

/* ------------------------------------------------------------------ */
/* Validation (§6)                                                     */
/* ------------------------------------------------------------------ */

export interface ValidationReport {
  ok: boolean;
  /** Human-readable problems; entity-level problems are repaired, not fatal. */
  problems: string[];
  /** True when the payload cannot be used at all (recovery path). */
  fatal: boolean;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Cheap structural validation. Never throws. Fatal problems (not an object,
 * missing top-level keys, bad schemaVersion) funnel into recovery; entity
 * rows whose `id` does not match their key are dropped and logged (§6).
 * Enum coercion / FK repair happen in the store's integrity pass.
 */
export function validateEnvelope(raw: unknown): ValidationReport {
  const problems: string[] = [];
  if (!isPlainObject(raw)) {
    return { ok: false, fatal: true, problems: ['payload is not an object'] };
  }
  for (const key of ['schemaVersion', 'seededAt', 'seedProfile', 'session', 'preferences', 'entities', 'databaseNotifications']) {
    if (!(key in raw)) problems.push(`missing top-level key: ${key}`);
  }
  if (problems.length > 0) return { ok: false, fatal: true, problems };

  if (
    typeof raw.schemaVersion !== 'number' ||
    !Number.isInteger(raw.schemaVersion) ||
    raw.schemaVersion < 1
  ) {
    return { ok: false, fatal: true, problems: ['schemaVersion is not a positive integer'] };
  }
  if (!isPlainObject(raw.entities)) {
    return { ok: false, fatal: true, problems: ['entities is not an object'] };
  }

  for (const name of COLLECTION_NAMES) {
    const map = (raw.entities as Record<string, unknown>)[name];
    if (!isPlainObject(map)) {
      problems.push(`entities.${name} is not an object`);
      continue;
    }
    for (const [key, row] of Object.entries(map)) {
      if (!isPlainObject(row) || row.id !== key) {
        problems.push(`entities.${name}.${key}: id does not match key (dropped on load)`);
      }
    }
  }
  if (!isPlainObject(raw.databaseNotifications)) {
    problems.push('databaseNotifications is not an object');
  }
  return { ok: problems.length === 0, fatal: false, problems };
}

/** Drop rows whose id does not match their key; fill missing maps. */
function repairEnvelope(envelope: StorageEnvelope): StorageEnvelope {
  const entities = { ...envelope.entities } as Record<string, Record<string, unknown>>;
  for (const name of COLLECTION_NAMES) {
    const map = isPlainObject(entities[name]) ? entities[name] : {};
    const clean: Record<string, unknown> = {};
    for (const [key, row] of Object.entries(map)) {
      if (isPlainObject(row) && row.id === key) clean[key] = row;
    }
    entities[name] = clean;
  }
  const notifications = isPlainObject(envelope.databaseNotifications)
    ? Object.fromEntries(
        Object.entries(envelope.databaseNotifications).filter(
          ([key, row]) => isPlainObject(row) && (row as { id?: unknown }).id === key,
        ),
      )
    : {};
  return {
    ...envelope,
    entities: entities as StorageEnvelope['entities'],
    databaseNotifications: notifications as StorageEnvelope['databaseNotifications'],
    session: {
      userId: envelope.session?.userId ?? null,
      panel: envelope.session?.panel === 'app' ? 'app' : 'admin',
      tenantId: envelope.session?.tenantId ?? null,
    },
    preferences: {
      theme: envelope.preferences?.theme ?? 'system',
      sidebarCollapsed: envelope.preferences?.sidebarCollapsed ?? false,
      tables: envelope.preferences?.tables ?? {},
    },
  };
}

/* ------------------------------------------------------------------ */
/* Load with recovery (§§5, 7)                                         */
/* ------------------------------------------------------------------ */

export type RecoveryKind =
  | 'none' // loaded cleanly
  | 'fresh' // no key existed; seeded
  | 'backup' // primary corrupt; restored from backup
  | 'reseed' // primary and backup invalid; reseeded
  | 'newer-version' // data from a newer build; not wiped
  | 'unavailable'; // no storage; in-memory only

export interface LoadResult {
  envelope: StorageEnvelope;
  recovery: RecoveryKind;
  /** User-visible notice (§7: recovery is announced, never silent). */
  notice: string | null;
  problems: string[];
  /** Raw payload when recovery === 'newer-version', for export (§4). */
  rawPayload: string | null;
}

interface ParseOutcome {
  envelope: StorageEnvelope | null;
  problems: string[];
  newerVersion: boolean;
}

function tryParse(raw: string): ParseOutcome {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { envelope: null, problems: ['payload is not valid JSON'], newerVersion: false };
  }
  const validation = validateEnvelope(parsed);
  if (validation.fatal) {
    return { envelope: null, problems: validation.problems, newerVersion: false };
  }
  const migrated = applyMigrations(parsed as Record<string, unknown>);
  if (!migrated.ok) {
    return {
      envelope: null,
      problems: [migrated.detail],
      newerVersion: migrated.reason === 'newer-version',
    };
  }
  const revalidated = validateEnvelope(migrated.envelope);
  if (revalidated.fatal) {
    return { envelope: null, problems: revalidated.problems, newerVersion: false };
  }
  return {
    envelope: repairEnvelope(migrated.envelope),
    problems: [...validation.problems, ...revalidated.problems],
    newerVersion: false,
  };
}

export interface LoadOptions {
  seedProfile?: SeedProfile;
  appVersion?: string;
  /** Injected seed builder; defaults to the empty envelope. */
  buildSeed?: BuildSeed;
}

/**
 * Hydrate from storage: parse -> validate -> migrate -> validate (§5).
 * Corruption path (§7): quarantine the corrupt payload, try backup,
 * then reseed. Every fallback is surfaced via `recovery` + `notice`.
 */
export function loadEnvelope(
  adapter: StorageAdapter | null,
  options: LoadOptions = {},
): LoadResult {
  const seedProfile = options.seedProfile ?? 'demo';
  const appVersion = options.appVersion ?? '0.0.0';
  const buildSeed = options.buildSeed ?? buildEmptyState;

  if (!adapter) {
    return {
      envelope: buildSeed(seedProfile, appVersion),
      recovery: 'unavailable',
      notice: 'Storage is unavailable; changes will not be saved.',
      problems: [],
      rawPayload: null,
    };
  }

  let raw: string | null = null;
  try {
    raw = adapter.getItem(STORAGE_KEYS.db);
  } catch {
    raw = null;
  }

  if (raw === null) {
    const envelope = buildSeed(seedProfile, appVersion);
    saveEnvelope(adapter, envelope);
    return { envelope, recovery: 'fresh', notice: null, problems: [], rawPayload: null };
  }

  const primary = tryParse(raw);
  if (primary.envelope) {
    return {
      envelope: primary.envelope,
      recovery: 'none',
      notice: null,
      problems: primary.problems,
      rawPayload: null,
    };
  }

  if (primary.newerVersion) {
    // Do not downgrade or wipe (§4). Run on a seed in memory; the stored
    // payload is left untouched until the user exports or resets.
    return {
      envelope: buildSeed(seedProfile, appVersion),
      recovery: 'newer-version',
      notice: 'Local data was created by a newer version of the app.',
      problems: primary.problems,
      rawPayload: raw,
    };
  }

  // Primary corrupt: quarantine it, then try the backup (§7.1-7.2).
  try {
    adapter.setItem(STORAGE_KEYS.quarantine, raw);
  } catch {
    // Quarantine is best-effort; recovery continues regardless.
  }

  let backupRaw: string | null = null;
  try {
    backupRaw = adapter.getItem(STORAGE_KEYS.backup);
  } catch {
    backupRaw = null;
  }
  if (backupRaw !== null) {
    const backup = tryParse(backupRaw);
    if (backup.envelope) {
      saveEnvelope(adapter, backup.envelope);
      return {
        envelope: backup.envelope,
        recovery: 'backup',
        notice: 'Recovered from backup; the last change may be lost.',
        problems: primary.problems,
        rawPayload: null,
      };
    }
  }

  // Both invalid: reseed (§7.3).
  const envelope = buildSeed(seedProfile, appVersion);
  saveEnvelope(adapter, envelope);
  return {
    envelope,
    recovery: 'reseed',
    notice: 'Local data was corrupted and has been reset to demo data.',
    problems: primary.problems,
    rawPayload: null,
  };
}

/* ------------------------------------------------------------------ */
/* Save (§9)                                                           */
/* ------------------------------------------------------------------ */

export interface SaveResult {
  ok: boolean;
  /** Serialized size in characters, for the ~2 MB budget monitor (§9). */
  size: number;
  error: string | null;
}

/**
 * Write the envelope, rotating the previous known-good payload to backup
 * first (only if it parses). Quota errors are reported, never thrown:
 * in-memory state stays authoritative and the next mutation retries (§7.4).
 */
export function saveEnvelope(
  adapter: StorageAdapter | null,
  envelope: StorageEnvelope,
): SaveResult {
  const serialized = JSON.stringify(envelope);
  if (!adapter) return { ok: false, size: serialized.length, error: 'storage unavailable' };
  try {
    const previous = adapter.getItem(STORAGE_KEYS.db);
    if (previous !== null && previous !== serialized) {
      try {
        JSON.parse(previous);
        adapter.setItem(STORAGE_KEYS.backup, previous);
      } catch {
        // Previous payload does not parse; keep the older backup.
      }
    }
    adapter.setItem(STORAGE_KEYS.db, serialized);
    return { ok: true, size: serialized.length, error: null };
  } catch (error) {
    return {
      ok: false,
      size: serialized.length,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/** Factory reset (§10): remove all three keys; next load reseeds. */
export function clearStorage(adapter: StorageAdapter | null): void {
  if (!adapter) return;
  for (const key of Object.values(STORAGE_KEYS)) {
    try {
      adapter.removeItem(key);
    } catch {
      // Best effort; a failed remove surfaces on next load.
    }
  }
}

/** Read the quarantined corrupt payload, if any (inspection/export). */
export function readQuarantine(adapter: StorageAdapter | null): string | null {
  if (!adapter) return null;
  try {
    return adapter.getItem(STORAGE_KEYS.quarantine);
  } catch {
    return null;
  }
}
