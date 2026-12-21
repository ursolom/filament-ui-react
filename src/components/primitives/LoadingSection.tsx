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
 * INFERRED / TODO-VERIFY:
 * - Section card chrome applied via .fi-section.fi-section-contained (spec §13 notes
 *   whether chrome applies without header/content children as UNVERIFIED).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import type { CSSProperties, ReactNode } from 'react';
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

const COL_SPAN_MAP: Record<string, string> = {
  full: 'col-span-full',
  '1': 'col-span-1',
  '2': 'col-span-2',
  '3': 'col-span-3',
  '4': 'col-span-4',
  '5': 'col-span-5',
  '6': 'col-span-6',
  '7': 'col-span-7',
  '8': 'col-span-8',
  '9': 'col-span-9',
  '10': 'col-span-10',
  '11': 'col-span-11',
  '12': 'col-span-12',
};

const COL_START_MAP: Record<string, string> = {
  '1': 'col-start-1',
  '2': 'col-start-2',
  '3': 'col-start-3',
  '4': 'col-start-4',
  '5': 'col-start-5',
  '6': 'col-start-6',
  '7': 'col-start-7',
  '8': 'col-start-8',
  '9': 'col-start-9',
  '10': 'col-start-10',
  '11': 'col-start-11',
  '12': 'col-start-12',
};

function resolveGridStyle(
  columnSpan?: GridColumnSpan,
  columnStart?: GridColumnStart
): { classNames: string[]; inlineVars: CSSProperties } {
  const classNames: string[] = [];
  const inlineVars: CSSProperties = {};

  if (typeof columnSpan === 'number' || columnSpan === 'full') {
    const mapped = COL_SPAN_MAP[String(columnSpan)];
    if (mapped) {
      classNames.push(mapped);
    }
  } else if (columnSpan && typeof columnSpan === 'object') {
    const defaultVal = columnSpan.default;
    if (defaultVal !== undefined && COL_SPAN_MAP[String(defaultVal)]) {
      classNames.push(COL_SPAN_MAP[String(defaultVal)]);
    }
  }

  if (typeof columnStart === 'number') {
    const mapped = COL_START_MAP[String(columnStart)];
    if (mapped) {
      classNames.push(mapped);
    }
  } else if (columnStart && typeof columnStart === 'object') {
    const defaultVal = columnStart.default;
    if (defaultVal !== undefined && COL_START_MAP[String(defaultVal)]) {
      classNames.push(COL_START_MAP[String(defaultVal)]);
    }
  }

  return { classNames, inlineVars };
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
