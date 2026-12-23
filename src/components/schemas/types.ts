/**
 * Schema Types — SCHEMA-OVERVIEW
 *
 * Pinned source: filamentphp/filament 5.x @ 5a081a5ee54487f36924ccc6c7a3455184e2248d
 * - packages/schemas/src/Schema.php
 * - packages/schemas/src/Components/Component.php
 * - packages/schemas/src/Components/Utilities/Get.php
 * - packages/schemas/src/Components/Utilities/Set.php
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Breakpoint keys: default, sm, md, lg, xl, 2xl, @3xs..@7xl container breakpoints.
 * - State is a single nested object addressed by path; utilities provide get/set/record/operation.
 * - Errors map by statePath -> string[].
 *
 * - Relative paths: '/' absolute, '../' pops one segment
 *   (HasState.php:1018-1048).
 */

import type { ReactNode } from 'react';
import type { WIDTH_SCALE } from '../../tokens/tokens';

export type ViewportBreakpoint = 'default' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export type ContainerBreakpoint =
  | '@3xs'
  | '@2xs'
  | '@xs'
  | '@sm'
  | '@md'
  | '@lg'
  | '@xl'
  | '@2xl'
  | '@3xl'
  | '@4xl'
  | '@5xl'
  | '@6xl'
  | '@7xl';

export type SchemaBreakpoint = ViewportBreakpoint | ContainerBreakpoint;

export type ColumnsConfig =
  | number
  | Partial<Record<SchemaBreakpoint, number | null>>;

export type ColumnSpan =
  | number
  | 'full'
  | 'hidden'
  | Partial<Record<SchemaBreakpoint, number | 'full' | 'hidden' | null>>;

export type ColumnStart =
  | number
  | Partial<Record<SchemaBreakpoint, number | null>>;

export type ColumnOrder =
  | number
  | Partial<Record<SchemaBreakpoint, number | null>>;

export type SchemaWidth = (typeof WIDTH_SCALE)[number];

export type SchemaAlignment =
  | 'start'
  | 'left'
  | 'center'
  | 'end'
  | 'right'
  | 'between'
  | 'justify';

export type SchemaVerticalAlignment = 'start' | 'center' | 'end';

export type SchemaOperation = 'create' | 'edit' | 'view' | (string & {});

export type SchemaState = Record<string, unknown>;

export type SchemaErrors = Record<string, string[]>;

/**
 * Typed Get utility mirroring Filament\Schemas\Components\Utilities\Get (SCHEMA-OVERVIEW §5).
 */
export interface SchemaGet {
  <T = unknown>(path: string): T;
  string(path: string): string;
  integer(path: string): number;
  float(path: string): number;
  boolean(path: string): boolean;
  array<T = unknown>(path: string): T[];
  date(path: string): Date | null;
  enum<T = unknown>(path: string): T | null;
  filled(path: string): boolean;
  blank(path: string): boolean;
}

/**
 * Set utility mirroring Filament\Schemas\Components\Utilities\Set (SCHEMA-OVERVIEW §5).
 */
export type SchemaSet = (path: string, value: unknown) => void;

export interface SchemaUtilities {
  get: SchemaGet;
  set: SchemaSet;
  state: SchemaState;
  record?: Record<string, unknown> | null;
  operation?: SchemaOperation;
}

export type SchemaVisibilityProp =
  | boolean
  | ((utils: SchemaUtilities) => boolean);

export type SchemaDisabledProp =
  | boolean
  | ((utils: SchemaUtilities) => boolean);

/**
 * Common props shared by schema components (Component.php traits).
 */
export interface SchemaComponentBaseProps {
  id?: string;
  className?: string;
  hidden?: SchemaVisibilityProp;
  visible?: SchemaVisibilityProp;
  hiddenOn?: SchemaOperation | SchemaOperation[];
  visibleOn?: SchemaOperation | SchemaOperation[];
  disabled?: SchemaDisabledProp;
  disabledOn?: SchemaOperation | SchemaOperation[];
  columnSpan?: ColumnSpan;
  columnSpanFull?: boolean;
  columnStart?: ColumnStart;
  columnOrder?: ColumnOrder;
  maxWidth?: SchemaWidth;
  growable?: boolean;
  liberatedFromContainerGrid?: boolean;
  /** Optional relative state-path segment (e.g. 'address' for relationship entanglement) */
  statePath?: string;
  /** Optional child schema override */
  children?: ReactNode;
}
