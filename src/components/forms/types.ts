/**
 * Shared Form Field Types & Helpers — FIELD_OVERVIEW.md
 *
 * Source:
 * - packages/forms/src/Components/Field.php
 * - packages/forms/resources/views/components/field-wrapper.blade.php
 *
 * Provides BaseFieldProps, option normalization helpers, default label
 * derivation (getDefaultLabel), and accessibility id composition.
 */

import { createElement, useMemo, useRef, type ReactNode } from 'react';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';
import {
  SchemaContext,
  schemaFieldErrors,
  useSchema,
  type SchemaContextValue,
} from '../schemas/schema';
import type {
  SchemaComponentBaseProps,
  SchemaGet,
  SchemaState,
} from '../schemas/types';

export type FieldKey = string | number;

export interface FieldOption {
  value: FieldKey;
  label: string;
  description?: string;
  disabled?: boolean;
  icon?: IconName;
  color?: FilamentColor;
  tooltip?: string;
}

export interface FieldOptionGroup {
  label: string;
  options: FieldOption[];
}

export type FieldOptionsEntry = FieldOption | FieldOptionGroup;

export function isOptionGroup(entry: FieldOptionsEntry): entry is FieldOptionGroup {
  return 'options' in entry && Array.isArray(entry.options);
}

/**
 * Normalizes array of flat options or grouped options into a flat list.
 */
export function flattenOptions(entries: readonly FieldOptionsEntry[]): FieldOption[] {
  const flat: FieldOption[] = [];
  for (const entry of entries) {
    if (isOptionGroup(entry)) {
      flat.push(...entry.options);
    } else {
      flat.push(entry);
    }
  }
  return flat;
}

/**
 * Loose key equality, mirroring PHP/Filament where option keys and
 * state cross the wire as strings: a numeric option value 2 must
 * match a stored "2" (and vice versa), or edit forms render with
 * nothing selected. "01" still does not match 1.
 */
export function sameFieldKey(
  a: FieldKey | boolean | null | undefined,
  b: FieldKey | boolean | null | undefined,
): boolean {
  if (a === b) return true;
  if (a === null || a === undefined || b === null || b === undefined) return false;
  if (typeof a === 'boolean' || typeof b === 'boolean') return false;
  return String(a) === String(b);
}

/** API boolean coercion: 1/"1"/"true" are true; "false"/"0" are not
 *  (a bare truthiness check would render "false" as checked). */
export function toBooleanValue(value: unknown): boolean {
  return value === true || value === 1 || value === '1' || value === 'true';
}

/** Diacritic-insensitive search normalization (normalize-search-string.js). */
export function normalizeSearchText(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Deep clone for Repeater/Builder item data (plain JSON-shaped state). */
export function cloneItemData<T>(value: T): T {
  if (Array.isArray(value)) return value.map(cloneItemData) as T;
  if (value !== null && typeof value === 'object') {
    if (value instanceof Date) return new Date(value.getTime()) as T;
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      out[key] = cloneItemData(entry);
    }
    return out as T;
  }
  return value;
}

export type FieldError = string | string[] | null | undefined;

export interface FieldHintProps {
  /** Hint text shown at label row end (INFERRED exact placement per FIELD_OVERVIEW.md) */
  hint?: ReactNode;
  /** Optional icon paired with hint */
  hintIcon?: IconName;
  /** Tooltip title for hint icon */
  hintIconTooltip?: string;
  /** Semantic color for hint text/icon */
  hintColor?: FilamentColor;
  /** Action nodes rendered at the end of the hint row */
  hintActions?: ReactNode;
}

export interface FieldSlotsProps {
  aboveLabel?: ReactNode;
  belowLabel?: ReactNode;
  beforeLabel?: ReactNode;
  afterLabel?: ReactNode;
  aboveContent?: ReactNode;
  belowContent?: ReactNode;
  beforeContent?: ReactNode;
  afterContent?: ReactNode;
  aboveErrorMessage?: ReactNode;
  belowErrorMessage?: ReactNode;
}

export interface BaseFieldProps
  extends Omit<SchemaComponentBaseProps, 'children'>,
    FieldHintProps,
    FieldSlotsProps {
  /** Field name / state path (used for default label and id derivation) */
  name: string;
  /** Explicit label (defaults to derived label from name) */
  label?: ReactNode;
  /** Hide label visually (kept in DOM via fi-sr-only) */
  hiddenLabel?: boolean;
  /** Omit label element completely */
  disableLabel?: boolean;
  /** Horizontal 1/3 label, 2/3 content grid above sm breakpoint */
  inlineLabel?: boolean;
  /** Helper text rendered below content and above errors */
  helperText?: ReactNode;
  /** Validation required flag & visual mark */
  required?: boolean;
  /** Mark required visually without implying HTML required */
  markAsRequired?: boolean;
  /** Optional screen-reader description replacing visual asterisk when present */
  requiredDescription?: string;
  /** Disabled state (hides required mark per spec) */
  disabled?: boolean;
  /** Read-only state */
  readOnly?: boolean;
  /** Validation error string or list of strings */
  error?: FieldError;
  /** Render all error messages as a bulleted list instead of first error only */
  showAllValidationMessages?: boolean;
  /** Autofocus input on mount */
  autofocus?: boolean;
  /** Placeholder text where supported */
  placeholder?: string;
}

/**
 * Mirrors Filament Field::getDefaultLabel():
 * takes segment after last `.`, replaces kebab/underscore with spaces, ucfirst.
 */
export function resolveDefaultLabel(name: string): string {
  const afterDot = name.includes('.') ? name.slice(name.lastIndexOf('.') + 1) : name;
  const spaced = afterDot.replace(/[-_]+/g, ' ').trim();
  if (!spaced) return '';
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/**
 * Normalizes FieldError into a non-empty string array.
 */
export function resolveErrorList(error: FieldError): string[] {
  if (!error) return [];
  if (Array.isArray(error)) {
    return error.filter((msg) => typeof msg === 'string' && msg.trim().length > 0);
  }
  return error.trim().length > 0 ? [error] : [];
}

/**
 * Builds space-separated aria-describedby attribute matching Field::getAccessibilityAttributes().
 */
export function buildDescribedBy(ids: {
  helperId?: string;
  errorId?: string;
  requiredId?: string;
}): string | undefined {
  const parts = [ids.helperId, ids.errorId, ids.requiredId].filter(Boolean);
  return parts.length > 0 ? parts.join(' ') : undefined;
}

/**
 * Errors for a field: explicit `error` prop wins, otherwise validation
 * errors held in schema state (keyed by field name/path) — the same set
 * FieldWrapper renders, so aria-invalid / aria-describedby on the control
 * always match the displayed message.
 */
export function useFieldErrors(name: string, error: FieldError): string[] {
  const schema = useSchema();
  const propErrors = resolveErrorList(error);
  return propErrors.length ? propErrors : schemaFieldErrors(schema, name);
}

function readPath(root: unknown, path: string): unknown {
  let current: unknown = root;
  for (const part of path.split('.').filter(Boolean)) {
    if (current === null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

function writePath(
  root: Record<string, unknown>,
  path: string,
  value: unknown
): Record<string, unknown> {
  const parts = path.split('.').filter(Boolean);
  if (
    parts.length === 0 ||
    parts.some((part) => ['__proto__', 'constructor', 'prototype'].includes(part))
  ) {
    return root;
  }
  const next: Record<string, unknown> = { ...root };
  let cursor: Record<string, unknown> = next;
  for (let i = 0; i < parts.length - 1; i++) {
    const existing = cursor[parts[i]];
    const clone = Array.isArray(existing)
      ? ([...existing] as unknown as Record<string, unknown>)
      : existing !== null && typeof existing === 'object'
        ? { ...(existing as Record<string, unknown>) }
        : ((/^\d+$/.test(parts[i + 1]) ? [] : {}) as Record<string, unknown>);
    cursor[parts[i]] = clone;
    cursor = clone;
  }
  cursor[parts[parts.length - 1]] = value;
  return next;
}

function createItemGet(record: Record<string, unknown>): SchemaGet {
  const get = ((path: string) => readPath(record, path)) as SchemaGet;
  get.string = (path) => {
    const val = get(path);
    return val === null || val === undefined ? '' : String(val);
  };
  get.integer = (path) => {
    const val = Number.parseInt(String(get(path) ?? ''), 10);
    return Number.isNaN(val) ? 0 : val;
  };
  get.float = (path) => {
    const val = Number.parseFloat(String(get(path) ?? ''));
    return Number.isNaN(val) ? 0 : val;
  };
  get.boolean = (path) => Boolean(get(path));
  get.array = <T = unknown>(path: string): T[] => {
    const val = get(path);
    return Array.isArray(val) ? (val as T[]) : [];
  };
  get.filled = (path) => {
    const val = get(path);
    if (val === null || val === undefined) return false;
    if (typeof val === 'string') return val.trim().length > 0;
    if (Array.isArray(val)) return val.length > 0;
    return true;
  };
  get.blank = (path) => !get.filled(path);
  return get;
}

export interface ItemStateProviderProps {
  /** Parent field name (state path segment for the item list) */
  name: string;
  /** Item index within the list */
  index: number;
  /** Item record child fields bind against by their own name */
  record: Record<string, unknown>;
  /** Called with the full next record when a child field changes */
  onRecordChange: (next: Record<string, unknown>) => void;
  /** Propagate the parent field's disabled state to child fields */
  disabled?: boolean;
  children: ReactNode;
}

/**
 * Item-scoped schema state for Repeater/Builder children: a child field
 * rendered with only `name="title"` binds to `record.title` (Filament
 * relative state paths `items.{key}.title`) instead of the root schema,
 * and nested validation errors keyed `items.0.title` resolve via the
 * nested statePath. Without this, schema-bound children inside items
 * read/write the wrong path and appear frozen/desynced.
 */
export function ItemStateProvider({
  name,
  index,
  record,
  onRecordChange,
  disabled = false,
  children,
}: ItemStateProviderProps) {
  const parent = useSchema();
  // Latest-record ref: consecutive set() calls in one tick (a child
  // filling title + slug together) must compose, not each overwrite
  // from the same stale render closure — same fix as the root Schema.
  const recordRef = useRef(record);
  recordRef.current = record;
  const onRecordChangeRef = useRef(onRecordChange);
  onRecordChangeRef.current = onRecordChange;
  const value = useMemo<SchemaContextValue>(() => {
    const get = createItemGet(record);
    const set = (path: string, next: unknown) => {
      const updated = writePath(recordRef.current, path, next);
      recordRef.current = updated;
      onRecordChangeRef.current(updated);
    };
    const statePath = [parent.statePath, name, String(index)]
      .filter(Boolean)
      .join('.');
    return {
      ...parent,
      bound: true,
      state: record as SchemaState,
      statePath,
      disabled: parent.disabled || disabled,
      get,
      set,
      utilities: {
        get,
        set,
        state: record as SchemaState,
        record: parent.record,
        operation: parent.operation,
      },
    };
  }, [parent, name, index, record, onRecordChange, disabled]);
  return createElement(SchemaContext.Provider, { value }, children);
}
