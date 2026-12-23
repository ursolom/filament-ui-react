/**
 * The demo's 12 enums — DEMO_DATA_MODELS.md §2 (VERIFIED — SOURCE CONFIRMED).
 * Single shared map consumed by badges, ToggleButtons, SelectFilters and
 * chart series; never re-declare per screen (MOCK_DATA_STRATEGY.md §5).
 *
 * `icon` is the Heroicon component *name* (solid variants in the demo).
 * State stays DOM/icon-library free: the UI layer maps names to components.
 * CountryCode, CurrencyCode and PaymentMethod are label-only (no colour/icon).
 */

export type FilamentColor = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'gray';

export interface EnumOption<V extends string = string> {
  value: V;
  label: string;
  color?: FilamentColor;
  /** Heroicon name, e.g. 'Sparkles'. Absent for label-only enums. */
  icon?: string;
}

export type OrderStatus = 'new' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type ExpenseStatus = 'draft' | 'submitted' | 'approved' | 'rejected' | 'reimbursed';
export type ExpenseCategory = 'travel' | 'meals' | 'supplies' | 'equipment' | 'software' | 'other';
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'taken' | 'cancelled';
export type LeaveType = 'annual' | 'sick' | 'personal' | 'unpaid' | 'parental';
export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed' | 'cancelled';
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'completed' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type EmploymentType = 'full_time' | 'part_time' | 'contractor' | 'intern';
export type PaymentMethod = 'credit_card' | 'bank_transfer' | 'paypal' | 'apple_pay' | 'google_pay';
export type CountryCode = 'us' | 'gb' | 'de' | 'fr' | 'ca' | 'au' | 'nl' | 'br' | 'jp' | 'in';
export type CurrencyCode = 'usd' | 'eur' | 'gbp' | 'cad' | 'aud' | 'jpy' | 'brl' | 'inr';

/**
 * Not one of the 12 enums: DEMO_DATA_MODELS.md documents provider values
 * `stripe` / `paypal` in the UI. MOCK_DATA_STRATEGY.md §5 marks the full
 * provider list UNVERIFIED — Resolved (pinned source) against demo source.
 */
export type PaymentProvider = 'stripe' | 'paypal';

export const ORDER_STATUS: EnumOption<OrderStatus>[] = [
  { value: 'new', label: 'New', color: 'info', icon: 'Sparkles' },
  { value: 'processing', label: 'Processing', color: 'warning', icon: 'ArrowPath' },
  { value: 'shipped', label: 'Shipped', color: 'success', icon: 'Truck' },
  { value: 'delivered', label: 'Delivered', color: 'success', icon: 'CheckBadge' },
  { value: 'cancelled', label: 'Cancelled', color: 'danger', icon: 'XCircle' },
];

export const EXPENSE_STATUS: EnumOption<ExpenseStatus>[] = [
  { value: 'draft', label: 'Draft', color: 'gray', icon: 'Pencil' },
  { value: 'submitted', label: 'Submitted', color: 'info', icon: 'PaperAirplane' },
  { value: 'approved', label: 'Approved', color: 'success', icon: 'Check' },
  { value: 'rejected', label: 'Rejected', color: 'danger', icon: 'XMark' },
  { value: 'reimbursed', label: 'Reimbursed', color: 'primary', icon: 'Banknotes' },
];

export const EXPENSE_CATEGORY: EnumOption<ExpenseCategory>[] = [
  { value: 'travel', label: 'Travel', color: 'info', icon: 'GlobeAlt' },
  { value: 'meals', label: 'Meals', color: 'success', icon: 'Cake' },
  { value: 'supplies', label: 'Supplies', color: 'warning', icon: 'ShoppingCart' },
  { value: 'equipment', label: 'Equipment', color: 'primary', icon: 'WrenchScrewdriver' },
  { value: 'software', label: 'Software', color: 'gray', icon: 'ComputerDesktop' },
  { value: 'other', label: 'Other', color: 'gray', icon: 'EllipsisHorizontal' },
];

export const LEAVE_STATUS: EnumOption<LeaveStatus>[] = [
  { value: 'pending', label: 'Pending', color: 'warning', icon: 'Clock' },
  { value: 'approved', label: 'Approved', color: 'success', icon: 'Check' },
  { value: 'rejected', label: 'Rejected', color: 'danger', icon: 'XMark' },
  { value: 'taken', label: 'Taken', color: 'info', icon: 'CheckBadge' },
  { value: 'cancelled', label: 'Cancelled', color: 'gray', icon: 'XCircle' },
];

export const LEAVE_TYPE: EnumOption<LeaveType>[] = [
  { value: 'annual', label: 'Annual Leave', color: 'success', icon: 'Sun' },
  { value: 'sick', label: 'Sick Leave', color: 'danger', icon: 'Heart' },
  { value: 'personal', label: 'Personal Leave', color: 'info', icon: 'User' },
  { value: 'unpaid', label: 'Unpaid Leave', color: 'warning', icon: 'Banknotes' },
  { value: 'parental', label: 'Parental Leave', color: 'primary', icon: 'Gift' },
];

export const PROJECT_STATUS: EnumOption<ProjectStatus>[] = [
  { value: 'planning', label: 'Planning', color: 'gray', icon: 'PencilSquare' },
  { value: 'active', label: 'Active', color: 'success', icon: 'Play' },
  { value: 'on_hold', label: 'On Hold', color: 'warning', icon: 'Pause' },
  { value: 'completed', label: 'Completed', color: 'info', icon: 'CheckCircle' },
  { value: 'cancelled', label: 'Cancelled', color: 'danger', icon: 'XMark' },
];

export const TASK_STATUS: EnumOption<TaskStatus>[] = [
  { value: 'backlog', label: 'Backlog', color: 'gray', icon: 'InboxStack' },
  { value: 'todo', label: 'To Do', color: 'info', icon: 'QueueList' },
  { value: 'in_progress', label: 'In Progress', color: 'warning', icon: 'ArrowPath' },
  { value: 'in_review', label: 'In Review', color: 'primary', icon: 'Eye' },
  { value: 'completed', label: 'Completed', color: 'success', icon: 'CheckCircle' },
  { value: 'cancelled', label: 'Cancelled', color: 'danger', icon: 'XCircle' },
];

export const TASK_PRIORITY: EnumOption<TaskPriority>[] = [
  { value: 'low', label: 'Low', color: 'gray', icon: 'ChevronDown' },
  { value: 'medium', label: 'Medium', color: 'info', icon: 'Minus' },
  { value: 'high', label: 'High', color: 'warning', icon: 'ChevronUp' },
  { value: 'critical', label: 'Critical', color: 'danger', icon: 'Fire' },
];

export const EMPLOYMENT_TYPE: EnumOption<EmploymentType>[] = [
  { value: 'full_time', label: 'Full Time', color: 'success', icon: 'UserGroup' },
  { value: 'part_time', label: 'Part Time', color: 'info', icon: 'Clock' },
  { value: 'contractor', label: 'Contractor', color: 'warning', icon: 'Briefcase' },
  { value: 'intern', label: 'Intern', color: 'gray', icon: 'AcademicCap' },
];

export const PAYMENT_METHOD: EnumOption<PaymentMethod>[] = [
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'paypal', label: 'PayPal' },
  { value: 'apple_pay', label: 'Apple Pay' },
  { value: 'google_pay', label: 'Google Pay' },
];

export const COUNTRY_CODE: EnumOption<CountryCode>[] = [
  { value: 'us', label: 'United States' },
  { value: 'gb', label: 'United Kingdom' },
  { value: 'de', label: 'Germany' },
  { value: 'fr', label: 'France' },
  { value: 'ca', label: 'Canada' },
  { value: 'au', label: 'Australia' },
  { value: 'nl', label: 'Netherlands' },
  { value: 'br', label: 'Brazil' },
  { value: 'jp', label: 'Japan' },
  { value: 'in', label: 'India' },
];

export const CURRENCY_CODE: EnumOption<CurrencyCode>[] = [
  { value: 'usd', label: 'US Dollar' },
  { value: 'eur', label: 'Euro' },
  { value: 'gbp', label: 'British Pound' },
  { value: 'cad', label: 'Canadian Dollar' },
  { value: 'aud', label: 'Australian Dollar' },
  { value: 'jpy', label: 'Japanese Yen' },
  { value: 'brl', label: 'Brazilian Real' },
  { value: 'inr', label: 'Indian Rupee' },
];

/** All 12 enums by name, for validation and generic filter UIs. */
export const ENUMS = {
  OrderStatus: ORDER_STATUS,
  ExpenseStatus: EXPENSE_STATUS,
  ExpenseCategory: EXPENSE_CATEGORY,
  LeaveStatus: LEAVE_STATUS,
  LeaveType: LEAVE_TYPE,
  ProjectStatus: PROJECT_STATUS,
  TaskStatus: TASK_STATUS,
  TaskPriority: TASK_PRIORITY,
  EmploymentType: EMPLOYMENT_TYPE,
  PaymentMethod: PAYMENT_METHOD,
  CountryCode: COUNTRY_CODE,
  CurrencyCode: CURRENCY_CODE,
} as const;

export type EnumName = keyof typeof ENUMS;

export function enumOption<V extends string>(
  options: readonly EnumOption<V>[],
  value: V | null | undefined,
): EnumOption<V> | undefined {
  return options.find((o) => o.value === value);
}

export function enumLabel<V extends string>(
  options: readonly EnumOption<V>[],
  value: V | null | undefined,
): string {
  return enumOption(options, value)?.label ?? (value ?? '');
}

export function isEnumValue<V extends string>(
  options: readonly EnumOption<V>[],
  value: unknown,
): value is V {
  return typeof value === 'string' && options.some((o) => o.value === value);
}
