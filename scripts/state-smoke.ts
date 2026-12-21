/**
 * Phase 5 state smoke test — run with: bun scripts/state-smoke.ts
 *
 * Covers: deterministic seed (23 models + notifications, enum diversity,
 * badges) -> typed CRUD + soft-delete/restore + blocked/cascade deletes ->
 * relationship resolution (belongsTo/hasMany/manyToMany/morph/hasManyThrough)
 * -> query helpers -> serialize/persist/reload -> corrupt primary (backup
 * recovery) -> corrupt both (quarantine + reseed) -> reset/factory reset.
 * Uses the memory adapter only; no DOM, no localStorage.
 */

import { createStore } from '../src/state/store';
import {
  createMemoryAdapter,
  loadEnvelope,
  STORAGE_KEYS,
} from '../src/state/persistence';
import { buildSeedState, DEMO_COUNTS } from '../src/demo/lib/seed';
import { COLLECTION_NAMES, SOFT_DELETABLE } from '../src/state/types';
import { ENUMS } from '../src/state/enums';
import { navBadges, unreadNotificationCount, flaggedOrders } from '../src/state/selectors';
import { customerPayments, commentable } from '../src/state/relationships';
import { SEED_ANCHOR } from '../src/demo/lib/seed';

let failures = 0;
function check(label: string, condition: boolean, detail = '') {
  if (condition) {
    console.log(`PASS ${label}${detail ? ` — ${detail}` : ''}`);
  } else {
    failures++;
    console.log(`FAIL ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

/* --- Seed ----------------------------------------------------------- */
const seedA = buildSeedState('demo');
const seedB = buildSeedState('demo');
check('seed deterministic', JSON.stringify(seedA) === JSON.stringify(seedB));
check('seed has 23 model collections', COLLECTION_NAMES.length === 23, COLLECTION_NAMES.join(','));
check('12 enums defined', Object.keys(ENUMS).length === 12);

const counts = Object.fromEntries(
  COLLECTION_NAMES.map((name) => [name, Object.keys(seedA.entities[name]).length]),
);
console.log('seed counts:', JSON.stringify({ ...counts, databaseNotifications: Object.keys(seedA.databaseNotifications).length }));
for (const [name, expected] of Object.entries(DEMO_COUNTS)) {
  if (name === 'databaseNotifications') {
    check(`count ${name}`, Object.keys(seedA.databaseNotifications).length === expected);
  } else {
    check(`count ${name}`, counts[name] === expected, `${counts[name]} vs ${expected}`);
  }
}
check('orderAddresses = orders', counts.orderAddresses === counts.orders);
check('addresses seeded', counts.addresses >= counts.brands + counts.customers);
check('comments seeded (products+posts)', counts.comments >= (counts.products + counts.posts) * 3);
check('orderItems seeded', counts.orderItems >= counts.orders);
check('payments seeded', counts.payments > 0);
check('expenseLines seeded', counts.expenseLines >= counts.expenses);

// Enum diversity: every value of key status enums appears.
const distinct = <T extends object>(rows: T[], field: keyof T) =>
  new Set(rows.map((r) => r[field]));
check('all OrderStatus values present',
  distinct(Object.values(seedA.entities.orders), 'status').size === ENUMS.OrderStatus.length);
check('all LeaveStatus values present',
  distinct(Object.values(seedA.entities.leaveRequests), 'status').size === ENUMS.LeaveStatus.length);
check('all ExpenseStatus values present',
  distinct(Object.values(seedA.entities.expenses), 'status').size === ENUMS.ExpenseStatus.length);
check('all TaskStatus values present',
  distinct(Object.values(seedA.entities.tasks), 'status').size === ENUMS.TaskStatus.length);

const badges = navBadges(seedA);
check('nav badges non-zero', Object.values(badges).every((n) => n > 0), JSON.stringify(badges));
check('unread notifications > 0', unreadNotificationCount(seedA, seedA.session.userId) > 0);
check('flagged orders non-empty at anchor',
  flaggedOrders(seedA, new Date(SEED_ANCHOR)).length > 0,
  `${flaggedOrders(seedA, new Date(SEED_ANCHOR)).length} flagged`);
check('soft-deletable = exactly 4', SOFT_DELETABLE.length === 4, SOFT_DELETABLE.join(','));
check('envelope size < 2MB', JSON.stringify(seedA).length < 2_000_000,
  `${JSON.stringify(seedA).length} chars`);

/* --- Store CRUD ------------------------------------------------------ */
const adapter = createMemoryAdapter();
const store = createStore({ adapter, persistDebounceMs: 0, buildSeed: buildSeedState });
check('fresh store seeds + persists', store.persistenceStatus().recovery === 'fresh'
  && adapter.getItem(STORAGE_KEYS.db) !== null);

const anyBrand = store.list('brands')[0];
const { id: _ignored, createdAt: _c, updatedAt: _u, ...productInput } =
  store.list('products')[0];
const created = store.create('products', { ...productInput, name: 'Smoke Product', slug: 'smoke-product', sku: 'SKU-SMOKE', brandId: anyBrand.id });
check('create stamps id/timestamps', Boolean(created.id && created.createdAt && created.updatedAt), created.id);

const updated = store.update('products', created.id, { price: 123.45 });
check('update merges patch', updated?.price === 123.45 && updated?.name === 'Smoke Product');

let fkThrew = false;
try {
  store.create('products', { ...productInput, brandId: 'brand_missing' });
} catch { fkThrew = true; }
check('create rejects dangling FK', fkThrew);

// Soft delete + restore (customers) and visibility in queries.
const customer = store.list('customers')[0];
const removeResult = store.remove('customers', customer.id);
check('customer remove is soft', removeResult.ok && removeResult.mode === 'soft');
check('trashed hidden by default', store.get('customers', customer.id)?.deletedAt != null
  && !store.list('customers').some((c) => c.id === customer.id));
check('trashed visible with include',
  store.list('customers', { trashed: 'include' }).some((c) => c.id === customer.id));
check('restore clears deletedAt', store.restore('customers', customer.id)
  && store.get('customers', customer.id)?.deletedAt === null);

// Hard delete with cascade (order -> items/payments/address).
const order = store.list('orders')[0];
const itemCountBefore = store.list('orderItems', { where: { orderId: order.id } }).length;
const forceResult = store.forceDelete('orders', order.id);
check('order force-delete cascades', forceResult.ok
  && store.get('orders', order.id) === null
  && store.list('orderItems', { where: { orderId: order.id } }).length === 0
  && store.list('payments', { where: { orderId: order.id } }).length === 0
  && store.list('orderAddresses', { where: { addressableId: order.id } }).length === 0,
  `${itemCountBefore} items removed`);

// Blocked delete (brand with products).
const brandWithProducts = store.list('brands').find(
  (b) => store.list('products', { where: { brandId: b.id } }).length > 0,
)!;
const blocked = store.remove('brands', brandWithProducts.id);
check('brand delete blocked while products exist', !blocked.ok, blocked.ok ? '' : blocked.reason);

// Attach/detach many-to-many.
const category = store.list('productCategories')[0];
const detachable = store.list('products').find((p) => !p.categoryIds.includes(category.id))!;
check('attach category', store.attach('products', detachable.id, 'categoryIds', 'productCategories', category.id)
  && store.get('products', detachable.id)!.categoryIds.includes(category.id));
check('detach category', store.detach('products', detachable.id, 'categoryIds', category.id)
  && !store.get('products', detachable.id)!.categoryIds.includes(category.id));

/* --- Relationships --------------------------------------------------- */
const state = store.getState();
const product = store.list('products')[0];
const brand = store.related('products', product, 'brand') as { id: string } | null;
check('belongsTo product->brand', brand?.id === product.brandId);
const categories = store.related('products', product, 'categories') as unknown[];
check('manyToMany product->categories', categories.length === product.categoryIds.length);
const productComments = store.related('products', product, 'comments') as Array<{ commentableType: string }>;
check('morphMany product->comments', productComments.length > 0
  && productComments.every((c) => c.commentableType === 'Product'));
const customerOrders = store.related('customers', customer, 'orders') as unknown[];
check('hasMany customer->orders', Array.isArray(customerOrders));
const payingCustomer = store.list('customers').find(
  (c) => customerPayments(state, c.id).length > 0,
)!;
const custPayments = customerPayments(state, payingCustomer.id);
check('hasManyThrough customer->payments', custPayments.length > 0, `${custPayments.length} payments`);
const firstComment = store.list('comments')[0];
check('morphTo comment->commentable', commentable(state, firstComment)?.id === firstComment.commentableId);
const orderWithAddress = store.list('orders')[0];
const orderAddress = store.related('orders', orderWithAddress, 'address') as { addressableId: string } | null;
check('morphOne order->address', orderAddress?.addressableId === orderWithAddress.id);
const team = store.list('teams')[0];
const teamUsers = store.related('teams', team, 'users') as unknown[];
check('reverse manyToMany team->users', teamUsers.length === 1);
const parentCategory = store.list('productCategories').find((c) => c.parentId === null)!;
const children = store.related('productCategories', parentCategory, 'children') as unknown[];
check('self-tree category children', children.length === 2);

/* --- Query helpers --------------------------------------------------- */
const searched = store.query('products', { search: 'smoke', searchFields: ['name'] });
check('search finds created product', searched.total === 1);
const paged = store.query('orders', { page: 2, perPage: 10, sortBy: 'createdAt', sortDir: 'desc' });
check('paginate + sort', paged.rows.length === 10 && paged.page === 2 && paged.total > 10,
  `total=${paged.total} pages=${paged.pageCount}`);
const filtered = store.query('orders', { where: { status: 'new' } });
check('where filter', filtered.rows.every((o) => o.status === 'new') && filtered.total > 0);

/* --- Serialize / reload ---------------------------------------------- */
store.setTheme('dark');
store.flush();
const reloaded = createStore({ adapter, persistDebounceMs: 0, buildSeed: buildSeedState });
check('reload from storage (recovery=none)', reloaded.persistenceStatus().recovery === 'none');
check('mutations survive reload', reloaded.get('products', created.id)?.price === 123.45
  && reloaded.getState().preferences.theme === 'dark');

/* --- Corruption recovery --------------------------------------------- */
// Corrupt primary only -> backup recovery.
adapter.setItem(STORAGE_KEYS.db, '{"schemaVersion":1,"entities":');
const fromBackup = loadEnvelope(adapter, { buildSeed: buildSeedState });
check('corrupt primary recovers from backup', fromBackup.recovery === 'backup',
  fromBackup.notice ?? '');
check('corrupt payload quarantined', adapter.getItem(STORAGE_KEYS.quarantine) !== null);

// Corrupt both -> reseed.
adapter.setItem(STORAGE_KEYS.db, 'not json at all');
adapter.setItem(STORAGE_KEYS.backup, '{"broken":true}');
const reseeded = loadEnvelope(adapter, { buildSeed: buildSeedState });
check('corrupt primary+backup reseeds', reseeded.recovery === 'reseed'
  && Object.keys(reseeded.envelope.entities.products).length === DEMO_COUNTS.products,
  reseeded.notice ?? '');

// Newer version -> not wiped.
const newer = JSON.stringify({ ...buildSeedState('demo'), schemaVersion: 999 });
adapter.setItem(STORAGE_KEYS.db, newer);
const newerResult = loadEnvelope(adapter, { buildSeed: buildSeedState });
check('newer-version not wiped', newerResult.recovery === 'newer-version'
  && adapter.getItem(STORAGE_KEYS.db) === newer);

/* --- Reset ------------------------------------------------------------ */
const resetAdapter = createMemoryAdapter();
const resetStore = createStore({ adapter: resetAdapter, persistDebounceMs: 0, buildSeed: buildSeedState });
resetStore.setTheme('dark');
const victim = resetStore.list('products')[0];
resetStore.remove('products', victim.id);
resetStore.resetDemoData();
check('reset demo data reseeds + keeps theme',
  resetStore.get('products', victim.id) !== null
  && resetStore.getState().preferences.theme === 'dark'
  && resetStore.list('products').length === DEMO_COUNTS.products);
resetStore.factoryReset();
check('factory reset reseeds fresh preferences',
  resetStore.getState().preferences.theme === 'system'
  && resetStore.list('products').length === DEMO_COUNTS.products);

const minimal = buildSeedState('minimal');
check('minimal profile seeds', Object.keys(minimal.entities.products).length === 3
  && Object.keys(minimal.entities.users).length === 1);

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
