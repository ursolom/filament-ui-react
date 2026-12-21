/**
 * Actions — PRIM-001-001
 *
 * Source:
 * - packages/support/resources/views/components/actions.blade.php
 * - packages/actions/resources/css/actions.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Gap 12px (gap-3) both axes, flex flex-wrap items-center.
 * - Alignment classes: start/left (justify-start), center (justify-center),
 *   end/right (flex-row-reverse — visual order reversed, DOM/tab order unchanged),
 *   between/justify (justify-between).
 * - fullWidth uses grid grid-cols-[repeat(auto-fit,minmax(0,1fr))] and suppresses alignment class.
 * - Empty (no visible/truthy children): returns null (no wrapper node emitted).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { Children, Fragment, isValidElement, type ReactNode } from 'react';

export type ActionsAlignment =
  | 'start'
  | 'left'
  | 'center'
  | 'end'
  | 'right'
  | 'between'
  | 'justify';

export interface ActionsProps {
  /** Alignment mode (default 'start'). Ignored when fullWidth is true. */
  alignment?: ActionsAlignment;
  /** Equal-width grid layout (suppresses alignment class) */
  fullWidth?: boolean;
  /** Optional className merged onto .fi-ac */
  className?: string;
  /** Action elements (falsy children filtered; returns null when empty) */
  children?: ReactNode;
}

function collectVisibleChildren(node: ReactNode): ReactNode[] {
  const result: ReactNode[] = [];
  Children.forEach(node, (child) => {
    if (child === null || child === undefined || typeof child === 'boolean') {
      return;
    }
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) {
      result.push(...collectVisibleChildren(child.props.children));
      return;
    }
    if (typeof child === 'string' && child.trim() === '') {
      return;
    }
    result.push(child);
  });
  return result;
}

export function Actions({
  alignment = 'start',
  fullWidth = false,
  className = '',
  children,
}: ActionsProps) {
  const visible = collectVisibleChildren(children);

  if (visible.length === 0) {
    return null;
  }

  const classes = [
    'fi-ac',
    fullWidth ? 'fi-width-full' : `fi-align-${alignment}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <div className={classes}>{visible}</div>;
}
