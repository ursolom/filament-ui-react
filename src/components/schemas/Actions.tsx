/**
 * Actions — SCHEMA-011-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Actions.php (266 lines)
 * - packages/schemas/resources/css/components/actions.css (29 lines)
 * - packages/actions/resources/css/actions.css (30 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Composes primitive Actions (PRIM-001-001) directly — zero duplicated .fi-ac CSS.
 * - Wrapper .fi-sc-actions (flex h-full flex-col gap-2), vertical alignment start/center/end.
 * - Optional label row .fi-sc-actions-label-ctn (text-sm leading-6 font-medium text-gray-950 dark:text-white).
 * - Sticky mode: fixed bottom-0 -mx-4 w-full bg-white p-4 shadow-lg ring-1 md:bottom-4 md:rounded-xl.
 * - Hides entirely when no visible actions remain.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import {
  Actions as PrimitiveActions,
  type ActionsAlignment,
} from '../primitives/Actions';
import { MaybeSchemaCol, resolveVisibility, useSchema } from './schema';
import type {
  SchemaComponentBaseProps,
  SchemaVerticalAlignment,
} from './types';

export interface SchemaActionsProps extends SchemaComponentBaseProps {
  /** Optional label above action row */
  label?: ReactNode;
  beforeLabel?: ReactNode;
  afterLabel?: ReactNode;
  aboveContent?: ReactNode;
  belowContent?: ReactNode;
  /** Row alignment (default 'start') */
  alignment?: ActionsAlignment;
  /** Equal-width grid layout */
  fullWidth?: boolean;
  /** Fixed sticky bottom bar (floating rounded card at md+) */
  sticky?: boolean;
  /** Vertical alignment inside taller grid cell */
  verticalAlignment?: SchemaVerticalAlignment;
}

export function Actions({
  id,
  className = '',
  label,
  beforeLabel,
  afterLabel,
  aboveContent,
  belowContent,
  alignment = 'start',
  fullWidth = false,
  sticky = false,
  verticalAlignment,
  hidden,
  visible,
  hiddenOn,
  visibleOn,
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
  children,
}: SchemaActionsProps) {
  const { utilities } = useSchema();

  const isVisible = resolveVisibility({
    hidden,
    visible,
    hiddenOn,
    visibleOn,
    utilities,
  });

  if (!isVisible) {
    return null;
  }

  const row = (
    <PrimitiveActions alignment={alignment} fullWidth={fullWidth}>
      {children}
    </PrimitiveActions>
  );

  // If no visible action children and no label/surrounding slots, emit
  // nothing (spec §7: hidden when all actions hidden). The primitive row
  // element itself is never null, so inspect the children directly.
  const hasVisibleChildren = (() => {
    let found = false;
    const visit = (node: ReactNode) => {
      Children.forEach(node, (child) => {
        if (found) return;
        if (child === null || child === undefined || typeof child === 'boolean') return;
        if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) {
          visit(child.props.children);
          return;
        }
        if (typeof child === 'string' && child.trim() === '') return;
        found = true;
      });
    };
    visit(children);
    return found;
  })();
  if (
    !hasVisibleChildren &&
    label === undefined &&
    aboveContent === undefined &&
    belowContent === undefined
  ) {
    return null;
  }

  const classes = [
    'fi-sc-actions',
    sticky ? 'fi-sticky' : '',
    verticalAlignment ? `fi-vertical-align-${verticalAlignment}` : '',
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
        {(label !== undefined || beforeLabel !== undefined || afterLabel !== undefined) && (
          <div className="fi-sc-actions-label-ctn">
            {beforeLabel}
            {label !== undefined && (
              <span className="fi-sc-actions-label">{label}</span>
            )}
            {afterLabel}
          </div>
        )}
        {aboveContent}
        {sticky ? (
          <div className="fi-sc-actions-sticky-inner">{row}</div>
        ) : (
          row
        )}
        {belowContent}
      </div>
    </MaybeSchemaCol>
  );
}
