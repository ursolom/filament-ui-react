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

export type MultiSelectProps = Omit<
  SelectProps,
  'multiple' | 'native' | 'value' | 'onChange' | 'defaultValue'
> & {
  /** Controlled array of selected option keys; omit to bind to schema state by name */
  value?: FieldKey[];
  /** Change callback receiving updated key array */
  onChange?: (value: FieldKey[]) => void;
  /** Initial value when uncontrolled / schema-bound by name */
  defaultValue?: FieldKey[];
};

/**
 * @deprecated Use Select with `multiple={true}` instead (FORM-004-001).
 */
export function MultiSelect({ value, onChange, defaultValue, ...rest }: MultiSelectProps) {
  return (
    <Select
      {...rest}
      multiple
      value={value}
      defaultValue={defaultValue}
      onChange={
        onChange
          ? (next) => {
              onChange(
                Array.isArray(next)
                  ? (next as FieldKey[])
                  : next === null || typeof next === 'boolean'
                    ? []
                    : [next]
              );
            }
          : undefined
      }
    />
  );
}
