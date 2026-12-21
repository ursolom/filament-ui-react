/**
 * Phase 7 QA — store CRUD + persistence recovery (FUNCTIONAL checklist:
 * create/edit/delete/soft-delete, refresh consistency, corruption).
 */
import { describe, expect, it } from 'vitest';
import { createStore } from '../src/state/store';
import { createMemoryAdapter, STORAGE_KEYS } from '../src/state/persistence';
import { buildSeedState } from '../src/demo/lib/seed';

function freshStore() {
  const adapter = createMemoryAdapter();
  const store = createStore({
    adapter,
    persistDebounceMs: 0,
    buildSeed: buildSeedState,
  });
  return { adapter, store };
}

describe('store CRUD', () => {
  it('seeds demo data and persists an envelope', () => {
    const { adapter, store } = freshStore();
    expect(store.list('products')).toHaveLength(36);
    expect(store.list('customers', { trashed: 'include' })).toHaveLength(60);
    expect(adapter.getItem(STORAGE_KEYS.db)).not.toBeNull();
  });

  it('creates, updates and reads back a record', () => {
    const { store } = freshStore();
    const brand = store.list('brands')[0];
    const { id: _id, createdAt: _c, updatedAt: _u, ...input } =
      store.list('products')[0];
    const created = store.create('products', {
      ...input,
      name: 'QA Product',
      slug: 'qa-product',
      sku: 'SKU-QA',
      brandId: brand.id,
    });
    expect(created.id).toBeTruthy();
    const updated = store.update('products', created.id, { price: 42 });
    expect(updated?.price).toBe(42);
    expect(store.get('products', created.id)?.name).toBe('QA Product');
  });

  it('rejects a dangling foreign key', () => {
    const { store } = freshStore();
    const { id: _id, createdAt: _c, updatedAt: _u, ...input } =
      store.list('products')[0];
    expect(() =>
      store.create('products', { ...input, brandId: 'brand_missing' }),
    ).toThrow();
  });

  it('soft-deletes, hides, and restores customers', () => {
    const { store } = freshStore();
    const customer = store.list('customers')[0];
    const result = store.remove('customers', customer.id);
    expect(result.ok).toBe(true);
    expect(store.list('customers').some((c) => c.id === customer.id)).toBe(false);
    expect(
      store
        .list('customers', { trashed: 'include' })
        .some((c) => c.id === customer.id),
    ).toBe(true);
    expect(store.restore('customers', customer.id)).toBe(true);
    expect(store.list('customers').some((c) => c.id === customer.id)).toBe(true);
  });

  it('blocks deleting a brand that still has products', () => {
    const { store } = freshStore();
    const brand = store
      .list('brands')
      .find((b) => store.list('products', { where: { brandId: b.id } }).length > 0)!;
    expect(store.remove('brands', brand.id).ok).toBe(false);
  });

  it('resolves belongsTo and manyToMany relationships', () => {
    const { store } = freshStore();
    const product = store.list('products')[0];
    const brand = store.related('products', product, 'brand') as { id: string };
    expect(brand.id).toBe(product.brandId);
    const categories = store.related('products', product, 'categories') as unknown[];
    expect(categories).toHaveLength(product.categoryIds.length);
  });
});

describe('persistence recovery', () => {
  it('survives a reload (new store, same adapter)', () => {
    const { adapter, store } = freshStore();
    const brand = store.list('brands')[0];
    const { id: _id, createdAt: _c, updatedAt: _u, ...input } =
      store.list('products')[0];
    const created = store.create('products', {
      ...input,
      name: 'Persisted Product',
      slug: 'persisted-product',
      sku: 'SKU-PERSIST',
      brandId: brand.id,
    });
    const reloaded = createStore({ adapter, persistDebounceMs: 0, buildSeed: buildSeedState });
    expect(reloaded.get('products', created.id)?.name).toBe('Persisted Product');
  });

  it('recovers from a corrupt primary envelope via backup/reseed', () => {
    const { adapter, store } = freshStore();
    expect(store.list('products')).toHaveLength(36);
    adapter.setItem(STORAGE_KEYS.db, '{not json');
    const recovered = createStore({ adapter, persistDebounceMs: 0, buildSeed: buildSeedState });
    expect(recovered.list('products').length).toBeGreaterThan(0);
    expect(recovered.persistenceStatus().recovery).not.toBe('fresh');
  });

  it('reseeds when both primary and backup are corrupt', () => {
    const { adapter } = freshStore();
    adapter.setItem(STORAGE_KEYS.db, 'garbage');
    if (STORAGE_KEYS.backup) adapter.setItem(STORAGE_KEYS.backup, 'garbage');
    const recovered = createStore({ adapter, persistDebounceMs: 0, buildSeed: buildSeedState });
    expect(recovered.list('products')).toHaveLength(36);
  });
});

describe('seed injection', () => {
  it('defaults to an empty envelope without an injected buildSeed', () => {
    const adapter = createMemoryAdapter();
    const store = createStore({ adapter, persistDebounceMs: 0 });
    expect(store.list('products')).toHaveLength(0);
    expect(store.getState().session.userId).toBeNull();
    expect(store.persistenceStatus().recovery).toBe('fresh');
  });
});
