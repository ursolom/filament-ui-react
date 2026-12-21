/**
 * Schema versioning + migration chain — LOCALSTORAGE_CONTRACT.md §4.
 *
 * `migrations[n]` transforms a version-`n` envelope to `n + 1`. Migrations
 * are pure functions with no storage access. Adding a field prefers additive
 * optional fields with defaults at read time; bump the version only when
 * shape/meaning changes.
 */

import type { StorageEnvelope } from './types';

export const CURRENT_SCHEMA_VERSION = 2;

export type Migration = (envelope: Record<string, unknown>) => Record<string, unknown>;

/**
 * Registry keyed by the version being migrated *from*.
 * v1 -> v2: seeded product/post images were local placeholder paths
 * (`/images/products/<slug>.jpg`) that never existed, so thumbnails
 * broke and the edit-page preview rendered a black bar. Rewrite
 * those legacy paths to the deterministic picsum seed URL the seed
 * now emits; user-supplied image URLs are left untouched.
 */
export const migrations: Record<number, Migration> = {
  1: (env) => {
    const entities = (env.entities ?? {}) as Record<
      string,
      Record<string, Record<string, unknown>>
    >;
    const rewrite = (
      collection: Record<string, Record<string, unknown>> | undefined,
      apply: (record: Record<string, unknown>) => Record<string, unknown>,
    ) =>
      collection
        ? Object.fromEntries(
            Object.entries(collection).map(([id, record]) => [
              id,
              apply(record),
            ]),
          )
        : collection;
    const isLegacy = (value: unknown): value is string =>
      typeof value === 'string' && value.startsWith('/images/');
    return {
      ...env,
      schemaVersion: 2,
      entities: {
        ...entities,
        products: rewrite(entities.products, (record) => ({
          ...record,
          images: Array.isArray(record.images)
            ? record.images.map((image) =>
                isLegacy(image)
                  ? `https://picsum.photos/seed/${String(record.id)}/80/80`
                  : image,
              )
            : record.images,
        })),
        posts: rewrite(entities.posts, (record) => ({
          ...record,
          image: isLegacy(record.image)
            ? `https://picsum.photos/seed/${String(record.id)}/80/80`
            : record.image,
        })),
      },
    };
  },
};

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
