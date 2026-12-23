/**
 * LoadingSection — PRIM-023-001
 *
 * Source:
 * - packages/support/resources/views/components/loading-section.blade.php
 * - packages/support/resources/css/components/loading-section.css
 * - packages/support/resources/css/components/section.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - role="status" section-footprint placeholder preventing layout shift.
 * - Accepts caller-supplied height, grid columnSpan/columnStart, and custom children/label.
 * - Centers LoadingPlaceholder via .fi-loading-placeholder-content.
 *
 * - Responsive columnSpan/columnStart breakpoint maps honoured via the
 *   schema grid resolver (CSS vars + container/media classes).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import type { CSSProperties, ReactNode } from 'react';
import { resolveGridColProps } from '../schemas/gridUtils';
import type { ColumnSpan, ColumnStart } from '../schemas/types';
import { LoadingPlaceholder } from './LoadingPlaceholder';

export type GridColumnSpan = number | 'full' | Record<string, number | 'full'>;
export type GridColumnStart = number | Record<string, number>;

export interface LoadingSectionProps {
  /** Optional explicit height (e.g. '12rem') */
  height?: string;
  /** Optional loading label text */
  label?: string;
  /** Grid column span (numeric 1-12, 'full', or responsive map) */
  columnSpan?: GridColumnSpan;
  /** Grid column start (numeric 1-12 or responsive map) */
  columnStart?: GridColumnStart;
  /** Optional additional className */
  className?: string;
  /** Optional custom placeholder content replacing default LoadingPlaceholder */
  children?: ReactNode;
}

function resolveGridStyle(
  columnSpan?: GridColumnSpan,
  columnStart?: GridColumnStart
): { classNames: string[]; inlineVars: CSSProperties } {
  // Responsive breakpoint entries (sm/md/lg/@xl…) go through the schema
  // grid resolver so they emit --col-span-*/--col-start-* vars + classes
  // instead of being dropped (audit: breakpoint entries dropped).
  const col = resolveGridColProps({
    columnSpan: columnSpan as ColumnSpan | undefined,
    columnStart: columnStart as ColumnStart | undefined,
  });
  return {
    classNames: col.className ? col.className.split(' ').filter(Boolean) : [],
    inlineVars: col.style ?? {},
  };
}

export function LoadingSection({
  height,
  label,
  columnSpan,
  columnStart,
  className = '',
  children,
}: LoadingSectionProps) {
  const { classNames, inlineVars } = resolveGridStyle(columnSpan, columnStart);
  const style: CSSProperties = {
    ...inlineVars,
    ...(height ? { height } : {}),
  };

  return (
    <div
      role="status"
      style={style}
      className={`fi-loading-section fi-section fi-section-contained ${classNames.join(' ')} ${className}`.trim()}
    >
      <div className="fi-loading-placeholder-content">
        {children ?? <LoadingPlaceholder label={label} />}
      </div>
    </div>
  );
}
