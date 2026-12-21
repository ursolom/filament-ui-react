/**
 * Table filters — TABLE-FILTER-001..007
 *
 * Spec: 03-components/table-filters/{filter,select-filter,multi-select-filter,
 * ternary-filter,trashed-filter,query-builder,indicator}.md
 * - TABLE-FILTER-001 Filter: custom form schema + query callback; toggle /
 *   checkbox shortcuts; active state surfaces as indicator badge(s) + count.
 * - TABLE-FILTER-002 SelectFilter: single = equality, multiple = whereIn;
 *   searchable; active count = selected count (multiple) or 1.
 * - TABLE-FILTER-003 MultiSelectFilter: deprecated alias of SelectFilter
 *   multiple() — rendered here via forms MultiSelect (itself deprecated).
 * - TABLE-FILTER-004 TernaryFilter: select with placeholder (all) +
 *   trueLabel/falseLabel; blank = no constraint.
 * - TABLE-FILTER-005 TrashedFilter: TernaryFilter preset; blank → without
 *   trashed, true → with trashed, false → only trashed; indicator only when
 *   with/only trashed is selected.
 * - TABLE-FILTER-006 QueryBuilder: rule-tree state (constraint picker,
 *   operator select, value field per operator, add-rule / add-group, remove
 *   rule); summaries feed indicators. Verified operators (spec §1): text
 *   contains/equals/starts/ends-with; number equals/min/max; date
 *   is/before/after/month/year; boolean is-true; select is; relationship
 *   is-related-to/empty/min/max/equals.
 * - TABLE-FILTER-007 Indicator: badge chip with optional remove (×) wired to
 *   clear one filter field (or one value of it); removing re-queries.
 *
 * VERIFIED — SOURCE CONFIRMED (spec §5):
 * - Filters container `grid gap-y-4` (16px); field metrics from forms package.
 * - Colors are semantic tokens only; dark: variants on every surface.
 *
 * INFERRED / TODO-VERIFY:
 * - QueryBuilder exact spacing: spec §5 row 2 marks pixel values
 *   UNVERIFIED — REQUIRES SOURCE INSPECTION (query-builder package CSS).
 *   Spacing below reuses forms metrics (gap-2/gap-3, p-3) until verified.
 * - Operators beyond spec §1's verified list are implemented because the
 *   React contract requires them, but their exact Filament names/labels are
 *   TODO-VERIFY: text isEmpty/isNotEmpty, number !=/>/</>=/<= (spec verifies
 *   equals/min/max only), boolean isFalse (spec verifies is-true only),
 *   select isNot (spec verifies is only). Relationship constraints and
 *   number relationship aggregates are not in QueryConstraintDef — TODO.
 * - Exact lang wording TODO-VERIFY (spec cites lang keys, not strings):
 *   ternary placeholder/Yes/No defaults, trashed option labels, query
 *   builder operator labels and and/or labels.
 * - Client-side predicate semantics where SQL differs TODO-VERIFY: text
 *   matching is case-insensitive here; select isNot includes null records;
 *   incomplete query-builder rules (no value yet) pass through instead of
 *   excluding everything while the rule is being built.
 * - QueryBuilder maxRules()/maxNestingDepth() defaults unverified; nesting
 *   is capped at depth 5 here as a UI guard only.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides
 * (Blue/Albert Sans). Icons via primitives Icon/IconButton (Heroicons) only.
 * Tokens only, no hard-coded hex. Enabled clickables show cursor-pointer
 * (Button/IconButton primitives carry the cursor contract).
 */

import type { ReactNode } from 'react';
import { DatePicker } from '../forms/DatePicker';
import { MultiSelect } from '../forms/MultiSelect';
import { Select } from '../forms/Select';
import { TextInput } from '../forms/TextInput';
import { ToggleButtons } from '../forms/ToggleButtons';
import { Button } from '../primitives/Button';
import { IconButton } from '../primitives/IconButton';
import {
  getPathValue,
  type FilterDef,
  type FilterIndicator,
  type FilterState,
  type FilterValue,
  type QueryConstraintDef,
  type QueryRule,
} from './types';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

/** Humanize a filter/constraint name the way field labels are derived. */
function humanize(name: string): string {
  const words = name.replace(/[._-]+/g, ' ').trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : name;
}

function filterLabel<Row>(def: FilterDef<Row>): string {
  return def.label ?? humanize(def.name);
}

/**
 * Inactive = no constraint (TABLE-FILTER-004 blank, TABLE-FILTER-002 no
 * selection). `false` and `0` are real values (ternary false, custom
 * toggle), so they count as active.
 */
function isEmptyValue(value: FilterValue): boolean {
  if (value === undefined || value === null || value === '') return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

/** Option values are strings; record values may be number/boolean. */
function scalarEquals(recordValue: unknown, filterValue: unknown): boolean {
  if (recordValue === null || recordValue === undefined) return false;
  return String(recordValue) === String(filterValue);
}

function optionLabel(
  options: { value: string; label: string }[] | undefined,
  value: unknown,
): string {
  const match = options?.find((option) => option.value === String(value));
  return match ? match.label : String(value);
}

/* ------------------------------------------------------------------ */
/* TABLE-FILTER-005 trashed value normalization                        */
/* ------------------------------------------------------------------ */

type TrashedValue = 'without' | 'with' | 'only';

/** Spec §8: blank → withoutTrashed, true → withTrashed, false → onlyTrashed. */
function normalizeTrashed(value: FilterValue): TrashedValue {
  if (value === 'with' || value === true) return 'with';
  if (value === 'only' || value === false) return 'only';
  return 'without';
}

// TODO-VERIFY exact wording: labels come from
// `filament-tables::table.filters.trashed.*` lang (spec §5), strings not quoted.
const TRASHED_OPTIONS: { value: TrashedValue; label: string }[] = [
  { value: 'without', label: 'Without trashed records' },
  { value: 'with', label: 'With trashed records' },
  { value: 'only', label: 'Only trashed records' },
];

/* ------------------------------------------------------------------ */
/* TABLE-FILTER-006 query-builder evaluation                           */
/* ------------------------------------------------------------------ */

type ConstraintRule = Extract<QueryRule, { type: 'constraint' }>;
type GroupRule = Extract<QueryRule, { type: 'group' }>;

/** Operators offered per constraint type in the builder UI. */
const OPERATORS_BY_TYPE: Record<
  QueryConstraintDef['type'],
  { value: string; label: string }[]
> = {
  // TODO-VERIFY labels + isEmpty/isNotEmpty (not in spec §1 verified list).
  text: [
    { value: 'contains', label: 'contains' },
    { value: 'equals', label: 'equals' },
    { value: 'startsWith', label: 'starts with' },
    { value: 'endsWith', label: 'ends with' },
    { value: 'isEmpty', label: 'is empty' },
    { value: 'isNotEmpty', label: 'is not empty' },
  ],
  // Spec verifies equals/min/max; comparison operators TODO-VERIFY.
  number: [
    { value: '=', label: 'is equal to' },
    { value: '!=', label: 'is not equal to' },
    { value: '>', label: 'is greater than' },
    { value: '>=', label: 'is at least' },
    { value: '<', label: 'is less than' },
    { value: '<=', label: 'is at most' },
  ],
  // Spec verifies is-true; isFalse TODO-VERIFY.
  boolean: [
    { value: 'isTrue', label: 'is true' },
    { value: 'isFalse', label: 'is false' },
  ],
  date: [
    { value: 'before', label: 'is before' },
    { value: 'after', label: 'is after' },
    { value: 'on', label: 'is on' },
  ],
  // Spec verifies is; isNot TODO-VERIFY.
  select: [
    { value: 'is', label: 'is' },
    { value: 'isNot', label: 'is not' },
  ],
};

/** Operators that need no value input. */
const VALUELESS_OPERATORS = new Set(['isEmpty', 'isNotEmpty', 'isTrue', 'isFalse']);

/** Accept spec spellings (starts-with, is-true, min/max, …) as aliases. */
function normalizeOperator(operator: string): string {
  const aliases: Record<string, string> = {
    'starts-with': 'startsWith',
    starts_with: 'startsWith',
    'ends-with': 'endsWith',
    ends_with: 'endsWith',
    'is-empty': 'isEmpty',
    empty: 'isEmpty',
    'is-not-empty': 'isNotEmpty',
    'is-true': 'isTrue',
    'is-false': 'isFalse',
    'is-not': 'isNot',
    equals: '=',
    '==': '=',
    min: '>=',
    max: '<=',
  };
  return aliases[operator] ?? operator;
}

function isCompleteRule(rule: QueryRule): boolean {
  if (rule.type === 'group') return rule.rules.some(isCompleteRule);
  const operator = normalizeOperator(rule.operator);
  if (VALUELESS_OPERATORS.has(operator)) return true;
  return !isEmptyValue(rule.value);
}

/** Root value may be a group, a single constraint, or a bare rule list. */
function normalizeRuleTree(value: FilterValue): GroupRule {
  if (Array.isArray(value)) {
    return { type: 'group', boolean: 'and', rules: value as QueryRule[] };
  }
  if (value && typeof value === 'object') {
    const rule = value as QueryRule;
    if (rule.type === 'group') return rule;
    if (rule.type === 'constraint') {
      return { type: 'group', boolean: 'and', rules: [rule] };
    }
  }
  return { type: 'group', boolean: 'and', rules: [] };
}

function toDatePart(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) return null;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function evaluateConstraint<Row>(
  record: Row,
  rule: ConstraintRule,
  constraints: QueryConstraintDef[] | undefined,
): boolean {
  const constraint = constraints?.find((c) => c.name === rule.field);
  const recordValue = getPathValue(record, rule.field);
  const operator = normalizeOperator(rule.operator);

  // Incomplete rule (still being built) imposes no constraint.
  if (!VALUELESS_OPERATORS.has(operator) && isEmptyValue(rule.value)) return true;

  switch (operator) {
    case 'isEmpty':
      return recordValue === null || recordValue === undefined || recordValue === '';
    case 'isNotEmpty':
      return !(recordValue === null || recordValue === undefined || recordValue === '');
    case 'isTrue':
      return recordValue === true || recordValue === 1 || recordValue === 'true';
    case 'isFalse':
      return recordValue === false || recordValue === 0 || recordValue === 'false';
    default:
      break;
  }

  const type = constraint?.type;

  if (type === 'number' || ['=', '!=', '>', '>=', '<', '<='].includes(operator)) {
    // Text/select equality also arrives as '='; only treat as numeric when
    // the constraint is numeric or a comparison operator is used.
    if (type === 'number' || operator !== '=') {
      const left = Number(recordValue);
      const right = Number(rule.value);
      if (recordValue === null || recordValue === undefined || Number.isNaN(left) || Number.isNaN(right)) {
        return false;
      }
      switch (operator) {
        case '=': return left === right;
        case '!=': return left !== right;
        case '>': return left > right;
        case '>=': return left >= right;
        case '<': return left < right;
        case '<=': return left <= right;
        default: return true;
      }
    }
  }

  if (type === 'date' || ['before', 'after', 'on', 'month', 'year'].includes(operator)) {
    const recordDay = toDatePart(recordValue);
    if (!recordDay) return false;
    // Spec-verified date month/year operators (not offered in the UI list).
    if (operator === 'month') return Number(recordDay.slice(5, 7)) === Number(rule.value);
    if (operator === 'year') return Number(recordDay.slice(0, 4)) === Number(rule.value);
    const valueDay = toDatePart(rule.value);
    if (!valueDay) return true;
    if (operator === 'before') return recordDay < valueDay;
    if (operator === 'after') return recordDay > valueDay;
    // 'on' and the spec's date 'is' both mean same calendar day.
    return recordDay === valueDay;
  }

  if (type === 'select' || operator === 'is' || operator === 'isNot') {
    const equal = scalarEquals(recordValue, rule.value);
    // TODO-VERIFY: isNot includes null records here (SQL != would not).
    return operator === 'isNot' ? !equal : equal;
  }

  // Text operators; case-insensitive like a typical `like` collation
  // (TODO-VERIFY against the original query semantics).
  const haystack = recordValue === null || recordValue === undefined ? '' : String(recordValue);
  const needle = String(rule.value ?? '');
  const left = haystack.toLowerCase();
  const right = needle.toLowerCase();
  switch (operator) {
    case 'contains': return left.includes(right);
    case '=': return left === right;
    case 'startsWith': return left.startsWith(right);
    case 'endsWith': return left.endsWith(right);
    default:
      // Unknown operator: TODO-VERIFY — pass through rather than hide rows.
      return true;
  }
}

function evaluateRule<Row>(
  record: Row,
  rule: QueryRule,
  constraints: QueryConstraintDef[] | undefined,
): boolean {
  if (rule.type === 'constraint') return evaluateConstraint(record, rule, constraints);
  const complete = rule.rules.filter(isCompleteRule);
  if (complete.length === 0) return true;
  return rule.boolean === 'or'
    ? complete.some((child) => evaluateRule(record, child, constraints))
    : complete.every((child) => evaluateRule(record, child, constraints));
}

/* ------------------------------------------------------------------ */
/* applyFilters                                                        */
/* ------------------------------------------------------------------ */

function matchesFilter<Row>(record: Row, def: FilterDef<Row>, value: FilterValue): boolean {
  const kind = def.kind ?? 'filter';
  const attribute = def.attribute ?? def.name;

  // TABLE-FILTER-001 custom query callback wins over the default predicate.
  // Inactive values still pass through without calling it.
  if (def.apply) {
    if (isEmptyValue(value)) return true;
    return def.apply(record, value);
  }

  switch (kind) {
    case 'select': {
      // TABLE-FILTER-002: equality; array value (multiple) = whereIn.
      if (isEmptyValue(value)) return true;
      const recordValue = getPathValue(record, attribute);
      return Array.isArray(value)
        ? value.some((entry) => scalarEquals(recordValue, entry))
        : scalarEquals(recordValue, value);
    }
    case 'multi-select': {
      // TABLE-FILTER-003: whereIn.
      if (isEmptyValue(value)) return true;
      const values = Array.isArray(value) ? value : [value];
      const recordValue = getPathValue(record, attribute);
      return values.some((entry) => scalarEquals(recordValue, entry));
    }
    case 'ternary': {
      // TABLE-FILTER-004: blank/null = all; true/false boolean constraint.
      if (value === null || value === undefined || value === '') return true;
      const wanted = value === true || value === 'true' || value === 1;
      const recordValue = getPathValue(record, attribute);
      const actual = recordValue === true || recordValue === 1 || recordValue === 'true';
      const actualFalse = recordValue === false || recordValue === 0 || recordValue === 'false';
      return wanted ? actual : actualFalse;
    }
    case 'trashed': {
      // TABLE-FILTER-005: blank is meaningful (without trashed), so this
      // kind never "passes through" — it always scopes deleted_at.
      const mode = normalizeTrashed(value);
      if (mode === 'with') return true;
      const deletedAt = getPathValue(record, 'deleted_at');
      const isTrashed = deletedAt !== null && deletedAt !== undefined && deletedAt !== '';
      return mode === 'only' ? isTrashed : !isTrashed;
    }
    case 'query-builder': {
      // TABLE-FILTER-006: evaluate the rule tree; empty tree passes.
      const tree = normalizeRuleTree(value);
      return evaluateRule(record, tree, def.constraints);
    }
    case 'filter':
    default:
      // Custom filter without apply(): nothing to constrain on.
      return true;
  }
}

/**
 * Client-side filter pipeline step (filters → search → … per TABLE-001 §8).
 * Inactive/empty values pass through, except trashed whose blank state is
 * the without-trashed scope (TABLE-FILTER-005 §8).
 */
export function applyFilters<Row>(
  records: Row[],
  filters: FilterDef<Row>[],
  state: FilterState,
): Row[] {
  if (filters.length === 0) return records;
  return records.filter((record) =>
    filters.every((def) => matchesFilter(record, def, state[def.name])),
  );
}

/* ------------------------------------------------------------------ */
/* Indicators (TABLE-FILTER-007) + active count                        */
/* ------------------------------------------------------------------ */

interface IndicatorEntry {
  label: string;
  clear: (state: FilterState) => FilterState;
}

function withoutKey(state: FilterState, name: string): FilterState {
  const next = { ...state };
  delete next[name];
  return next;
}

function operatorLabel(constraint: QueryConstraintDef | undefined, operator: string): string {
  const normalized = normalizeOperator(operator);
  const found = constraint
    ? OPERATORS_BY_TYPE[constraint.type].find((op) => op.value === normalized)
    : undefined;
  return found ? found.label : operator;
}

/** Rule summary text feeding indicators (TABLE-FILTER-006 getRuleSummaries). */
function summarizeRule(rule: QueryRule, constraints: QueryConstraintDef[] | undefined): string {
  if (rule.type === 'group') {
    const parts = rule.rules.filter(isCompleteRule).map((child) => summarizeRule(child, constraints));
    // TODO-VERIFY exact summary wording/joiner in the original.
    return `(${parts.join(` ${rule.boolean} `)})`;
  }
  const constraint = constraints?.find((c) => c.name === rule.field);
  const field = constraint?.label ?? humanize(rule.field);
  const operator = operatorLabel(constraint, rule.operator);
  if (VALUELESS_OPERATORS.has(normalizeOperator(rule.operator))) {
    return `${field} ${operator}`;
  }
  const value =
    constraint?.type === 'select'
      ? optionLabel(constraint.options, rule.value)
      : String(rule.value ?? '');
  return `${field} ${operator} ${value}`;
}

function indicatorEntries<Row>(filters: FilterDef<Row>[], state: FilterState): IndicatorEntry[] {
  const entries: IndicatorEntry[] = [];

  for (const def of filters) {
    const value = state[def.name];
    const kind = def.kind ?? 'filter';
    const label = filterLabel(def);
    const clearWhole = (current: FilterState) => withoutKey(current, def.name);

    // Custom indicator labels (TABLE-FILTER-001 indicateUsing).
    if (def.indicators && !isEmptyValue(value)) {
      for (const text of def.indicators(value)) {
        entries.push({ label: text, clear: clearWhole });
      }
      continue;
    }

    switch (kind) {
      case 'select': {
        if (isEmptyValue(value)) break;
        const values = Array.isArray(value) ? value : [value];
        for (const entry of values) {
          entries.push({
            label: `${label}: ${optionLabel(def.options, entry)}`,
            clear: Array.isArray(value)
              ? (current) => ({
                  ...current,
                  [def.name]: (value as unknown[]).filter((v) => v !== entry),
                })
              : clearWhole,
          });
        }
        break;
      }
      case 'multi-select': {
        if (isEmptyValue(value)) break;
        const values = Array.isArray(value) ? value : [value];
        for (const entry of values) {
          entries.push({
            label: `${label}: ${optionLabel(def.options, entry)}`,
            clear: (current) => ({
              ...current,
              [def.name]: values.filter((v) => v !== entry),
            }),
          });
        }
        break;
      }
      case 'ternary': {
        if (value === null || value === undefined || value === '') break;
        const wanted = value === true || value === 'true' || value === 1;
        // TODO-VERIFY default true/false wording (lang, not quoted in spec).
        const chosen = wanted ? (def.trueLabel ?? 'Yes') : (def.falseLabel ?? 'No');
        entries.push({ label: `${label}: ${chosen}`, clear: clearWhole });
        break;
      }
      case 'trashed': {
        // Indicator only when with/only trashed selected (spec §4).
        const mode = normalizeTrashed(value);
        if (mode === 'without') break;
        entries.push({
          label: optionLabel(TRASHED_OPTIONS, mode),
          clear: (current) => ({ ...current, [def.name]: 'without' }),
        });
        break;
      }
      case 'query-builder': {
        const tree = normalizeRuleTree(value);
        tree.rules.forEach((rule, index) => {
          if (!isCompleteRule(rule)) return;
          entries.push({
            label: summarizeRule(rule, def.constraints),
            clear: (current) => ({
              ...current,
              [def.name]: {
                ...tree,
                rules: tree.rules.filter((_, i) => i !== index),
              } satisfies GroupRule,
            }),
          });
        });
        break;
      }
      case 'filter':
      default: {
        if (isEmptyValue(value)) break;
        const scalar =
          typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
            ? `: ${String(value)}`
            : '';
        entries.push({ label: `${label}${scalar}`, clear: clearWhole });
        break;
      }
    }
  }

  return entries;
}

/**
 * Active-filter indicators (TABLE-FILTER-007): one per active filter/value;
 * onRemove clears that filter (or that single value) and re-queries via the
 * host's onChange with the next whole FilterState.
 */
export function filterIndicators<Row>(
  filters: FilterDef<Row>[],
  state: FilterState,
  onChange: (state: FilterState) => void,
): FilterIndicator[] {
  return indicatorEntries(filters, state).map((entry) => ({
    label: entry.label,
    onRemove: () => onChange(entry.clear(state)),
  }));
}

/**
 * Active-filter count for the trigger badge. Select multiple counts each
 * selected value (TABLE-FILTER-002 §8); other kinds count one per
 * indicator, so the badge always matches the indicator bar.
 * TODO-VERIFY QueryBuilder's original active-count rule.
 */
export function activeFilterCount<Row>(filters: FilterDef<Row>[], state: FilterState): number {
  return indicatorEntries(filters, state).length;
}

/* ------------------------------------------------------------------ */
/* FilterForm                                                          */
/* ------------------------------------------------------------------ */

export interface FilterFormProps<Row = Record<string, unknown>> {
  filters: FilterDef<Row>[];
  state: FilterState;
  onChange: (state: FilterState) => void;
  /**
   * Compact above-content panel (official demo query-builder):
   * hide the filter label and And/Or + Add-group chrome, leaving
   * just the rule rows and the Add-rule picker.
   */
  compact?: boolean;
}

/**
 * Filters form body (dropdown/modal/above-content chrome is the host's).
 * Container is `grid gap-y-4` per TABLE-FILTER-001 §5.
 */
export function FilterForm<Row>({ filters, state, onChange, compact = false }: FilterFormProps<Row>) {
  const setValue = (name: string, value: FilterValue) =>
    onChange({ ...state, [name]: value });

  return (
    <div className="grid gap-y-4">
      {filters.map((def) => (
        <FilterField
          key={def.name}
          def={def}
          value={state[def.name]}
          compact={compact}
          onChange={(value) => setValue(def.name, value)}
        />
      ))}
    </div>
  );
}

function FilterField<Row>({
  def,
  value,
  onChange,
  compact = false,
}: {
  def: FilterDef<Row>;
  value: FilterValue;
  onChange: (value: FilterValue) => void;
  compact?: boolean;
}) {
  const kind = def.kind ?? 'filter';
  const label = filterLabel(def);
  const searchable = def.searchable ?? true;

  switch (kind) {
    case 'select':
      // TABLE-FILTER-002: searchable Select; multiple() renders badges.
      return def.multiple ? (
        <MultiSelect
          name={def.name}
          label={label}
          searchable={searchable}
          clearable
          placeholder={def.placeholder}
          options={def.options ?? []}
          value={Array.isArray(value) ? (value as string[]) : []}
          onChange={(next) => onChange(next)}
        />
      ) : (
        <Select
          name={def.name}
          label={label}
          searchable={searchable}
          clearable
          placeholder={def.placeholder}
          options={def.options ?? []}
          value={
            typeof value === 'string' || typeof value === 'number' ? value : null
          }
          onChange={(next) => onChange(next)}
        />
      );

    case 'multi-select':
      // TABLE-FILTER-003: deprecated alias, identical to select multiple.
      return (
        <MultiSelect
          name={def.name}
          label={label}
          searchable={searchable}
          clearable
          placeholder={def.placeholder}
          options={def.options ?? []}
          value={Array.isArray(value) ? (value as string[]) : []}
          onChange={(next) => onChange(next)}
        />
      );

    case 'ternary': {
      // TABLE-FILTER-004: placeholder = all, then true/false labels.
      // TODO-VERIFY default placeholder/Yes/No wording (lang not quoted).
      const current =
        value === true || value === 'true' ? 'true'
        : value === false || value === 'false' ? 'false'
        : null;
      return (
        <Select
          name={def.name}
          label={label}
          clearable
          placeholder={def.placeholder ?? 'All'}
          options={[
            { value: 'true', label: def.trueLabel ?? 'Yes' },
            { value: 'false', label: def.falseLabel ?? 'No' },
          ]}
          value={current}
          onChange={(next) => onChange(next === null ? null : next === 'true')}
        />
      );
    }

    case 'trashed':
      // TABLE-FILTER-005: without/with/only preset of the ternary select.
      return (
        <Select
          name={def.name}
          label={label}
          placeholder={def.placeholder}
          options={TRASHED_OPTIONS}
          value={normalizeTrashed(value)}
          onChange={(next) => onChange(next ?? 'without')}
        />
      );

    case 'query-builder':
      return (
        <div className="grid gap-y-2">
          {!compact && (
            <span className="text-sm font-medium leading-6 text-gray-950 dark:text-white">
              {label}
            </span>
          )}
          <QueryGroupEditor
            def={def}
            group={normalizeRuleTree(value)}
            depth={0}
            compact={compact}
            onChange={(group) => onChange(group)}
          />
        </div>
      );

    case 'filter':
    default:
      // TABLE-FILTER-001: custom form schema supplied by the host.
      if (!def.renderForm) return null;
      return <>{def.renderForm({ value, onChange })}</>;
  }
}

/* ------------------------------------------------------------------ */
/* TABLE-FILTER-006 query-builder editor                               */
/* ------------------------------------------------------------------ */

// TODO-VERIFY maxNestingDepth() default; UI guard only.
const MAX_GROUP_DEPTH = 5;

function QueryGroupEditor<Row>({
  def,
  group,
  depth,
  onChange,
  onRemove,
  compact = false,
}: {
  def: FilterDef<Row>;
  group: GroupRule;
  depth: number;
  onChange: (group: GroupRule) => void;
  onRemove?: () => void;
  compact?: boolean;
}) {
  const constraints = def.constraints ?? [];

  const replaceRule = (index: number, rule: QueryRule) =>
    onChange({ ...group, rules: group.rules.map((r, i) => (i === index ? rule : r)) });
  const removeRule = (index: number) =>
    onChange({ ...group, rules: group.rules.filter((_, i) => i !== index) });
  const addConstraint = (field: string) => {
    const constraint = constraints.find((c) => c.name === field) ?? constraints[0];
    if (!constraint) return;
    const operator = OPERATORS_BY_TYPE[constraint.type][0]?.value ?? 'contains';
    onChange({
      ...group,
      rules: [...group.rules, { type: 'constraint', field: constraint.name, operator }],
    });
  };
  const addGroup = () =>
    onChange({
      ...group,
      rules: [...group.rules, { type: 'group', boolean: 'and', rules: [] }],
    });

  return (
    // TODO-VERIFY exact QueryBuilder spacing (spec §5 row 2 UNVERIFIED);
    // forms-metric spacing reused until the package CSS is inspected.
    <div className="grid gap-3 rounded-lg bg-white p-3 ring-1 ring-gray-950/10 dark:bg-white/5 dark:ring-white/20">
      {(!compact || onRemove) && (
      <div className="flex flex-wrap items-center gap-2">
        {/* TODO-VERIFY and/or wording (lang not quoted in spec). */}
        {!compact && (
        <ToggleButtons
          name={`${def.name}-boolean-${depth}`}
          label="Rule group logic"
          hiddenLabel
          grouped
          size="sm"
          options={[
            { value: 'and', label: 'And' },
            { value: 'or', label: 'Or' },
          ]}
          value={group.boolean}
          onChange={(next) =>
            onChange({ ...group, boolean: next === 'or' ? 'or' : 'and' })
          }
        />
        )}
        {onRemove ? (
          <IconButton
            icon="x-mark"
            label="Remove group"
            size="sm"
            className="ms-auto cursor-pointer"
            onClick={onRemove}
          />
        ) : null}
      </div>
      )}

      {group.rules.map((rule, index) =>
        rule.type === 'group' ? (
          <QueryGroupEditor
            key={index}
            def={def}
            group={rule}
            depth={depth + 1}
            compact={compact}
            onChange={(next) => replaceRule(index, next)}
            onRemove={() => removeRule(index)}
          />
        ) : (
          <QueryConstraintEditor
            key={index}
            def={def}
            rule={rule}
            onChange={(next) => replaceRule(index, next)}
            onRemove={() => removeRule(index)}
          />
        ),
      )}

      <div className="flex flex-wrap items-start gap-2">
        {/* Constraint picker dropdown (spec §4): choosing adds the rule. */}
        <div className="min-w-40">
          <Select
            name={`${def.name}-add-rule-${depth}`}
            label="Add rule"
            hiddenLabel
            placeholder="Add rule"
            options={constraints.map((c) => ({
              value: c.name,
              label: c.label ?? humanize(c.name),
            }))}
            value={null}
            onChange={(next) => {
              if (typeof next === 'string') addConstraint(next);
            }}
          />
        </div>
        {!compact && depth < MAX_GROUP_DEPTH ? (
          <Button color="gray" size="sm" icon="plus" className="cursor-pointer" onClick={addGroup}>
            Add group
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function QueryConstraintEditor<Row>({
  def,
  rule,
  onChange,
  onRemove,
}: {
  def: FilterDef<Row>;
  rule: ConstraintRule;
  onChange: (rule: ConstraintRule) => void;
  onRemove: () => void;
}) {
  const constraints = def.constraints ?? [];
  const constraint =
    constraints.find((c) => c.name === rule.field) ?? constraints[0];
  if (!constraint) return null;

  const operators = OPERATORS_BY_TYPE[constraint.type];
  const operator = normalizeOperator(rule.operator);
  const needsValue = !VALUELESS_OPERATORS.has(operator);

  const changeField = (field: string) => {
    const next = constraints.find((c) => c.name === field);
    if (!next) return;
    onChange({
      type: 'constraint',
      field: next.name,
      operator: OPERATORS_BY_TYPE[next.type][0]?.value ?? 'contains',
      value: undefined,
    });
  };

  let valueInput: ReactNode = null;
  if (needsValue) {
    if (constraint.type === 'select') {
      valueInput = (
        <Select
          name={`${def.name}-${rule.field}-value`}
          label="Value"
          hiddenLabel
          searchable
          clearable
          options={constraint.options ?? []}
          value={typeof rule.value === 'string' ? rule.value : null}
          onChange={(next) => onChange({ ...rule, value: next ?? undefined })}
        />
      );
    } else if (constraint.type === 'date') {
      valueInput = (
        <DatePicker
          name={`${def.name}-${rule.field}-value`}
          label="Value"
          hiddenLabel
          value={typeof rule.value === 'string' ? rule.value : null}
          onChange={(next) => onChange({ ...rule, value: next ?? undefined })}
        />
      );
    } else if (constraint.type === 'number') {
      valueInput = (
        <TextInput
          name={`${def.name}-${rule.field}-value`}
          label="Value"
          hiddenLabel
          type="number"
          value={typeof rule.value === 'number' || typeof rule.value === 'string' ? rule.value : null}
          onChange={(next) =>
            onChange({
              ...rule,
              value: next === null || next === '' ? undefined : Number(next),
            })
          }
        />
      );
    } else {
      valueInput = (
        <TextInput
          name={`${def.name}-${rule.field}-value`}
          label="Value"
          hiddenLabel
          value={typeof rule.value === 'string' ? rule.value : null}
          onChange={(next) =>
            onChange({ ...rule, value: next === null ? undefined : String(next) })
          }
        />
      );
    }
  }

  return (
    <div className="flex flex-wrap items-start gap-2">
      <div className="min-w-36 flex-1">
        <Select
          name={`${def.name}-field`}
          label="Field"
          hiddenLabel
          options={constraints.map((c) => ({
            value: c.name,
            label: c.label ?? humanize(c.name),
          }))}
          value={constraint.name}
          onChange={(next) => {
            if (typeof next === 'string') changeField(next);
          }}
        />
      </div>
      <div className="min-w-36 flex-1">
        <Select
          name={`${def.name}-${rule.field}-operator`}
          label="Operator"
          hiddenLabel
          options={operators}
          value={operators.some((op) => op.value === operator) ? operator : operators[0]?.value ?? null}
          onChange={(next) => {
            if (typeof next === 'string') {
              onChange({
                ...rule,
                operator: next,
                value: VALUELESS_OPERATORS.has(next) ? undefined : rule.value,
              });
            }
          }}
        />
      </div>
      {valueInput ? <div className="min-w-36 flex-1">{valueInput}</div> : null}
      <IconButton
        icon="x-mark"
        label="Remove rule"
        size="sm"
        className="cursor-pointer"
        onClick={onRemove}
      />
    </div>
  );
}
