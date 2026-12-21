/**
 * Callout — SCHEMA-009-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Callout.php (339 lines)
 * - packages/support/resources/css/components/callout.css (57 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Composes primitive Callout (PRIM-007-001) — zero duplicated styles.
 * - Emits .fi-sc-callout alongside .fi-callout.
 * - Status presets (danger/info/success/warning) set semantic color + default icon together.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Exact default status icon names in PHP Callout::getIcon() (§13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) only. Tokens only.
 */

import type { ReactNode } from 'react';
import type { FilamentIconSize } from '../../tokens/icons';
import { Callout as PrimitiveCallout } from '../primitives/Callout';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';
import { MaybeSchemaCol, resolveVisibility, useSchema } from './schema';
import type { SchemaComponentBaseProps } from './types';

export type CalloutStatus = 'danger' | 'info' | 'success' | 'warning';

// TODO-VERIFY: exact default status icon names in Filament PHP Callout::getIcon() (§13)
const STATUS_DEFAULTS: Record<
  CalloutStatus,
  { color: FilamentColor; icon: IconName }
> = {
  danger: { color: 'danger', icon: 'o-x-circle' },
  info: { color: 'info', icon: 'o-information-circle' },
  success: { color: 'success', icon: 'o-check-circle' },
  warning: { color: 'warning', icon: 'o-exclamation-triangle' },
};

export interface SchemaCalloutProps extends SchemaComponentBaseProps {
  heading?: ReactNode;
  description?: ReactNode;
  /** Preset status setting both semantic color and default icon */
  status?: CalloutStatus;
  /** Explicit semantic color (overrides status color if set) */
  color?: FilamentColor;
  /** Explicit icon name/alias (overrides status icon if set) */
  icon?: IconName;
  iconColor?: FilamentColor;
  iconSize?: FilamentIconSize;
  /** Footer actions slot */
  footerActions?: ReactNode;
  /** Top-end control actions slot (e.g. dismiss) */
  controlActions?: ReactNode;
}

export function Callout({
  id,
  className = '',
  heading,
  description,
  status,
  color,
  icon,
  iconColor,
  iconSize,
  footerActions,
  controlActions,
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
}: SchemaCalloutProps) {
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

  const preset = status ? STATUS_DEFAULTS[status] : undefined;
  const resolvedColor = color ?? preset?.color ?? 'gray';
  const resolvedIcon = icon ?? preset?.icon;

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
      <PrimitiveCallout
        id={id}
        color={resolvedColor}
        icon={resolvedIcon}
        iconColor={iconColor}
        iconSize={iconSize}
        heading={heading}
        description={description}
        footer={footerActions}
        controls={controlActions}
        className={`fi-sc-callout ${className}`.trim()}
      >
        {children}
      </PrimitiveCallout>
    </MaybeSchemaCol>
  );
}
