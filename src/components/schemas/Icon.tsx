/**
 * Icon — SCHEMA-016-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Icon.php (145 lines)
 * - packages/schemas/resources/css/components/icon.css (11 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Default color text-gray-400 dark:text-gray-500 (quieter than body text).
 * - Colored uses 500/400 shades (--color-500 / --color-400), NOT --text.
 * - Icon size scale via primitive Icon (PRIM-012-001), default md (20px).
 * - HTML-icon support via .fi-sc-icon-htmlable (inline-block).
 *
 * Verified against pinned 5a081a5:
 * - Verified (Icon.php): icon aria-hidden; when aria-label/labelledby (or tooltip fallback) present, a sibling <span class=fi-sr-only role=img> carries it.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) only. Tokens only.
 */

import type { ReactNode } from 'react';
import type { FilamentIconSize } from '../../tokens/icons';
import { getSemanticColorStyle, type FilamentColor } from '../primitives/colors';
import { Icon as PrimitiveIcon, type IconName } from '../primitives/Icon';
import { MaybeSchemaCol, resolveVisibility, useSchema } from './schema';
import type { SchemaComponentBaseProps } from './types';

export interface SchemaIconProps extends Omit<SchemaComponentBaseProps, 'children'> {
  /** Heroicon kebab name/alias */
  icon?: IconName;
  /** Optional custom ReactNode/SVG icon (renders with .fi-sc-icon-htmlable) */
  htmlIcon?: ReactNode;
  size?: FilamentIconSize;
  color?: FilamentColor;
  /** Optional tooltip text (title attribute) */
  tooltip?: string;
  /** Accessible label (upstream: sibling fi-sr-only role=img span; icon aria-hidden) */
  label?: string;
}

export function Icon({
  id,
  className = '',
  icon,
  htmlIcon,
  size = 'md',
  color,
  tooltip,
  label,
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
}: SchemaIconProps) {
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

  const isColored = color !== undefined && color !== 'gray';
  const style = isColored ? getSemanticColorStyle(color, 'text') : undefined;

  const classes = [
    'fi-sc-icon',
    isColored ? 'fi-color' : '',
    htmlIcon !== undefined ? 'fi-sc-icon-htmlable' : '',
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
      {htmlIcon !== undefined ? (
        <span
          id={id}
          title={tooltip}
          aria-label={label}
          role={label ? 'img' : undefined}
          className={classes}
          style={style}
        >
          {htmlIcon}
        </span>
      ) : icon ? (
        <span
          id={id}
          title={tooltip}
          style={style}
          className={`inline-flex ${classes}`.trim()}
        >
          <PrimitiveIcon
            name={icon}
            size={size}
            aria-label={label}
            aria-hidden={label ? undefined : true}
          />
        </span>
      ) : null}
    </MaybeSchemaCol>
  );
}
