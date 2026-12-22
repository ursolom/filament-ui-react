/**
 * Resource API client (src/state/apiSync.ts): scoped paginated
 * loads with cache+dedupe, per-record mutation diffing against the
 * last-synced snapshot, echo guard on merges, store merge semantics,
 * and the demo's route -> collection mapping.
 */
import { describe, expect, it, vi } from 'vitest';
import { createApiClient, type ApiClient } from '../src/state/apiSync';
import { createStore, type Store } from '../src/state/store';
import { createMemoryAdapter } from '../src/state/persistence';
import { buildSeedState } from '../src/demo/lib/seed';
import { routeDataPlan } from '../src/demo/lib/route-data';
import { withAlpha } from '../src/components/widgets/ChartJs';
import type { DatabaseNotification } from '../src/state/types';

interface RecordedCall {
  url: string;
  method: string;
  body: unknown;
}

function jsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

/**
 * Fetch mock routing the resource API over an in-memory copy of the
 * seed, recording every call. Unmatched routes 404.
 */
function mockApi(store: Store) {
  const calls: RecordedCall[] = [];
  const server = structuredClone(store.getState());
  const fetchFn = vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ url, method, body });
    const [path, query = ''] = url.split('?');
    const params = new URLSearchParams(query);

    if (path === '/api/stats') {
      const counts = Object.fromEntries(
        Object.entries(server.entities).map(([name, map]) => [
          name,
          Object.keys(map).length,
        ]),
      );
      return jsonResponse({ counts });
    }
    if (path === '/api/notifications') {
      return jsonResponse({ data: Object.values(server.databaseNotifications) });
    }
    const collectionMatch = path.match(/^\/api\/collections\/(\w+)(?:\/(.+))?$/);
    if (!collectionMatch) return jsonResponse({ error: 'not found' }, 404);
    const [, name, id] = collectionMatch;
    const map = server.entities[name as keyof typeof server.entities] as Record<
      string,
      { id: string }
    >;
    if (!map) return jsonResponse({ error: 'unknown collection' }, 404);

    if (method === 'GET' && !id) {
      let rows = Object.values(map) as Record<string, unknown>[];
      for (const [key, value] of params.entries()) {
        const filter = key.match(/^filter\[(.+)\]$/);
        if (filter) rows = rows.filter((row) => String(row[filter[1]]) === value);
      }
      const page = Number(params.get('page') ?? 1);
      const perPage = Number(params.get('perPage') ?? 25);
      const total = rows.length;
      return jsonResponse({
        data: rows.slice((page - 1) * perPage, page * perPage),
        total,
        page,
        perPage,
        totalPages: Math.ceil(total / perPage),
      });
    }
    if (method === 'GET' && id) {
      return map[id] ? jsonResponse(map[id]) : jsonResponse({}, 404);
    }
    if (method === 'POST' && !id) {
      if (map[body.id]) return jsonResponse({}, 409);
      map[body.id] = body;
      return jsonResponse(body, 201);
    }
    if ((method === 'PATCH' || method === 'PUT') && id) {
      if (!map[id]) return jsonResponse({}, 404);
      map[id] = body;
      return jsonResponse(body);
    }
    if (method === 'DELETE' && id) {
      if (!map[id]) return jsonResponse({}, 404);
      delete map[id];
      return jsonResponse({}, 204);
    }
    return jsonResponse({}, 405);
  });
  return { calls, fetchFn: fetchFn as unknown as typeof fetch, server };
}

function freshClient() {
  const store = createStore({
    adapter: createMemoryAdapter(),
    persistDebounceMs: 0,
    buildSeed: buildSeedState,
  });
  const api = mockApi(store);
  const client: ApiClient = createApiClient(store, { fetchFn: api.fetchFn });
  return { store, client, ...api };
}

const mutations = (calls: RecordedCall[]) =>
  calls.filter((call) => call.method !== 'GET');

describe('apiSync mutations: diff -> per-record requests', () => {
  it('POSTs only the created record', async () => {
    const { store, client, calls } = freshClient();
    const team = store.create('teams', { name: 'New Team' });
    await client.flushMutations();
    expect(mutations(calls)).toEqual([
      {
        url: '/api/collections/teams',
        method: 'POST',
        body: expect.objectContaining({ id: team.id, name: 'New Team' }),
      },
    ]);
    client.stop();
  });

  it('PATCHes only the changed record, DELETEs only the removed one', async () => {
    const { store, client, calls } = freshClient();
    const team = store.list('teams')[0];
    const other = store.list('teams')[1];
    store.update('teams', team.id, { name: 'Renamed' });
    store.remove('teams', other.id);
    await client.flushMutations();
    // Removing a team also detaches it from its users, so the user
    // record PATCHes too — still one request per changed record.
    expect(mutations(calls)).toEqual([
      {
        url: expect.stringMatching(/^\/api\/collections\/users\//),
        method: 'PATCH',
        body: expect.objectContaining({ teamIds: [team.id] }),
      },
      {
        url: `/api/collections/teams/${team.id}`,
        method: 'PATCH',
        body: expect.objectContaining({ id: team.id, name: 'Renamed' }),
      },
      { url: `/api/collections/teams/${other.id}`, method: 'DELETE', body: undefined },
    ]);
    // A second flush with no changes sends nothing.
    await client.flushMutations();
    expect(mutations(calls)).toHaveLength(3);
    client.stop();
  });

  it('soft delete is a PATCH carrying deletedAt, not a DELETE', async () => {
    const { store, client, calls } = freshClient();
    const customer = store.list('customers')[0];
    store.remove('customers', customer.id);
    await client.flushMutations();
    expect(mutations(calls)).toEqual([
      {
        url: `/api/collections/customers/${customer.id}`,
        method: 'PATCH',
        body: expect.objectContaining({ id: customer.id, deletedAt: expect.any(String) }),
      },
    ]);
    client.stop();
  });

  it('session/preference changes never hit the API', async () => {
    const { store, client, calls } = freshClient();
    store.setTheme('dark');
    store.setSidebarCollapsed(true);
    await client.flushMutations();
    expect(calls).toHaveLength(0);
    client.stop();
  });

  it('debounces store changes into one flush', async () => {
    vi.useFakeTimers();
    try {
      const { store, client, calls } = freshClient();
      store.create('teams', { name: 'A' });
      store.create('teams', { name: 'B' });
      expect(mutations(calls)).toHaveLength(0);
      await vi.advanceTimersByTimeAsync(600);
      expect(mutations(calls)).toHaveLength(2);
      client.stop();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('apiSync reads: scoped loads, echo guard, cache', () => {
  it('loadCollection fetches one page, merges it, and echoes nothing back', async () => {
    const { store, client, calls, server } = freshClient();
    // Server-side change the client has not seen.
    const product = Object.values(server.entities.products)[0];
    product.name = 'Server Name';

    const page = await client.loadCollection('products', { page: 1, perPage: 5 });
    expect(page.data).toHaveLength(5);
    expect(page.total).toBe(36);
    expect(page.totalPages).toBe(8);
    expect(calls[0].url).toBe('/api/collections/products?page=1&perPage=5');
    expect(store.get('products', product.id)?.name).toBe('Server Name');

    await client.flushMutations();
    expect(mutations(calls)).toHaveLength(0);
    client.stop();
  });

  it('dedupes concurrent identical loads and caches within the TTL', async () => {
    const { client, calls } = freshClient();
    const [a, b] = await Promise.all([
      client.loadCollection('brands'),
      client.loadCollection('brands'),
    ]);
    expect(a).toBe(b);
    await client.loadCollection('brands');
    expect(calls.filter((c) => c.url.startsWith('/api/collections/brands'))).toHaveLength(1);
    // A different page is a different cache entry; force bypasses.
    await client.loadCollection('brands', { page: 2 });
    await client.loadCollection('brands', { force: true });
    expect(calls.filter((c) => c.url.startsWith('/api/collections/brands'))).toHaveLength(3);
    client.stop();
  });

  it('loadFullCollection pages through and replaces the collection', async () => {
    const { store, client, calls, server } = freshClient();
    const removed = Object.values(server.entities.brands)[0];
    delete server.entities.brands[removed.id];

    const brands = await client.loadFullCollection('brands', { perPage: 5 });
    expect(brands).toHaveLength(11);
    expect(store.list('brands')).toHaveLength(11);
    expect(store.get('brands', removed.id)).toBeNull();
    // Server-side deletion must not echo back as a DELETE.
    await client.flushMutations();
    expect(mutations(calls)).toHaveLength(0);
    client.stop();
  });

  it('preserves a pending local edit across a server merge', async () => {
    const { store, client, calls } = freshClient();
    const team = store.list('teams')[0];
    store.update('teams', team.id, { name: 'Local Edit' });
    await client.loadCollection('teams', { force: true });
    expect(store.get('teams', team.id)?.name).toBe('Local Edit');
    await client.flushMutations();
    expect(mutations(calls)).toEqual([
      {
        url: `/api/collections/teams/${team.id}`,
        method: 'PATCH',
        body: expect.objectContaining({ name: 'Local Edit' }),
      },
    ]);
    client.stop();
  });

  it('loadRecord, loadStats and loadNotifications merge scoped data', async () => {
    const { store, client, server } = freshClient();
    const order = Object.values(server.entities.orders)[0];
    order.number = 'SRV-1';
    const loaded = await client.loadRecord('orders', order.id);
    expect(loaded?.number).toBe('SRV-1');
    expect(store.get('orders', order.id)?.number).toBe('SRV-1');

    const stats = await client.loadStats();
    expect(stats.products).toBe(36);
    expect(stats.orders).toBe(80);

    const notifications = await client.loadNotifications();
    expect(notifications.length).toBeGreaterThan(0);
    expect(Object.keys(store.getState().databaseNotifications)).toHaveLength(
      notifications.length,
    );
    client.stop();
  });

  it('offline failures resolve empty/local and merge nothing', async () => {
    const store = createStore({
      adapter: createMemoryAdapter(),
      persistDebounceMs: 0,
      buildSeed: buildSeedState,
    });
    const client = createApiClient(store, {
      fetchFn: (async () => {
        throw new Error('offline');
      }) as unknown as typeof fetch,
    });
    const before = store.list('products').length;
    expect((await client.loadCollection('products')).data).toEqual([]);
    expect(await client.loadFullCollection('products')).toHaveLength(before);
    expect(store.list('products')).toHaveLength(before);
    expect(await client.loadStats()).toEqual({});
    client.stop();
  });
});

describe('store mergeCollection / mergeNotifications', () => {
  it('upserts by id, replaces on request, and no-ops when identical', () => {
    const store = createStore({
      adapter: createMemoryAdapter(),
      persistDebounceMs: 0,
      buildSeed: buildSeedState,
    });
    const listener = vi.fn();
    store.subscribe(listener);
    const brands = store.list('brands');

    store.mergeCollection('brands', brands.map((b) => ({ ...b })));
    expect(listener).not.toHaveBeenCalled();

    store.mergeCollection('brands', [{ ...brands[0], name: 'Merged' }]);
    expect(store.get('brands', brands[0].id)?.name).toBe('Merged');
    expect(store.list('brands')).toHaveLength(brands.length);

    store.mergeCollection('brands', [brands[1]], { replace: true });
    expect(store.list('brands')).toEqual([brands[1]]);
  });

  it('mergeNotifications upserts and replaces', () => {
    const store = createStore({
      adapter: createMemoryAdapter(),
      persistDebounceMs: 0,
      buildSeed: buildSeedState,
    });
    const existing = Object.values(store.getState().databaseNotifications);
    const extra: DatabaseNotification = {
      ...existing[0],
      id: 'notification_extra',
      title: 'Extra',
    };
    store.mergeNotifications([extra]);
    expect(store.getState().databaseNotifications.notification_extra.title).toBe('Extra');
    store.mergeNotifications([extra], { replace: true });
    expect(Object.keys(store.getState().databaseNotifications)).toEqual([
      'notification_extra',
    ]);
  });
});

describe('route -> collection mapping', () => {
  it('dashboards load stats + notifications only', () => {
    for (const path of ['/admin', '/admin/shop', '/admin/hr']) {
      const plan = routeDataPlan(path);
      expect(plan.kind).toBe('dashboard');
      expect(plan.loadStats).toBe(true);
      expect(plan.loadNotifications).toBe(true);
      expect(plan.fullCollections).toEqual([]);
    }
  });

  it('list routes load the resource collection plus lookups', () => {
    const plan = routeDataPlan('/admin/shop/products');
    expect(plan.kind).toBe('resource-list');
    expect(plan.fullCollections).toContain('products');
    expect(plan.fullCollections).toContain('brands');
    expect(plan.fullCollections).toContain('productCategories');
    expect(plan.fullCollections).not.toContain('orders');
    expect(plan.loadStats).toBe(false);
  });

  it('record routes load the record plus filtered relations', () => {
    const plan = routeDataPlan('/admin/shop/orders/order_1');
    expect(plan.kind).toBe('resource-record');
    expect(plan.collection).toBe('orders');
    expect(plan.recordId).toBe('order_1');
    expect(plan.filteredCollections).toContainEqual({
      collection: 'orderItems',
      filter: { orderId: 'order_1' },
    });
    expect(plan.filteredCollections).toContainEqual({
      collection: 'payments',
      filter: { orderId: 'order_1' },
    });
    expect(plan.fullCollections).not.toContain('orders');
  });

  it('auth routes load nothing', () => {
    expect(routeDataPlan('/admin/login').kind).toBe('none');
    expect(routeDataPlan('/app/login').loadNotifications).toBe(false);
  });
});

describe('chart colour alpha', () => {
  it('applies alpha inside oklch() instead of appending hex', () => {
    expect(withAlpha('oklch(0.769 0.188 70.08)', 0.1)).toBe(
      'oklch(0.769 0.188 70.08 / 0.1)',
    );
    expect(withAlpha('oklch(0.723 0.219 149.579 / 0.9)', 0.5)).toBe(
      'oklch(0.723 0.219 149.579 / 0.5)',
    );
  });

  it('handles hex and rgb colours', () => {
    expect(withAlpha('#3b82f6', 0.15)).toBe('#3b82f626');
    expect(withAlpha('rgb(59 130 246)', 0.5)).toBe('rgb(59 130 246 / 0.5)');
  });
});
