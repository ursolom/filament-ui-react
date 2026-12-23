/**
 * Image — SCHEMA-017-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Image.php (156 lines)
 * - packages/schemas/resources/css/components/image.css (12 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - rounded-lg border border-gray-300 dark:border-transparent (border vanishes in dark mode).
 * - Alignment: start (default), center (mx-auto), end/right (ms-auto).
 * - alt is required by construction (accessibility contract).
 *
 * Verified against pinned 5a081a5:
 * - Verified (Image.php): inline style height (default 8rem) / width when set; int dimensions become px.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import type { CSSProperties } from 'react';
import { MaybeSchemaCol, resolveVisibility, useSchema } from './schema';
import type { SchemaAlignment, SchemaComponentBaseProps } from './types';

export interface SchemaImageProps extends Omit<SchemaComponentBaseProps, 'children'> {
  /** Image source URL (or state-derived callback) */
  src: string | ((utils: ReturnType<typeof useSchema>['utilities']) => string);
  /** Required accessible alt text (enforced in TypeScript) */
  alt: string | ((utils: ReturnType<typeof useSchema>['utilities']) => string);
  width?: number | string;
  height?: number | string;
  /** Square shorthand setting both width and height */
  size?: number | string;
  alignment?: SchemaAlignment;
  tooltip?: string;
}

function toCssLength(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

export function Image({
  id,
  className = '',
  src,
  alt,
  width,
  height,
  size,
  alignment,
  tooltip,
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
}: SchemaImageProps) {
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

  const resolvedSrc = typeof src === 'function' ? src(utilities) : src;
  const resolvedAlt = typeof alt === 'function' ? alt(utilities) : alt;

  const style: CSSProperties = {};
  const resolvedWidth = toCssLength(size ?? width);
  const resolvedHeight = toCssLength(size ?? height);
  if (resolvedWidth) style.width = resolvedWidth;
  if (resolvedHeight) style.height = resolvedHeight;

  const classes = [
    'fi-sc-image',
    alignment === 'center' ? 'fi-align-center' : '',
    alignment === 'end' || alignment === 'right' ? 'fi-align-end' : '',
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
      <img
        id={id}
        src={resolvedSrc}
        alt={resolvedAlt}
        title={tooltip}
        style={style}
        className={classes}
      />
    </MaybeSchemaCol>
  );
}
