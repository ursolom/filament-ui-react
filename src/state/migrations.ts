/**
 * Schema versioning + migration chain — LOCALSTORAGE_CONTRACT.md §4.
 *
 * `migrations[n]` transforms a version-`n` envelope to `n + 1`. Migrations
 * are pure functions with no storage access. Adding a field prefers additive
 * optional fields with defaults at read time; bump the version only when
 * shape/meaning changes.
 */

import type { StorageEnvelope } from './types';

export const CURRENT_SCHEMA_VERSION = 1;

export type Migration = (envelope: Record<string, unknown>) => Record<string, unknown>;

/**
 * Registry keyed by the version being migrated *from*.
 * Empty at v1: there is no older shape yet. Example for the next bump:
 *   1: (env) => ({ ...env, schemaVersion: 2, preferences: { ... } })
 */
export const migrations: Record<number, Migration> = {};

export type MigrationResult =
  | { ok: true; envelope: StorageEnvelope; migratedFrom: number | null }
  | { ok: false; reason: 'newer-version' | 'missing-migration' | 'migration-failed'; detail: string };

/**
 * Run the chain from the envelope's version up to CURRENT.
 * Newer-than-current data is never downgraded or wiped (§4) — the caller
 * surfaces a blocking notice with export/reset options.
 */
export function applyMigrations(raw: Record<string, unknown>): MigrationResult {
  const version = raw.schemaVersion;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { ok: false, reason: 'migration-failed', detail: 'schemaVersion is not a positive integer' };
  }
  if (version > CURRENT_SCHEMA_VERSION) {
    return {
      ok: false,
      reason: 'newer-version',
      detail: `schemaVersion ${version} is newer than supported ${CURRENT_SCHEMA_VERSION}`,
    };
  }
  let current = raw;
  for (let v = version; v < CURRENT_SCHEMA_VERSION; v++) {
    const migrate = migrations[v];
    if (!migrate) {
      return { ok: false, reason: 'missing-migration', detail: `no migration registered from version ${v}` };
    }
    try {
      current = migrate(current);
    } catch (error) {
      return {
        ok: false,
        reason: 'migration-failed',
        detail: error instanceof Error ? error.message : String(error),
      };
    }
    if (current.schemaVersion !== v + 1) {
      current = { ...current, schemaVersion: v + 1 };
    }
  }
  return {
    ok: true,
    envelope: current as unknown as StorageEnvelope,
    migratedFrom: version === CURRENT_SCHEMA_VERSION ? null : version,
  };
}
