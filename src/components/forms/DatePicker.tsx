/**
 * DatePicker — FORM-011-001
 *
 * Pinned source:
 * - packages/forms/src/Components/DatePicker.php
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Preset subclass of DateTimePicker (FORM-010-001) with hasTime() = false (mode="date").
 * - Inherits all DateTimePicker visual spec, states, tokens, and cursor contract.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 */

import { DateTimePicker, type DateTimePickerProps } from './DateTimePicker';

export type DatePickerProps = Omit<DateTimePickerProps, 'mode' | 'seconds'>;

export function DatePicker(props: DatePickerProps) {
  return <DateTimePicker {...props} mode="date" seconds={false} />;
}
