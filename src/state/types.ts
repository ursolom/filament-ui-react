/**
 * Domain types for the demo's 23 models — DEMO_DATA_MODELS.md §1
 * (VERIFIED — SOURCE CONFIRMED from migrations + model casts/relations),
 * cross-checked against MOCK_DATA_STRATEGY.md §2 and STATE_MANAGEMENT.md §2.
 *
 * Conventions:
 * - Field names are camelCase translations of the demo's snake_case columns
 *   (e.g. `security_stock` -> `securityStock`, `deleted_at` -> `deletedAt`).
 * - Every model has `id` (string), `createdAt`, `updatedAt` (ISO strings).
 * - Soft deletes exist on exactly four models: Customer, Order, Employee,
 *   Project (DEMO_RELATIONSHIPS.md §1). No other type has `deletedAt`.
 * - Many-to-many id arrays live on one owner side only
 *   (LOCALSTORAGE_CONTRACT.md §8): `teamIds` on User, `addressIds` on
 *   Customer/Brand, `categoryIds` on Product. Reverse lookups are selectors.
 * - Derived values are NOT columns: Post has no `status` (Published/Draft is
 *   derived from `publishedAt`), Project has no `progress`, Address
 *   `fullAddress` is generated. See selectors.ts.
 * - Money is a decimal number in major units, mirroring the demo's decimal
 *   columns. Resolved (pinned source, docs/todo-verify-resolution.md): REACT_ARCHITECTURE.md §4 recommends integer minor
 *   units or decimal strings; demo money handling is UNVERIFIED.
 * - Fields documented only as relations/media (images, tags, photo) are
 *   path/URL strings or string arrays, never base64 (MOCK §7).
 */

import type {
  CountryCode,
  CurrencyCode,
  EmploymentType,
  ExpenseCategory,
  ExpenseStatus,
  LeaveStatus,
  LeaveType,
  OrderStatus,
  PaymentMethod,
  PaymentProvider,
  ProjectStatus,
  TaskPriority,
  TaskStatus,
} from './enums';

export interface BaseRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface SoftDeletable extends BaseRecord {
  deletedAt: string | null;
}

/* ------------------------------------------------------------------ */
/* Identity / tenancy                                                  */
/* ------------------------------------------------------------------ */

export interface User extends BaseRecord {
  name: string;
  email: string;
  emailVerifiedAt: string | null;
  /**
   * Documented column, but this frontend-only build has no credential
   * security (LOCALSTORAGE_CONTRACT.md §11): never seed or display a real
   * password. Seeded as null; any login submit succeeds (simulation).
   */
  password: string | null;
  rememberToken: string | null;
  /** belongsToMany Team via `team_user`; owner side for the id array. */
  teamIds: string[];
}

export interface Team extends BaseRecord {
  name: string;
}

/* ------------------------------------------------------------------ */
/* Shop                                                                */
/* ------------------------------------------------------------------ */

export interface Brand extends BaseRecord {
  name: string;
  slug: string;
  website: string | null;
  description: string | null;
  position: number;
  isVisible: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  sort: number;
  /** morphToMany Address via `addressables`; owner side. */
  addressIds: string[];
  // Resolved (pinned source, docs/todo-verify-resolution.md): media library images exist on Brand; shape UNVERIFIED.
}

export interface ProductCategory extends BaseRecord {
  parentId: string | null;
  name: string;
  slug: string;
  description: string | null;
  position: number;
  isVisible: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  // Resolved (pinned source, docs/todo-verify-resolution.md): media library image exists on ProductCategory; shape UNVERIFIED.
}

export interface Product extends BaseRecord {
  brandId: string;
  name: string;
  slug: string;
  sku: string;
  barcode: string;
  description: string | null;
  qty: number;
  securityStock: number;
  featured: boolean;
  isVisible: boolean;
  oldPrice: number | null;
  price: number;
  cost: number;
  type: 'deliverable' | 'downloadable' | null;
  backorder: boolean;
  requiresShipping: boolean;
  publishedAt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  /** weight/height/width/depth/volume value+unit pairs (documented). */
  weightValue: number | null;
  weightUnit: string | null; // Resolved (pinned source, docs/todo-verify-resolution.md): unit vocabulary UNVERIFIED.
  heightValue: number | null;
  heightUnit: string | null; // Resolved (pinned source, docs/todo-verify-resolution.md): unit vocabulary UNVERIFIED.
  widthValue: number | null;
  widthUnit: string | null; // Resolved (pinned source, docs/todo-verify-resolution.md): unit vocabulary UNVERIFIED.
  depthValue: number | null;
  depthUnit: string | null; // Resolved (pinned source, docs/todo-verify-resolution.md): unit vocabulary UNVERIFIED.
  volumeValue: number | null;
  volumeUnit: string | null; // Resolved (pinned source, docs/todo-verify-resolution.md): unit vocabulary UNVERIFIED.
  /** belongsToMany ProductCategory via `product_category_product`; owner side. */
  categoryIds: string[];
  /** Media-library images as bundled placeholder paths/URLs only (MOCK §7). */
  images: string[];
}

export interface Customer extends SoftDeletable {
  name: string;
  email: string;
  photo: string | null;
  phone: string;
  birthday: string | null;
  /** morphToMany Address via `addressables`; owner side. */
  addressIds: string[];
}

export interface Order extends SoftDeletable {
  customerId: string | null;
  number: string;
  totalPrice: number;
  status: OrderStatus;
  shippingPrice: number;
  shippingMethod: string;
  notes: string | null;
}

export interface OrderItem extends BaseRecord {
  orderId: string | null;
  productId: string;
  qty: number;
  unitPrice: number;
  sort: number;
}

export interface OrderAddress extends BaseRecord {
  /** morphTo addressable — in practice the owning Order (morphOne `address`). */
  addressableType: 'Order';
  addressableId: string;
  country: CountryCode;
  street: string;
  city: string;
  state: string;
  zip: string;
}

export interface Payment extends BaseRecord {
  orderId: string;
  reference: string;
  provider: PaymentProvider;
  method: PaymentMethod;
  amount: number;
  currency: CurrencyCode;
}

export interface Address extends BaseRecord {
  country: CountryCode | null;
  street: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  // `fullAddress` ("street, zip city") is a generated column — derived in
  // selectors.ts, never stored.
}

/* ------------------------------------------------------------------ */
/* Blog                                                                */
/* ------------------------------------------------------------------ */

export interface Author extends BaseRecord {
  name: string;
  email: string;
  photo: string | null;
  bio: string | null;
  githubHandle: string | null;
  twitterHandle: string | null;
}

export interface PostCategory extends BaseRecord {
  name: string;
  slug: string;
  description: string | null;
  isVisible: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
}

export interface Post extends BaseRecord {
  authorId: string;
  postCategoryId: string;
  title: string;
  slug: string;
  content: string;
  /** Published/Draft is derived from this date; there is no status column. */
  publishedAt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  /** Spatie tags (`tags`/`taggables` pivot) flattened to names. */
  tags: string[]; // Resolved (pinned source, docs/todo-verify-resolution.md): tag record shape UNVERIFIED; names only.
  /** Media-library image as bundled placeholder path/URL only (MOCK §7). */
  image: string | null;
}

export interface Comment extends BaseRecord {
  customerId: string | null;
  commentableType: 'Product' | 'Post';
  commentableId: string;
  title: string | null;
  content: string | null;
  isVisible: boolean;
}

/* ------------------------------------------------------------------ */
/* HR / Projects                                                       */
/* ------------------------------------------------------------------ */

export interface Department extends BaseRecord {
  parentId: string | null;
  name: string;
  slug: string;
  description: string | null;
  budget: number;
  headcountLimit: number;
  color: string;
  isActive: boolean;
}

export interface Employee extends SoftDeletable {
  departmentId: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  hireDate: string;
  jobTitle: string;
  employmentType: EmploymentType;
  salary: number;
  hourlyRate: number;
  teamColor: string;
  skills: string[];
  metadata: Record<string, unknown>;
  isActive: boolean;
}

export interface LeaveRequest extends BaseRecord {
  employeeId: string;
  approverId: string | null;
  type: LeaveType;
  status: LeaveStatus;
  startDate: string;
  endDate: string;
  startTime: string | null;
  endTime: string | null;
  daysRequested: number;
  reason: string | null;
  reviewerNotes: string | null;
  reviewedAt: string | null;
}

export interface Project extends SoftDeletable {
  departmentId: string;
  name: string;
  slug: string;
  description: string | null;
  color: string;
  status: ProjectStatus;
  priority: TaskPriority;
  budget: number;
  spent: number;
  estimatedHours: number;
  actualHours: number;
  startDate: string;
  endDate: string;
  /** Builder blocks (json). Block shapes are form-schema concerns. */
  plan: unknown[]; // Resolved (pinned source, docs/todo-verify-resolution.md): builder block types UNVERIFIED in state specs.
  // `progress` is derived, not a column — see selectors.ts.
}

export interface Task extends BaseRecord {
  projectId: string;
  assignedTo: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  estimatedHours: number;
  actualHours: number;
  dueDate: string | null;
  completedAt: string | null;
  labels: string[];
  sort: number;
}

export interface Timesheet extends BaseRecord {
  employeeId: string;
  taskId: string | null;
  projectId: string;
  date: string;
  hours: number;
  minutes: number;
  description: string | null;
  isBillable: boolean;
  hourlyRate: number;
  totalCost: number;
}

export interface Expense extends BaseRecord {
  employeeId: string;
  projectId: string | null;
  expenseNumber: string;
  status: ExpenseStatus;
  category: ExpenseCategory;
  description: string | null;
  totalAmount: number;
  currency: CurrencyCode;
  submittedAt: string | null;
  approvedAt: string | null;
  approvedBy: string | null;
  receiptPath: string | null;
  notes: string | null;
}

export interface ExpenseLine extends BaseRecord {
  expenseId: string;
  description: string;
  /** amount = quantity x unitPrice (reactive in the demo form). */
  amount: number;
  quantity: number;
  unitPrice: number;
  date: string;
}

/* ------------------------------------------------------------------ */
/* Database notifications (support table, separate envelope slice)     */
/* ------------------------------------------------------------------ */

/**
 * Laravel `notifications` table: uuid, type, notifiable morph, data json,
 * read_at. MOCK_DATA_STRATEGY.md §2 flattens this to the shape below;
 * `status`/`actions` come from that table. Resolved (pinned source, docs/todo-verify-resolution.md): exact `data` json
 * shape UNVERIFIED — title/body/status/actions are the documented flattening.
 */
export interface DatabaseNotification extends BaseRecord {
  userId: string;
  title: string;
  body: string | null;
  status: string | null;
  actions: unknown[] | null;
  readAt: string | null;
}

/* ------------------------------------------------------------------ */
/* Collections                                                         */
/* ------------------------------------------------------------------ */

/** The 23 demo models as normalised collections. */
export interface EntityMap {
  users: User;
  teams: Team;
  brands: Brand;
  productCategories: ProductCategory;
  products: Product;
  customers: Customer;
  orders: Order;
  orderItems: OrderItem;
  orderAddresses: OrderAddress;
  payments: Payment;
  addresses: Address;
  authors: Author;
  postCategories: PostCategory;
  posts: Post;
  comments: Comment;
  departments: Department;
  employees: Employee;
  leaveRequests: LeaveRequest;
  projects: Project;
  tasks: Task;
  timesheets: Timesheet;
  expenses: Expense;
  expenseLines: ExpenseLine;
}

export type CollectionName = keyof EntityMap;
export type EntityOf<K extends CollectionName> = EntityMap[K];

export const COLLECTION_NAMES = [
  'users',
  'teams',
  'brands',
  'productCategories',
  'products',
  'customers',
  'orders',
  'orderItems',
  'orderAddresses',
  'payments',
  'addresses',
  'authors',
  'postCategories',
  'posts',
  'comments',
  'departments',
  'employees',
  'leaveRequests',
  'projects',
  'tasks',
  'timesheets',
  'expenses',
  'expenseLines',
] as const satisfies readonly CollectionName[];

/** Exactly four soft-deletable models (DEMO_RELATIONSHIPS.md §1). */
export const SOFT_DELETABLE = ['customers', 'orders', 'employees', 'projects'] as const;
export type SoftDeletableCollection = (typeof SOFT_DELETABLE)[number];

export function isSoftDeletable(name: CollectionName): name is SoftDeletableCollection {
  return (SOFT_DELETABLE as readonly string[]).includes(name);
}

export type Entities = { [K in CollectionName]: Record<string, EntityMap[K]> };

export type SeedProfile = 'demo' | 'minimal';
export type ThemePreference = 'light' | 'dark' | 'system';
export type PanelId = 'admin' | 'app';

export interface Session {
  userId: string | null;
  panel: PanelId;
  tenantId: string | null;
}

export interface TablePreferences {
  columnVisibility?: Record<string, boolean>;
  columnOrder?: string[];
  pageSize?: number;
}

export interface Preferences {
  theme: ThemePreference;
  sidebarCollapsed: boolean;
  tables: Record<string, TablePreferences>;
}

/** Versioned storage envelope — LOCALSTORAGE_CONTRACT.md §2. */
export interface StorageEnvelope {
  schemaVersion: number;
  seededAt: string;
  seedProfile: SeedProfile;
  appVersion: string;
  session: Session;
  preferences: Preferences;
  entities: Entities;
  databaseNotifications: Record<string, DatabaseNotification>;
}

/** In-memory app state is the envelope itself (single source of truth). */
export type AppState = StorageEnvelope;
