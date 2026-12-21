/**
 * MultiSelect — FORM-004-001 (Deprecated)
 *
 * Pinned source:
 * - packages/forms/src/Components/MultiSelect.php (17 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Deprecated alias of Select with multiple() forced true.
 * - Zero unique CSS or API surface of its own; delegates directly to Select (FORM-003-001).
 *
 * @deprecated Use <Select multiple ... /> instead.
 */

import { Select, type SelectProps } from './Select';
import type { FieldKey } from './types';

export type MultiSelectProps = Omit<SelectProps, 'multiple' | 'native' | 'value' | 'onChange'> & {
  /** Controlled array of selected option keys */
  value: FieldKey[];
  /** Change callback receiving updated key array */
  onChange: (value: FieldKey[]) => void;
};

/**
 * @deprecated Use Select with `multiple={true}` instead (FORM-004-001).
 */
export function MultiSelect({ value, onChange, ...rest }: MultiSelectProps) {
  return (
    <Select
      {...rest}
      multiple
      value={value}
      onChange={(next) => {
        onChange(Array.isArray(next) ? next : next === null ? [] : [next]);
      }}
    />
  );
}
