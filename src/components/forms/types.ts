/**
 * Shared Form Field Types & Helpers — FIELD_OVERVIEW.md
 *
 * Source:
 * - packages/forms/src/Components/Field.php
 * - packages/forms/resources/views/components/field-wrapper.blade.php
 *
 * Provides BaseFieldProps, option normalization helpers, default label
 * derivation (getDefaultLabel), and accessibility id composition.
 */

import type { ReactNode } from 'react';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';
import type { SchemaComponentBaseProps } from '../schemas/types';

export type FieldKey = string | number;

export interface FieldOption {
  value: FieldKey;
  label: string;
  description?: string;
  disabled?: boolean;
  icon?: IconName;
  color?: FilamentColor;
  tooltip?: string;
}

export interface FieldOptionGroup {
  label: string;
  options: FieldOption[];
}

export type FieldOptionsEntry = FieldOption | FieldOptionGroup;

export function isOptionGroup(entry: FieldOptionsEntry): entry is FieldOptionGroup {
  return 'options' in entry && Array.isArray(entry.options);
}

/**
 * Normalizes array of flat options or grouped options into a flat list.
 */
export function flattenOptions(entries: readonly FieldOptionsEntry[]): FieldOption[] {
  const flat: FieldOption[] = [];
  for (const entry of entries) {
    if (isOptionGroup(entry)) {
      flat.push(...entry.options);
    } else {
      flat.push(entry);
    }
  }
  return flat;
}

export type FieldError = string | string[] | null | undefined;

export interface FieldHintProps {
  /** Hint text shown at label row end (INFERRED exact placement per FIELD_OVERVIEW.md) */
  hint?: ReactNode;
  /** Optional icon paired with hint */
  hintIcon?: IconName;
  /** Tooltip title for hint icon */
  hintIconTooltip?: string;
  /** Semantic color for hint text/icon */
  hintColor?: FilamentColor;
  /** Action nodes rendered at the end of the hint row */
  hintActions?: ReactNode;
}

export interface FieldSlotsProps {
  aboveLabel?: ReactNode;
  belowLabel?: ReactNode;
  beforeLabel?: ReactNode;
  afterLabel?: ReactNode;
  aboveContent?: ReactNode;
  belowContent?: ReactNode;
  beforeContent?: ReactNode;
  afterContent?: ReactNode;
  aboveErrorMessage?: ReactNode;
  belowErrorMessage?: ReactNode;
}

export interface BaseFieldProps
  extends Omit<SchemaComponentBaseProps, 'children'>,
    FieldHintProps,
    FieldSlotsProps {
  /** Field name / state path (used for default label and id derivation) */
  name: string;
  /** Explicit label (defaults to derived label from name) */
  label?: ReactNode;
  /** Hide label visually (kept in DOM via fi-sr-only) */
  hiddenLabel?: boolean;
  /** Omit label element completely */
  disableLabel?: boolean;
  /** Horizontal 1/3 label, 2/3 content grid above sm breakpoint */
  inlineLabel?: boolean;
  /** Helper text rendered below content and above errors */
  helperText?: ReactNode;
  /** Validation required flag & visual mark */
  required?: boolean;
  /** Mark required visually without implying HTML required */
  markAsRequired?: boolean;
  /** Optional screen-reader description replacing visual asterisk when present */
  requiredDescription?: string;
  /** Disabled state (hides required mark per spec) */
  disabled?: boolean;
  /** Read-only state */
  readOnly?: boolean;
  /** Validation error string or list of strings */
  error?: FieldError;
  /** Render all error messages as a bulleted list instead of first error only */
  showAllValidationMessages?: boolean;
  /** Autofocus input on mount */
  autofocus?: boolean;
  /** Placeholder text where supported */
  placeholder?: string;
}

/**
 * Mirrors Filament Field::getDefaultLabel():
 * takes segment after last `.`, replaces kebab/underscore with spaces, ucfirst.
 */
export function resolveDefaultLabel(name: string): string {
  const afterDot = name.includes('.') ? name.slice(name.lastIndexOf('.') + 1) : name;
  const spaced = afterDot.replace(/[-_]+/g, ' ').trim();
  if (!spaced) return '';
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/**
 * Normalizes FieldError into a non-empty string array.
 */
export function resolveErrorList(error: FieldError): string[] {
  if (!error) return [];
  if (Array.isArray(error)) {
    return error.filter((msg) => typeof msg === 'string' && msg.trim().length > 0);
  }
  return error.trim().length > 0 ? [error] : [];
}

/**
 * Builds space-separated aria-describedby attribute matching Field::getAccessibilityAttributes().
 */
export function buildDescribedBy(ids: {
  helperId?: string;
  errorId?: string;
  requiredId?: string;
}): string | undefined {
  const parts = [ids.helperId, ids.errorId, ids.requiredId].filter(Boolean);
  return parts.length > 0 ? parts.join(' ') : undefined;
}
