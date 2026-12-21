/**
 * DateTimePicker — FORM-010-001
 *
 * Pinned source:
 * - packages/forms/src/Components/DateTimePicker.php (1036 lines)
 * - packages/forms/resources/css/components/date-time-picker.css
 * - packages/forms/resources/js/components/date-time-picker.js
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - .fi-input-wrp with affixes + trigger button (w-full) > display text input (px-3 py-1.5 text-sm leading-6).
 * - Panel: absolute z-20 rounded-lg bg-white/dark gray-900 p-4 shadow-lg ring-1.
 * - Header: month select (grow, cursor-pointer) + year input (w-16), mb-3.
 * - Weekday header: grid-cols-7 gap-1 mb-2, text-xs font-medium gray-500/dark gray-400 text-center.
 * - Day cell: min-w-7 (28px), rounded-lg, text-sm leading-loose text-center;
 *   hover/focus bg-gray-50/dark white/5; selected/today text-primary-700/dark primary-400; disabled opacity-50.
 * - Time inputs: w-10 text-center text-sm, separator text-sm font-medium gray-500, gap-x-1, rtl:flex-row-reverse.
 * - Focus-visible: outline-2 primary-600/dark primary-500 on month/year/day/time inputs.
 * - Defaults: date 'M j, Y', datetime 'M j, Y H:i', +seconds 'H:i:s', time 'H:i'.
 *
 * Cursor contract:
 * - Trigger, month select, prev/next buttons, enabled day cells: cursor-pointer.
 * - Disabled day cells / disabled trigger: cursor-default.
 *
 * INFERRED / TODO-VERIFY:
 * - Default storage format (DateTimeStateCast), JS parsing leniency, and exact
 *   calendar keyboard arrow navigation map (spec §8 & §13).
 * - Close-on-date-selection defaults (true in date mode, false in datetime mode).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon / IconButton) only. Tokens only.
 */

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import type { FilamentColor } from '../primitives/colors';
import { Icon, type IconName } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { InputWrapper } from '../primitives/InputWrapper';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export type DateTimePickerMode = 'datetime' | 'date' | 'time';

export interface DateTimePickerProps extends BaseFieldProps {
  /** Controlled ISO-like local date/time string or null */
  value: string | null;
  /** Change callback emitting formatted local date/time string or null */
  onChange: (value: string | null) => void;
  /** Picker mode (default 'datetime') */
  mode?: DateTimePickerMode;
  /** Include seconds input when time is shown (default false) */
  seconds?: boolean;
  /** Earliest selectable date (YYYY-MM-DD or ISO string) */
  minDate?: string;
  /** Latest selectable date (YYYY-MM-DD or ISO string) */
  maxDate?: string;
  /** Specific disabled dates (YYYY-MM-DD) */
  disabledDates?: readonly string[];
  /** Optional initial month/year when empty (YYYY-MM-DD) */
  defaultFocusedDate?: string;
  /** 0 = Sunday, 1 = Monday (default 1) */
  firstDayOfWeek?: number;
  /** Hour input step (default 1) */
  hoursStep?: number;
  /** Minute input step (default 1) */
  minutesStep?: number;
  /** Second input step (default 1) */
  secondsStep?: number;
  /** Close panel immediately after picking a day (default true for date, false for datetime) */
  closeOnDateSelection?: boolean;
  /** Optional display format label override (supports simple token formatting: M j, Y H:i:s) */
  displayFormat?: string;
  /** BCP-47 locale for month/weekday labels */
  locale?: string;
  /** Timezone annotation metadata (TODO-VERIFY server/JS conversion) */
  timezone?: string;
  /** Use native browser date/datetime-local/time input */
  native?: boolean;
  /** Suffix icon override (false hides default calendar/clock icon) */
  icon?: IconName | false;
  prefix?: ReactNode;
  suffix?: ReactNode;
  prefixIcon?: IconName;
  suffixIcon?: IconName;
  prefixIconColor?: FilamentColor;
  suffixIconColor?: FilamentColor;
  inlinePrefix?: boolean;
  inlineSuffix?: boolean;
  prefixActions?: ReactNode;
  suffixActions?: ReactNode;
  loading?: boolean;
}

interface ParsedDateTime {
  year: number;
  month: number; // 0-11
  day: number; // 1-31
  hour: number; // 0-23
  minute: number; // 0-59
  second: number; // 0-59
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function toDateKey(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${pad2(month + 1)}-${pad2(day)}`;
}

function parseValue(raw: string | null | undefined, mode: DateTimePickerMode): ParsedDateTime | null {
  if (!raw || !raw.trim()) return null;
  const trimmed = raw.trim();

  if (mode === 'time') {
    const match = trimmed.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (!match) return null;
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      day: now.getDate(),
      hour: Math.min(23, Number(match[1])),
      minute: Math.min(59, Number(match[2])),
      second: Math.min(59, match[3] ? Number(match[3]) : 0),
    };
  }

  const match = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?)?/
  );
  if (match) {
    const year = Number(match[1]);
    const month = Math.max(0, Math.min(11, Number(match[2]) - 1));
    const day = Math.max(1, Math.min(31, Number(match[3])));
    return {
      year,
      month,
      day,
      hour: match[4] ? Math.min(23, Number(match[4])) : 0,
      minute: match[5] ? Math.min(59, Number(match[5])) : 0,
      second: match[6] ? Math.min(59, Number(match[6])) : 0,
    };
  }

  const fallback = new Date(trimmed);
  if (Number.isNaN(fallback.getTime())) return null;
  return {
    year: fallback.getFullYear(),
    month: fallback.getMonth(),
    day: fallback.getDate(),
    hour: fallback.getHours(),
    minute: fallback.getMinutes(),
    second: fallback.getSeconds(),
  };
}

function serializeValue(parts: ParsedDateTime, mode: DateTimePickerMode, seconds: boolean): string {
  const datePart = toDateKey(parts.year, parts.month, parts.day);
  const timePart = seconds
    ? `${pad2(parts.hour)}:${pad2(parts.minute)}:${pad2(parts.second)}`
    : `${pad2(parts.hour)}:${pad2(parts.minute)}`;

  if (mode === 'date') return datePart;
  if (mode === 'time') return timePart;
  return `${datePart}T${timePart}`;
}

function formatDisplay(
  parts: ParsedDateTime,
  mode: DateTimePickerMode,
  seconds: boolean,
  displayFormat: string | undefined,
  locale?: string
): string {
  const monthNames = Array.from({ length: 12 }, (_, idx) =>
    new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2024, idx, 1))
  );

  // VERIFIED default formats from DateTimePicker.php
  const format =
    displayFormat ??
    (mode === 'date'
      ? 'M j, Y'
      : mode === 'time'
        ? seconds
          ? 'H:i:s'
          : 'H:i'
        : seconds
          ? 'M j, Y H:i:s'
          : 'M j, Y H:i');

  return format.replace(/\b(M|F|m|n|j|d|Y|H|i|s)\b/g, (token) => {
    switch (token) {
      case 'M':
        return monthNames[parts.month] ?? '';
      case 'F':
        return new Intl.DateTimeFormat(locale, { month: 'long' }).format(
          new Date(parts.year, parts.month, 1)
        );
      case 'm':
        return pad2(parts.month + 1);
      case 'n':
        return String(parts.month + 1);
      case 'j':
        return String(parts.day);
      case 'd':
        return pad2(parts.day);
      case 'Y':
        return String(parts.year);
      case 'H':
        return pad2(parts.hour);
      case 'i':
        return pad2(parts.minute);
      case 's':
        return pad2(parts.second);
      default:
        return token;
    }
  });
}

function extractDateKey(raw: string | undefined): string | null {
  if (!raw) return null;
  const parsed = parseValue(raw, 'date');
  return parsed ? toDateKey(parsed.year, parsed.month, parsed.day) : null;
}

export function DateTimePicker({
  id: providedId,
  name,
  value,
  onChange,
  mode = 'datetime',
  seconds = false,
  minDate,
  maxDate,
  disabledDates,
  defaultFocusedDate,
  firstDayOfWeek = 1,
  hoursStep = 1,
  minutesStep = 1,
  secondsStep = 1,
  closeOnDateSelection,
  displayFormat,
  locale,
  timezone,
  native = false,
  icon,
  prefix,
  suffix,
  prefixIcon,
  suffixIcon,
  prefixIconColor,
  suffixIconColor,
  inlinePrefix = false,
  inlineSuffix = false,
  prefixActions,
  suffixActions,
  loading = false,
  label,
  hiddenLabel,
  disableLabel,
  inlineLabel,
  helperText,
  hint,
  hintIcon,
  hintIconTooltip,
  hintColor,
  hintActions,
  required = false,
  markAsRequired,
  requiredDescription,
  disabled,
  disabledOn,
  readOnly = false,
  error,
  showAllValidationMessages,
  autofocus = false,
  placeholder,
  aboveLabel,
  belowLabel,
  beforeLabel,
  afterLabel,
  aboveContent,
  belowContent,
  beforeContent,
  afterContent,
  aboveErrorMessage,
  belowErrorMessage,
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
  className = '',
}: DateTimePickerProps) {
  const autoId = useId();
  const id = providedId ?? `fi-dtp-${autoId}`;
  const schema = useSchema();
  const containerRef = useRef<HTMLDivElement>(null);

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const hasDate = mode === 'datetime' || mode === 'date';
  const hasTime = mode === 'datetime' || mode === 'time';
  const shouldCloseOnDate = closeOnDateSelection ?? mode === 'date';

  const parsedValue = useMemo(() => parseValue(value, mode), [value, mode]);
  const initialFocus = useMemo(() => {
    if (parsedValue) return parsedValue;
    const def = parseValue(defaultFocusedDate, 'date');
    if (def) return def;
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      day: now.getDate(),
      hour: 0,
      minute: 0,
      second: 0,
    };
  }, [parsedValue, defaultFocusedDate]);

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialFocus.year);
  const [viewMonth, setViewMonth] = useState(initialFocus.month);

  useEffect(() => {
    if (!open) {
      setViewYear(initialFocus.year);
      setViewMonth(initialFocus.month);
    }
  }, [open, initialFocus.year, initialFocus.month]);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const minKey = useMemo(() => extractDateKey(minDate), [minDate]);
  const maxKey = useMemo(() => extractDateKey(maxDate), [maxDate]);
  const disabledSet = useMemo(
    () => new Set((disabledDates ?? []).map((d) => extractDateKey(d)).filter(Boolean) as string[]),
    [disabledDates]
  );

  const isDateDisabled = (year: number, month: number, day: number): boolean => {
    const key = toDateKey(year, month, day);
    if (minKey && key < minKey) return true;
    if (maxKey && key > maxKey) return true;
    if (disabledSet.has(key)) return true;
    return false;
  };

  const monthOptions = useMemo(
    () =>
      Array.from({ length: 12 }, (_, idx) => ({
        value: idx,
        label: new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(2024, idx, 1)),
      })),
    [locale]
  );

  const weekdayLabels = useMemo(() => {
    const base = Array.from({ length: 7 }, (_, i) => {
      // Jan 7, 2024 is Sunday
      const d = new Date(2024, 0, 7 + i);
      return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(d).slice(0, 2);
    });
    const shift = ((firstDayOfWeek % 7) + 7) % 7;
    return [...base.slice(shift), ...base.slice(0, shift)];
  }, [locale, firstDayOfWeek]);

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = ((firstOfMonth.getDay() - firstDayOfWeek) % 7 + 7) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDate = new Date(viewYear, viewMonth, 0);
    const daysInPrevMonth = prevMonthDate.getDate();

    const cells: Array<{ year: number; month: number; day: number; outside: boolean }> = [];
    for (let i = startOffset - 1; i >= 0; i -= 1) {
      const m = viewMonth === 0 ? 11 : viewMonth - 1;
      const y = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({ year: y, month: m, day: daysInPrevMonth - i, outside: true });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({ year: viewYear, month: viewMonth, day, outside: false });
    }
    let nextDay = 1;
    while (cells.length % 7 !== 0) {
      const m = viewMonth === 11 ? 0 : viewMonth + 1;
      const y = viewMonth === 11 ? viewYear + 1 : viewYear;
      cells.push({ year: y, month: m, day: nextDay, outside: true });
      nextDay += 1;
    }
    return cells;
  }, [viewYear, viewMonth, firstDayOfWeek]);

  const today = new Date();
  const todayKey = toDateKey(today.getFullYear(), today.getMonth(), today.getDate());
  const selectedKey = parsedValue
    ? toDateKey(parsedValue.year, parsedValue.month, parsedValue.day)
    : null;

  const displayText = parsedValue
    ? formatDisplay(parsedValue, mode, seconds, displayFormat, locale)
    : '';

  const resolvedSuffixIcon: IconName | undefined =
    suffixIcon !== undefined
      ? suffixIcon
      : icon === false
        ? undefined
        : icon ?? (mode === 'time' ? 'o-clock' : 'o-calendar');

  const commitParts = (next: ParsedDateTime) => {
    onChange(serializeValue(next, mode, seconds));
  };

  const handleSelectDay = (year: number, month: number, day: number) => {
    if (isDisabled || readOnly || isDateDisabled(year, month, day)) return;
    const base = parsedValue ?? {
      year,
      month,
      day,
      hour: 0,
      minute: 0,
      second: 0,
    };
    commitParts({ ...base, year, month, day });
    setViewYear(year);
    setViewMonth(month);
    if (shouldCloseOnDate) {
      setOpen(false);
    }
  };

  const handleTimePartChange = (part: 'hour' | 'minute' | 'second', rawValue: string) => {
    if (isDisabled || readOnly) return;
    const parsedNum = parseInt(rawValue, 10);
    if (Number.isNaN(parsedNum)) return;
    const max = part === 'hour' ? 23 : 59;
    const clamped = Math.max(0, Math.min(max, parsedNum));
    const base = parsedValue ?? {
      year: viewYear,
      month: viewMonth,
      day: initialFocus.day,
      hour: 0,
      minute: 0,
      second: 0,
    };
    commitParts({ ...base, [part]: clamped });
  };

  const stepMonth = (delta: number) => {
    const nextDate = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(nextDate.getFullYear());
    setViewMonth(nextDate.getMonth());
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      if (!open && !isDisabled && !readOnly) {
        event.preventDefault();
        setOpen(true);
      }
    }
  };

  const nativeType =
    mode === 'date' ? 'date' : mode === 'time' ? 'time' : 'datetime-local';

  const currentHour = parsedValue?.hour ?? 0;
  const currentMinute = parsedValue?.minute ?? 0;
  const currentSecond = parsedValue?.second ?? 0;

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
      hiddenLabel={hiddenLabel}
      disableLabel={disableLabel}
      inlineLabel={inlineLabel}
      helperText={helperText}
      hint={hint}
      hintIcon={hintIcon}
      hintIconTooltip={hintIconTooltip}
      hintColor={hintColor}
      hintActions={hintActions}
      required={required}
      markAsRequired={markAsRequired}
      requiredDescription={requiredDescription}
      disabled={isDisabled}
      error={error}
      showAllValidationMessages={showAllValidationMessages}
      aboveLabel={aboveLabel}
      belowLabel={belowLabel}
      beforeLabel={beforeLabel}
      afterLabel={afterLabel}
      aboveContent={aboveContent}
      belowContent={belowContent}
      beforeContent={beforeContent}
      afterContent={afterContent}
      aboveErrorMessage={aboveErrorMessage}
      belowErrorMessage={belowErrorMessage}
      hidden={hidden}
      visible={visible}
      hiddenOn={hiddenOn}
      visibleOn={visibleOn}
      columnSpan={columnSpan}
      columnSpanFull={columnSpanFull}
      columnStart={columnStart}
      columnOrder={columnOrder}
      maxWidth={maxWidth}
      growable={growable}
      liberatedFromContainerGrid={liberatedFromContainerGrid}
      className={className}
    >
      <div
        ref={containerRef}
        className="fi-fo-date-time-picker"
        data-timezone={timezone}
      >
        <InputWrapper
          prefix={prefix}
          suffix={suffix}
          prefixIcon={prefixIcon}
          suffixIcon={native ? undefined : resolvedSuffixIcon}
          prefixIconColor={prefixIconColor}
          suffixIconColor={suffixIconColor}
          inlinePrefix={inlinePrefix}
          inlineSuffix={inlineSuffix}
          prefixActions={prefixActions}
          suffixActions={suffixActions}
          valid={!hasErrors}
          disabled={isDisabled}
          loading={loading}
        >
          {native ? (
            <input
              id={id}
              name={name}
              type={nativeType}
              step={hasTime ? (seconds ? secondsStep : undefined) : undefined}
              value={value ?? ''}
              min={minDate}
              max={maxDate}
              disabled={isDisabled}
              readOnly={readOnly}
              required={required}
              autoFocus={autofocus}
              placeholder={placeholder}
              aria-invalid={hasErrors ? true : undefined}
              aria-describedby={describedBy}
              onChange={(event) => onChange(event.target.value || null)}
              className="fi-input"
            />
          ) : (
            <button
              id={id}
              type="button"
              disabled={isDisabled}
              autoFocus={autofocus}
              aria-expanded={open}
              aria-haspopup="dialog"
              aria-invalid={hasErrors ? true : undefined}
              aria-describedby={describedBy}
              onKeyDown={handleTriggerKeyDown}
              onClick={() => {
                if (!isDisabled && !readOnly) {
                  setOpen((prev) => !prev);
                }
              }}
              className="fi-fo-date-time-picker-trigger"
            >
              <input
                type="text"
                name={name}
                readOnly
                tabIndex={-1}
                disabled={isDisabled}
                value={displayText}
                placeholder={placeholder}
                className="fi-fo-date-time-picker-display-text-input"
              />
            </button>
          )}
        </InputWrapper>

        {!native && open && (
          <div
            role="dialog"
            aria-label={mode === 'time' ? 'Time picker' : 'Calendar picker'}
            className="fi-fo-date-time-picker-panel"
          >
            {hasDate && (
              <>
                <div className="fi-fo-date-time-picker-panel-header">
                  <IconButton
                    icon="o-chevron-left"
                    label="Previous month"
                    size="sm"
                    onClick={() => stepMonth(-1)}
                  />

                  <select
                    aria-label="Month"
                    value={viewMonth}
                    onChange={(event) => setViewMonth(Number(event.target.value))}
                    className="fi-fo-date-time-picker-month-select"
                  >
                    {monthOptions.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    aria-label="Year"
                    value={viewYear}
                    onChange={(event) => {
                      const nextYear = parseInt(event.target.value, 10);
                      if (!Number.isNaN(nextYear) && nextYear >= 1000 && nextYear <= 9999) {
                        setViewYear(nextYear);
                      }
                    }}
                    className="fi-fo-date-time-picker-year-input"
                  />

                  <IconButton
                    icon="o-chevron-right"
                    label="Next month"
                    size="sm"
                    onClick={() => stepMonth(1)}
                  />
                </div>

                <div className="fi-fo-date-time-picker-calendar-header">
                  {weekdayLabels.map((wd, idx) => (
                    <div
                      key={`${wd}-${idx}`}
                      className="fi-fo-date-time-picker-calendar-header-day"
                    >
                      {wd}
                    </div>
                  ))}
                </div>

                <div className="fi-fo-date-time-picker-calendar">
                  {calendarDays.map((cell) => {
                    const key = toDateKey(cell.year, cell.month, cell.day);
                    const cellDisabled = isDateDisabled(cell.year, cell.month, cell.day);
                    const isSelected = key === selectedKey;
                    const isToday = key === todayKey;

                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={cellDisabled}
                        aria-selected={isSelected}
                        aria-label={key}
                        onClick={() => handleSelectDay(cell.year, cell.month, cell.day)}
                        className={[
                          'fi-fo-date-time-picker-calendar-day',
                          cell.outside ? 'fi-fo-date-time-picker-calendar-day-outside' : '',
                          isToday ? 'fi-fo-date-time-picker-calendar-day-today' : '',
                          isSelected ? 'fi-selected' : '',
                          cellDisabled ? 'fi-disabled' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        {cell.day}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {hasTime && (
              <div
                className={`fi-fo-date-time-picker-time-inputs ${hasDate ? 'fi-has-date' : ''}`.trim()}
              >
                {!hasDate && (
                  <Icon
                    name="o-clock"
                    size="sm"
                    className="me-1 text-gray-400 dark:text-gray-500"
                  />
                )}
                <input
                  type="number"
                  aria-label="Hours"
                  min={0}
                  max={23}
                  step={hoursStep}
                  value={pad2(currentHour)}
                  onChange={(event) => handleTimePartChange('hour', event.target.value)}
                  className="fi-fo-date-time-picker-time-input"
                />
                <span className="fi-fo-date-time-picker-time-input-separator">:</span>
                <input
                  type="number"
                  aria-label="Minutes"
                  min={0}
                  max={59}
                  step={minutesStep}
                  value={pad2(currentMinute)}
                  onChange={(event) => handleTimePartChange('minute', event.target.value)}
                  className="fi-fo-date-time-picker-time-input"
                />
                {seconds && (
                  <>
                    <span className="fi-fo-date-time-picker-time-input-separator">:</span>
                    <input
                      type="number"
                      aria-label="Seconds"
                      min={0}
                      max={59}
                      step={secondsStep}
                      value={pad2(currentSecond)}
                      onChange={(event) => handleTimePartChange('second', event.target.value)}
                      className="fi-fo-date-time-picker-time-input"
                    />
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}
