/**
 * EmptyState — SCHEMA-010-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/EmptyState.php (155 lines)
 * - packages/support/resources/css/components/empty-state.css (67 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Composes primitive EmptyState (PRIM-010-001) directly — zero duplicated styles.
 * - Heading is required (enforced in TypeScript).
 * - Adds .fi-sc-empty-state class; supports compact, contained, icon/color/size, footer.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) only. Tokens only.
 */

import type { ReactNode } from 'react';
import type { FilamentIconSize } from '../../tokens/icons';
import type { FilamentColor } from '../primitives/colors';
import { EmptyState as PrimitiveEmptyState } from '../primitives/EmptyState';
import type { IconName } from '../primitives/Icon';
import {
  MaybeSchemaCol,
  resolveVisibility,
  useSchema,
  useSchemaHeadingLevel,
} from './schema';
import type { SchemaComponentBaseProps } from './types';

export interface SchemaEmptyStateProps
  extends Omit<SchemaComponentBaseProps, 'children'> {
  /** Required heading text/node */
  heading: ReactNode;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4';
  description?: ReactNode;
  icon?: IconName;
  iconColor?: FilamentColor;
  iconSize?: FilamentIconSize;
  compact?: boolean;
  contained?: boolean;
  footer?: ReactNode;
}

export function EmptyState({
  className = '',
  heading,
  headingAs,
  description,
  icon,
  iconColor = 'primary',
  iconSize,
  compact = false,
  contained = true,
  footer,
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
}: SchemaEmptyStateProps) {
  const { utilities } = useSchema();
  const autoHeadingAs = useSchemaHeadingLevel();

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
      <PrimitiveEmptyState
        heading={heading}
        headingAs={headingAs ?? autoHeadingAs}
        description={description}
        icon={icon}
        iconColor={iconColor}
        iconSize={iconSize}
        compact={compact}
        contained={contained}
        footer={footer}
        className={`fi-sc-empty-state ${className}`.trim()}
      />
    </MaybeSchemaCol>
  );
}
