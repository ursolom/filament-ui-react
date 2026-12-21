/**
 * SelectAction — ACTION-027
 * Action rendered as a native <select> bound to a property (grouping /
 * sort / page-size pickers in the table toolbar), not a record operation.
 * Changing the value updates state live; no modal, no handler in typical use.
 */

import { InputSelect } from '../primitives';

export interface SelectActionOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectActionProps {
  name: string;
  label?: string;
  value: string | null;
  options: SelectActionOption[];
  placeholder?: string;
  disabled?: boolean;
  onChange: (value: string | null) => void;
  className?: string;
}

export function SelectAction({
  name,
  label,
  value,
  options,
  placeholder,
  disabled = false,
  onChange,
  className = '',
}: SelectActionProps) {
  return (
    <span className={`fi-ac-select-action inline-flex ${className}`.trim()}>
      <InputSelect
        name={name}
        aria-label={label ?? name}
        value={value ?? ''}
        disabled={disabled}
        onChange={(event) =>
          onChange(event.target.value === '' ? null : event.target.value)
        }
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </InputSelect>
    </span>
  );
}
