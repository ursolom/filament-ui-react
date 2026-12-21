/**
 * TimePicker — FORM-012-001
 *
 * Pinned source:
 * - packages/forms/src/Components/TimePicker.php
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Preset subclass of DateTimePicker (FORM-010-001) with hasDate() = false (mode="time");
 *   seconds shown by default like production (seconds={false} for HH:mm).
 * - Inherits all DateTimePicker visual spec, states, tokens, and cursor contract.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 */

import { DateTimePicker, type DateTimePickerProps } from './DateTimePicker';

export type TimePickerProps = Omit<DateTimePickerProps, 'mode'>;

export function TimePicker(props: TimePickerProps) {
  return <DateTimePicker {...props} mode="time" />;
}
