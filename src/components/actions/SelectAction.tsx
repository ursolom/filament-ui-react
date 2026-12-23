/**
 * SelectAction — ACTION-027
 * Action rendered as a native <select> bound to a property (grouping /
 * sort / page-size pickers in the table toolbar), not a record operation.
 * Changing the value updates state live; no modal, no handler in typical use.
 */

import { useId } from 'react';
import { InputSelect } from '../primitives/InputSelect';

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
  /** Render the label visibly beside the select (default true when a
   *  label is given; set false for aria-label-only toolbar pickers) */
  showLabel?: boolean;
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
  showLabel,
}: SelectActionProps) {
  const selectId = useId();
  const visibleLabel = label !== undefined && (showLabel ?? true);
  return (
    <span
      className={`fi-ac-select-action inline-flex items-center gap-2 ${className}`.trim()}
    >
      {visibleLabel && (
        <label htmlFor={selectId} className="fi-ac-select-action-label">
          {label}
        </label>
      )}
      <InputSelect
        id={selectId}
        name={name}
        aria-label={visibleLabel ? undefined : (label ?? name)}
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
