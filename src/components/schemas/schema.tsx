/**
 * Schema Runtime Contract & Context — SCHEMA-OVERVIEW
 *
 * Pinned source:
 * - packages/schemas/src/Schema.php
 * - packages/schemas/src/Components/Component.php
 * - packages/schemas/src/Components/Concerns/HasState.php
 * - packages/schemas/src/Components/Concerns/CanBeHidden.php
 * - packages/schemas/src/Components/Utilities/Get.php
 * - packages/schemas/src/Components/Utilities/Set.php
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Single nested state object addressed by path with immutable updates.
 * - Utilities { get, set, record, operation, state } flow through context.
 * - Container propagation for disabled, statePath, gap, dense, columns.
 * - Visibility helpers (hidden, visible, hiddenOn, visibleOn) and liberated/growable classes.
 * - Loading & loading-error states (.fi-sc-loading, .fi-sc-loading-error).
 *
 * INFERRED / TODO-VERIFY:
 * - Exact heading-level arithmetic (starts at h2, increments inside nested sections, clamps at h6).
 * - Exact relative state-path syntax (../) in HasState::resolveRelativeStatePath (UNVERIFIED).
 * - Exact state hydration/dehydration hook ordering.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Icon } from '../primitives/Icon';
import { LoadingIndicator } from '../primitives/LoadingIndicator';
import { resolveGridColProps, resolveGridProps } from './gridUtils';
import type {
  ColumnOrder,
  ColumnsConfig,
  ColumnSpan,
  ColumnStart,
  SchemaAlignment,
  SchemaDisabledProp,
  SchemaErrors,
  SchemaGet,
  SchemaOperation,
  SchemaSet,
  SchemaState,
  SchemaUtilities,
  SchemaVisibilityProp,
  SchemaWidth,
} from './types';

function readNested(root: unknown, path: string): unknown {
  if (!path) return root;
  const parts = path.split('.').filter(Boolean);
  let current: unknown = root;
  for (const part of parts) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

function writeNested(root: SchemaState, path: string, value: unknown): SchemaState {
  const parts = path.split('.').filter(Boolean);
  if (parts.length === 0) return root;

  const next: SchemaState = { ...root };
  let cursor: Record<string, unknown> = next;

  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    const existing = cursor[key];
    // Preserve arrays (Repeater/Builder item paths like `items.0.name`);
    // converting them to objects would silently drop sibling items.
    const clone = Array.isArray(existing)
      ? ([...existing] as unknown as Record<string, unknown>)
      : existing !== null && typeof existing === 'object'
        ? { ...(existing as Record<string, unknown>) }
        : (/^\d+$/.test(parts[i + 1]) ? [] : {}) as Record<string, unknown>;
    cursor[key] = clone;
    cursor = clone;
  }

  cursor[parts[parts.length - 1]] = value;
  return next;
}

function joinStatePath(base: string, segment: string): string {
  // TODO-VERIFY: exact HasState::resolveRelativeStatePath ../ semantics (UNVERIFIED per SCHEMA-OVERVIEW §5)
  if (!segment) return base;
  if (!base) return segment;
  return `${base}.${segment}`;
}

function createGetUtility(state: SchemaState, basePath: string): SchemaGet {
  const get = ((path: string) => {
    const fullPath = joinStatePath(basePath, path);
    return readNested(state, fullPath);
  }) as SchemaGet;

  get.string = (path: string) => {
    const val = get(path);
    return val === null || val === undefined ? '' : String(val);
  };
  get.integer = (path: string) => {
    const val = Number.parseInt(String(get(path) ?? ''), 10);
    return Number.isNaN(val) ? 0 : val;
  };
  get.float = (path: string) => {
    const val = Number.parseFloat(String(get(path) ?? ''));
    return Number.isNaN(val) ? 0 : val;
  };
  get.boolean = (path: string) => Boolean(get(path));
  get.array = <T = unknown>(path: string): T[] => {
    const val = get(path);
    return Array.isArray(val) ? (val as T[]) : [];
  };
  get.filled = (path: string) => {
    const val = get(path);
    if (val === null || val === undefined) return false;
    if (typeof val === 'string') return val.trim().length > 0;
    if (Array.isArray(val)) return val.length > 0;
    return true;
  };
  get.blank = (path: string) => !get.filled(path);

  return get;
}

export interface SchemaContextValue {
  /** True when a real Schema/container state provider is an ancestor. */
  bound: boolean;
  state: SchemaState;
  statePath: string;
  errors: SchemaErrors;
  disabled: boolean;
  operation?: SchemaOperation;
  record?: Record<string, unknown> | null;
  columns?: ColumnsConfig;
  gap: boolean;
  dense: boolean;
  headingLevel: number;
  get: SchemaGet;
  set: SchemaSet;
  utilities: SchemaUtilities;
  setFieldError: (path: string, messages: string[]) => void;
  clearErrors: () => void;
}

const DEFAULT_STATE: SchemaState = {};
const DEFAULT_ERRORS: SchemaErrors = {};

const defaultGet = createGetUtility(DEFAULT_STATE, '');
const defaultSet: SchemaSet = () => {};

const DEFAULT_SCHEMA_CONTEXT: SchemaContextValue = {
  bound: false,
  state: DEFAULT_STATE,
  statePath: '',
  errors: DEFAULT_ERRORS,
  disabled: false,
  gap: true,
  dense: false,
  headingLevel: 2,
  get: defaultGet,
  set: defaultSet,
  utilities: {
    get: defaultGet,
    set: defaultSet,
    state: DEFAULT_STATE,
  },
  setFieldError: () => {},
  clearErrors: () => {},
};

export const SchemaContext = createContext<SchemaContextValue>(DEFAULT_SCHEMA_CONTEXT);

export function useSchema(): SchemaContextValue {
  return useContext(SchemaContext);
}

/** Validation errors for a field from schema state (server errors
 *  mapped by Form/useForm land here, keyed by field name/path). */
export function schemaFieldErrors(
  schema: SchemaContextValue,
  name: string,
): string[] {
  return (
    schema.errors[name] ??
    schema.errors[joinStatePath(schema.statePath, name)] ??
    []
  );
}

export function useSchemaUtilities(): SchemaUtilities {
  return useContext(SchemaContext).utilities;
}

export function useSchemaHeadingLevel(): 'h1' | 'h2' | 'h3' | 'h4' {
  const { headingLevel } = useContext(SchemaContext);
  if (headingLevel <= 1) return 'h1';
  if (headingLevel === 2) return 'h2';
  if (headingLevel === 3) return 'h3';
  return 'h4';
}

export function resolveVisibility(options: {
  hidden?: SchemaVisibilityProp;
  visible?: SchemaVisibilityProp;
  hiddenOn?: SchemaOperation | SchemaOperation[];
  visibleOn?: SchemaOperation | SchemaOperation[];
  utilities: SchemaUtilities;
}): boolean {
  const { hidden, visible, hiddenOn, visibleOn, utilities } = options;
  const op = utilities.operation;

  if (hiddenOn !== undefined && op !== undefined) {
    const ops = Array.isArray(hiddenOn) ? hiddenOn : [hiddenOn];
    if (ops.includes(op)) return false;
  }

  if (visibleOn !== undefined && op !== undefined) {
    const ops = Array.isArray(visibleOn) ? visibleOn : [visibleOn];
    if (!ops.includes(op)) return false;
  }

  if (hidden !== undefined) {
    const isHidden = typeof hidden === 'function' ? hidden(utilities) : hidden;
    if (isHidden) return false;
  }

  if (visible !== undefined) {
    const isVisible = typeof visible === 'function' ? visible(utilities) : visible;
    if (!isVisible) return false;
  }

  return true;
}

export function resolveDisabled(options: {
  disabled?: SchemaDisabledProp;
  disabledOn?: SchemaOperation | SchemaOperation[];
  parentDisabled: boolean;
  utilities: SchemaUtilities;
}): boolean {
  const { disabled, disabledOn, parentDisabled, utilities } = options;
  if (parentDisabled) return true;

  if (disabledOn !== undefined && utilities.operation !== undefined) {
    const ops = Array.isArray(disabledOn) ? disabledOn : [disabledOn];
    if (ops.includes(utilities.operation)) return true;
  }

  if (disabled !== undefined) {
    return typeof disabled === 'function' ? disabled(utilities) : disabled;
  }

  return false;
}

export interface SchemaProps {
  /** Root state path prefix (e.g. 'data') */
  statePath?: string;
  /** Controlled state object */
  state?: SchemaState;
  /** Initial uncontrolled state object */
  defaultState?: SchemaState;
  /** Called on immutable state updates */
  onStateChange?: (next: SchemaState) => void;
  /** Validation errors mapped by statePath */
  errors?: SchemaErrors;
  /** Current record for utilities ($record) */
  record?: Record<string, unknown> | null;
  /** Operation context: create | edit | view */
  operation?: SchemaOperation;
  /** Disabled propagation to all descendants */
  disabled?: boolean;
  /** Grid columns configuration (if provided, renders as .fi-grid) */
  columns?: ColumnsConfig;
  /** Enable schema gap (default true) */
  gap?: boolean;
  /** Dense gap 12px instead of 24px (default false) */
  dense?: boolean;
  /** Inline flex layout mode (default false) */
  inline?: boolean;
  /** Alignment when inline */
  alignment?: SchemaAlignment;
  /** Root heading level for auto-nesting Sections (default 2) */
  headingLevel?: number;
  /** Loading state (.fi-sc-loading) */
  loading?: boolean;
  /** Error message when schema fails to load (.fi-sc-loading-error) */
  loadingError?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function Schema({
  statePath = '',
  state: controlledState,
  defaultState,
  onStateChange,
  errors: controlledErrors,
  record,
  operation,
  disabled = false,
  columns,
  gap = true,
  dense = false,
  inline = false,
  alignment,
  headingLevel = 2,
  loading = false,
  loadingError,
  className = '',
  children,
}: SchemaProps) {
  const [uncontrolledState, setUncontrolledState] = useState<SchemaState>(
    () => defaultState ?? {}
  );
  const [internalErrors, setInternalErrors] = useState<SchemaErrors>({});

  const state = controlledState ?? uncontrolledState;
  const errors = controlledErrors ?? internalErrors;

  const set: SchemaSet = useCallback(
    (path: string, value: unknown) => {
      const fullPath = joinStatePath(statePath, path);
      const next = writeNested(state, fullPath, value);
      if (controlledState === undefined) {
        setUncontrolledState(next);
      }
      onStateChange?.(next);
    },
    [state, statePath, controlledState, onStateChange]
  );

  const setFieldError = useCallback((path: string, messages: string[]) => {
    const fullPath = joinStatePath(statePath, path);
    setInternalErrors((prev) => ({ ...prev, [fullPath]: messages }));
  }, [statePath]);

  const clearErrors = useCallback(() => {
    setInternalErrors({});
  }, []);

  const get = useMemo(() => createGetUtility(state, statePath), [state, statePath]);

  const utilities: SchemaUtilities = useMemo(
    () => ({ get, set, state, record, operation }),
    [get, set, state, record, operation]
  );

  const contextValue: SchemaContextValue = useMemo(
    () => ({
      bound: true,
      state,
      statePath,
      errors,
      disabled,
      operation,
      record,
      columns,
      gap,
      dense,
      headingLevel,
      get,
      set,
      utilities,
      setFieldError,
      clearErrors,
    }),
    [
      state,
      statePath,
      errors,
      disabled,
      operation,
      record,
      columns,
      gap,
      dense,
      headingLevel,
      get,
      set,
      utilities,
      setFieldError,
      clearErrors,
    ]
  );

  // A schema is always a grid upstream (default: 1 column, gap-6);
  // inline mode is the flex exception.
  const gridConfig = inline ? null : resolveGridProps(columns, 1);

  const classes = [
    'fi-sc',
    gap ? 'fi-sc-has-gap' : '',
    dense ? 'fi-sc-dense' : '',
    inline ? 'fi-inline' : '',
    alignment ? `fi-align-${alignment}` : '',
    gridConfig ? `fi-grid ${gridConfig.className}` : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = loading ? (
    <div className="fi-sc-loading" role="status">
      <LoadingIndicator size="lg" />
    </div>
  ) : loadingError ? (
    <div className="fi-sc-loading-error" role="alert">
      <Icon name="o-exclamation-circle" size="md" />
      <span>{loadingError}</span>
    </div>
  ) : (
    children
  );

  return (
    <SchemaContext.Provider value={contextValue}>
      {gridConfig ? (
        <div className="fi-grid-ctn">
          <div className={classes} style={gridConfig.style}>
            {content}
          </div>
        </div>
      ) : (
        <div className={classes}>{content}</div>
      )}
    </SchemaContext.Provider>
  );
}

/**
 * Gives schema containers (Wizard, Tabs) their own state when no Schema
 * ancestor provides one, so fields inside can bind by name and values
 * survive step/tab switches. No-op when already bound.
 */
export function SchemaStateProvider({ children }: { children: ReactNode }) {
  const parent = useSchema();
  const [state, setState] = useState<SchemaState>({});
  const set: SchemaSet = useCallback(
    (path: string, value: unknown) => {
      setState((prev) => writeNested(prev, joinStatePath(parent.statePath, path), value));
    },
    [parent.statePath]
  );
  const get = useMemo(
    () => createGetUtility(state, parent.statePath),
    [state, parent.statePath]
  );
  const value: SchemaContextValue = useMemo(
    () => ({
      ...parent,
      bound: true,
      state,
      get,
      set,
      utilities: { get, set, state, record: parent.record, operation: parent.operation },
    }),
    [parent, state, get, set]
  );
  if (parent.bound) return <>{children}</>;
  return <SchemaContext.Provider value={value}>{children}</SchemaContext.Provider>;
}

/**
 * Field value binding (Filament fields bind to schema state by name):
 * - onChange provided: fully controlled, caller owns the value.
 * - inside a bound Schema/Wizard/Tabs: value lives in schema state at
 *   `name`; `value`/`defaultValue` only seed the initial display.
 * - standalone: internal state seeded from defaultValue/value, so a
 *   field rendered without onChange is editable instead of frozen.
 */
export function useSchemaField<T>(
  name: string,
  value: T | undefined,
  onChange: ((value: T) => void) | undefined,
  defaultValue?: T
): [T | undefined, (value: T) => void] {
  const schema = useSchema();
  const [local, setLocal] = useState<T | undefined>(() => defaultValue ?? value);
  if (onChange) return [value, onChange];
  if (schema.bound) {
    const stored = schema.get(name) as T | undefined;
    return [
      stored === undefined ? (defaultValue ?? value) : stored,
      (next: T) => schema.set(name, next),
    ];
  }
  return [local, setLocal];
}

/**
 * Helper wrapper for placing any child inside a Schema Grid (.fi-grid-col).
 */
export interface SchemaColProps {
  columnSpan?: ColumnSpan;
  columnSpanFull?: boolean;
  columnStart?: ColumnStart;
  columnOrder?: ColumnOrder;
  maxWidth?: SchemaWidth;
  growable?: boolean;
  liberatedFromContainerGrid?: boolean;
  hidden?: SchemaVisibilityProp;
  visible?: SchemaVisibilityProp;
  className?: string;
  children?: ReactNode;
}

export function SchemaCol({
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
  hidden,
  visible,
  className = '',
  children,
}: SchemaColProps) {
  const { utilities } = useSchema();
  const isVisible = resolveVisibility({ hidden, visible, utilities });
  if (!isVisible) {
    return null;
  }

  const col = resolveGridColProps({
    columnSpan,
    columnSpanFull,
    columnStart,
    columnOrder,
    maxWidth,
    growable,
    liberatedFromContainerGrid,
  });

  return (
    <div
      className={`fi-grid-col ${col.className} ${className}`.trim()}
      style={col.style}
    >
      {children}
    </div>
  );
}

/**
 * Internal helper used by schema layout components to optionally wrap themselves
 * in .fi-grid-col only when grid placement props or maxWidth/liberated/growable are passed.
 */
export function MaybeSchemaCol({
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
  children,
}: Omit<SchemaColProps, 'hidden' | 'visible' | 'className'> & {
  children: ReactNode;
}) {
  const col = resolveGridColProps({
    columnSpan,
    columnSpanFull,
    columnStart,
    columnOrder,
    maxWidth,
    growable,
    liberatedFromContainerGrid,
  });

  const needsWrapper =
    col.hasGridPlacement || maxWidth || growable || liberatedFromContainerGrid;

  if (!needsWrapper) {
    return <>{children}</>;
  }

  return (
    <div className={`fi-grid-col ${col.className}`.trim()} style={col.style}>
      {children}
    </div>
  );
}
