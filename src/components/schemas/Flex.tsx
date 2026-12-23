/**
 * Flex — SCHEMA-002-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Flex.php (117 lines)
 * - packages/schemas/resources/css/components/flex.css (106 lines)
 * - packages/schemas/resources/css/schema.css (144 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - flex gap-6 (24px); dense gap-3 (12px).
 * - from breakpoint (default/sm/md/lg/xl/2xl): flex-col below, flex-row items-start at/above.
 * - alignment (start/left/center/end/right/between/justify) and verticalAlignment (start/center/end).
 * - Growable children use .fi-growable (w-full flex-1); hidden children use .fi-hidden.
 *
 * Verified (pinned 5a081a5 support Concerns): from(), alignment()
 * + alignStart/Center/End/Justify/Between/Left/Right,
 * verticalAlignment() + verticallyAlignStart/Center/End.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { useMemo, type ReactNode } from 'react';
import {
  MaybeSchemaCol,
  deriveSchemaContext,
  resolveDisabled,
  resolveVisibility,
  SchemaContext,
  useSchema,
} from './schema';
import type {
  SchemaAlignment,
  SchemaComponentBaseProps,
  SchemaVerticalAlignment,
  SchemaVisibilityProp,
  ViewportBreakpoint,
} from './types';

export interface FlexProps extends SchemaComponentBaseProps {
  /** Breakpoint where children switch from stacked column to horizontal row (default 'default') */
  from?: ViewportBreakpoint;
  /** Main-axis alignment */
  alignment?: SchemaAlignment;
  /** Cross-axis alignment scoped to the from-breakpoint */
  verticalAlignment?: SchemaVerticalAlignment;
  /** Dense gap 12px instead of 24px */
  dense?: boolean;
}

export function Flex({
  id,
  className = '',
  from = 'default',
  alignment,
  verticalAlignment,
  dense,
  hidden,
  visible,
  hiddenOn,
  visibleOn,
  disabled,
  disabledOn,
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
  statePath,
  children,
}: FlexProps) {
  const parent = useSchema();

  const isVisible = resolveVisibility({
    hidden,
    visible,
    hiddenOn,
    visibleOn,
    utilities: parent.utilities,
  });

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: parent.disabled,
    utilities: parent.utilities,
  });

  const nextStatePath = statePath
    ? parent.statePath
      ? `${parent.statePath}.${statePath}`
      : statePath
    : parent.statePath;

  const childContext = useMemo(
    () =>
      deriveSchemaContext(parent, {
        statePath: nextStatePath,
        disabled: isDisabled,
        dense: dense ?? parent.dense,
      }),
    [parent, nextStatePath, isDisabled, dense]
  );

  if (!isVisible) {
    return null;
  }

  const classes = [
    'fi-sc',
    'fi-sc-flex',
    `fi-from-${from}`,
    alignment ? `fi-align-${alignment}` : '',
    verticalAlignment ? `fi-vertical-align-${verticalAlignment}` : '',
    (dense ?? parent.dense) ? 'fi-dense' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <MaybeSchemaCol
      columnSpan={columnSpan}
      columnSpanFull={columnSpanFull}
      columnStart={columnStart}
      columnOrder={columnOrder}
      maxWidth={maxWidth}
      growable={growable}
      liberatedFromContainerGrid={liberatedFromContainerGrid}
    >
      <div id={id} className={classes}>
        <SchemaContext.Provider value={childContext}>
          {children}
        </SchemaContext.Provider>
      </div>
    </MaybeSchemaCol>
  );
}

export interface FlexItemProps {
  /** Expands item to claim remaining row space (.fi-growable: w-full flex-1) */
  growable?: boolean;
  hidden?: SchemaVisibilityProp;
  visible?: SchemaVisibilityProp;
  className?: string;
  children: ReactNode;
}

export function FlexItem({
  growable = false,
  hidden,
  visible,
  className = '',
  children,
}: FlexItemProps) {
  const { utilities } = useSchema();
  const isVisible = resolveVisibility({ hidden, visible, utilities });
  if (!isVisible) {
    return null;
  }

  const classes = [growable ? 'fi-growable' : '', className]
    .filter(Boolean)
    .join(' ');

  return <div className={classes || undefined}>{children}</div>;
}
