/**
 * DateTimePicker — FORM-010-001 (DatePicker FORM-011-001 / TimePicker FORM-012-001 presets)
 *
 * Pinned source (read as plain text):
 * - packages/forms/src/Components/DateTimePicker.php — defaults: hasDate,
 *   hasTime and hasSeconds all true; shouldCloseOnDateSelection false;
 *   firstDayOfWeek 1 (Monday); display formats 'M j, Y' / 'M j, Y H:i' /
 *   'M j, Y H:i:s' / 'H:i' / 'H:i:s'. Non-native trigger is a single
 *   readonly text input (role="combobox", aria-haspopup="dialog",
 *   fi-fo-date-time-picker-trigger + display-text-input classes) — no
 *   nested button, and no default suffix icon (icon() is a deprecated
 *   opt-in setter). Panel (offset 8, bottom-start, flip/shift): header is
 *   ONLY a month <select> (grow) + year number input (w-16, text-right) —
 *   no prev/next chevrons. Calendar is role="grid": weekday header row
 *   (dayjs weekdaysShort, e.g. Sun/Mon), week rows of 7 cells where
 *   out-of-month cells are EMPTY (no adjacent-month days), day cells are
 *   divs role="gridcell" with roving tabindex, aria-selected /
 *   aria-current="date" / aria-disabled. Time row: number inputs
 *   (hour max 23, minute/second max 59, step props, inputmode numeric,
 *   x-model.debounce) separated by ':' spans; seconds shown unless
 *   seconds(false). DatePicker.php only forces hasTime() false;
 *   TimePicker.php only forces hasDate() false.
 * - packages/forms/resources/js/components/date-time-picker.js (dayjs
 *   ^1.10.6, @floating-ui/dom ^1.7.0 in pinned root package.json) —
 *   trigger Enter/Space/arrows open or focus the calendar;
 *   Backspace/Delete/Clear clear the state; calendar arrows move by
 *   day/week (RTL-aware), Home/End week bounds, PageUp/PageDown month
 *   (Shift: year), Enter/Space select. Hour/minute/second watchers wrap:
 *   above max -> 0, below 0 -> max, non-integer -> 0, and commit against
 *   the selected (or focused) date. Selecting a day keeps the current
 *   time parts. Disabled = disabledDates + min/max at day granularity.
 * - packages/forms/resources/css/components/date-time-picker.css — panel
 *   absolute z-20 rounded-lg bg-white/dark gray-900 p-4 shadow-lg ring-1
 *   ring-gray-950/5 dark:ring-white/10; header mb-3 flex gap-x-3; month
 *   select grow cursor-pointer border-none bg-transparent p-0 text-sm
 *   font-medium; year w-16 p-0 text-right text-sm; weekday header mb-2
 *   grid-cols-7 gap-1 text-xs font-medium gray-500/dark gray-400 center;
 *   weeks grid-cols-[repeat(7,minmax(28px,1fr))] gap-1; day text-sm
 *   leading-loose text-center rounded-lg, hover/focus-visible bg-gray-50/
 *   dark white/5 only when not disabled, cursor-pointer only when not
 *   disabled, selected bg + text-primary-700/dark primary-400, today
 *   primary text (not bold), disabled opacity-50 (focus: opacity-100);
 *   time inputs w-10 border-none bg-transparent p-0 text-center text-sm,
 *   separator text-sm font-medium gray-500, row gap-x-1 rtl:flex-row-reverse,
 *   mt-3 only when it follows the calendar (no divider, no clock icon);
 *   focus-visible outline-2 primary-600/dark primary-500 on
 *   month/year/day/time inputs.
 *
 * Hour-selection fix: the previous implementation bound each time input
 * directly to a zero-padded controlled value and clamped on every
 * keystroke, so selecting/typing an hour (e.g. replacing "09" with "14",
 * or clearing the field) snapped back or clamped to 23. Time inputs now
 * hold a local draft while editing, commit on a 250ms debounce (Alpine
 * x-model.debounce), on blur and on Enter, display unpadded numbers like
 * production, select their contents on focus, and wrap past the bounds
 * exactly like the source watchers. Native number spinners (step props)
 * keep working through the same commit path.
 *
 * Tokens only; Heroicons only (and only when an icon is explicitly passed).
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
import type { IconName } from '../primitives/Icon';
import { FloatingPortal, isInsideFloatingPortal } from '../primitives/FloatingPortal';
import { InputWrapper } from '../primitives/InputWrapper';
import { resolveDisabled, useSchema, useSchemaField } from '../schemas/schema';
import {
  displayPartsToStored,
  formatWithPhpFormat,
  storedToDisplayParts,
} from './date-time-format';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, useFieldErrors, type BaseFieldProps } from './types';

export type DateTimePickerMode = 'datetime' | 'date' | 'time';

export interface DateTimePickerProps extends BaseFieldProps {
  /** Controlled ISO-like local date/time string or null */
  value?: string | null;
  /** Change callback emitting formatted local date/time string or null */
  onChange?: (value: string | null) => void;
  /** Initial value when uncontrolled / schema-bound by name */
  defaultValue?: string | null;
  /** Picker mode (default 'datetime') */
  mode?: DateTimePickerMode;
  /** Include seconds input when time is shown (Filament default: true) */
  seconds?: boolean;
  /** Earliest selectable date (YYYY-MM-DD or ISO string) */
  minDate?: string;
  /** Latest selectable date (YYYY-MM-DD or ISO string) */
  maxDate?: string;
  /** Specific disabled dates (YYYY-MM-DD) */
  disabledDates?: readonly string[];
  /** Optional initial focused date when empty (YYYY-MM-DD) */
  defaultFocusedDate?: string;
  /** 0 = Sunday, 1 = Monday (Filament default 1) */
  firstDayOfWeek?: number;
  /** Hour input step (default 1) */
  hoursStep?: number;
  /** Minute input step (default 1) */
  minutesStep?: number;
  /** Second input step (default 1) */
  secondsStep?: number;
  /** Close panel immediately after picking a day (Filament default: false) */
  closeOnDateSelection?: boolean;
  /** Optional display format override (PHP date tokens, e.g. 'M j, Y H:i') */
  displayFormat?: string;
  /**
   * Storage format (Filament format()): PHP date tokens for the value
   * string, e.g. 'd/m/Y H:i', 'Y-m-d', 'U'. Defaults to Filament's
   * getFormat(): 'Y-m-d' / 'Y-m-d H:i[:s]' / 'H:i[:s]'.
   */
  format?: string;
  /** BCP-47 locale for month/weekday labels */
  locale?: string;
  /**
   * IANA timezone the picker displays/edits in (Filament timezone()).
   * The stored wall time is UTC (standing in for the app timezone) and
   * is converted into this zone for display and back on emit; a format
   * with an offset token (P/O/e) or 'U' is instant-based instead.
   */
  timezone?: string;
  /** Native-mode autocomplete options (Filament datalist()) */
  datalist?: readonly string[];
  /** Use native browser date/datetime-local/time input */
  native?: boolean;
  /** Suffix icon (Filament has none by default; false/undefined hides it) */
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

type TimePart = 'hour' | 'minute' | 'second';

const TIME_MAX: Record<TimePart, number> = { hour: 23, minute: 59, second: 59 };

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function toDateKey(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${pad2(month + 1)}-${pad2(day)}`;
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function clampDay(year: number, month: number, day: number): number {
  return Math.max(1, Math.min(daysInMonth(year, month), day));
}

function addDays(
  base: { year: number; month: number; day: number },
  delta: number
): { year: number; month: number; day: number } {
  const d = new Date(base.year, base.month, base.day + delta);
  return { year: d.getFullYear(), month: d.getMonth(), day: d.getDate() };
}

function parseValue(
  raw: string | null | undefined,
  mode: DateTimePickerMode
): ParsedDateTime | null {
  if (!raw || !raw.trim()) return null;
  const trimmed = raw.trim();

  if (mode === 'time') {
    const match = trimmed.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (!match) return null;
    const hour = Number(match[1]);
    const minute = Number(match[2]);
    const second = match[3] ? Number(match[3]) : 0;
    if (hour > 23 || minute > 59 || second > 59) return null;
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      day: now.getDate(),
      hour,
      minute,
      second,
    };
  }

  const match = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/
  );
  if (match) {
    // Reject overflow (month 13, Feb 30, hour 24) instead of
    // clamping to a different date than the stored value.
    const year = Number(match[1]);
    const monthNumber = Number(match[2]);
    const day = Number(match[3]);
    const hour = match[4] ? Number(match[4]) : 0;
    const minute = match[5] ? Number(match[5]) : 0;
    const second = match[6] ? Number(match[6]) : 0;
    if (
      monthNumber < 1 ||
      monthNumber > 12 ||
      day < 1 ||
      day > daysInMonth(year, monthNumber - 1) ||
      hour > 23 ||
      minute > 59 ||
      second > 59
    ) {
      return null;
    }
    return { year, month: monthNumber - 1, day, hour, minute, second };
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

function serializeValue(
  parts: ParsedDateTime,
  mode: DateTimePickerMode,
  seconds: boolean
): string {
  const datePart = toDateKey(parts.year, parts.month, parts.day);
  const timePart = seconds
    ? `${pad2(parts.hour)}:${pad2(parts.minute)}:${pad2(parts.second)}`
    : `${pad2(parts.hour)}:${pad2(parts.minute)}`;

  if (mode === 'date') return datePart;
  if (mode === 'time') return timePart;
  return `${datePart} ${timePart}`;
}

function formatDisplay(
  parts: ParsedDateTime,
  mode: DateTimePickerMode,
  seconds: boolean,
  displayFormat: string | undefined,
  locale?: string
): string {
  // VERIFIED default formats from DateTimePicker.php.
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
  return formatWithPhpFormat(parts, format, { locale });
}

/** Source watcher semantics: > max wraps to 0, < 0 wraps to max, NaN -> 0. */
function wrapTimePart(part: TimePart, raw: string): number {
  const max = TIME_MAX[part];
  const num = Number(raw);
  if (raw.trim() === '' || !Number.isInteger(num)) return 0;
  if (num > max) return 0;
  if (num < 0) return max;
  return num;
}

export function DateTimePicker({
  id: providedId,
  name,
  value: valueProp,
  onChange: onChangeProp,
  defaultValue,
  mode = 'datetime',
  seconds = true,
  minDate,
  maxDate,
  disabledDates,
  defaultFocusedDate,
  firstDayOfWeek = 1,
  hoursStep = 1,
  minutesStep = 1,
  secondsStep = 1,
  closeOnDateSelection = false,
  displayFormat,
  format,
  locale,
  timezone,
  datalist,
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
  const [boundValue, onChange] = useSchemaField<string | null>(
    name,
    valueProp,
    onChangeProp,
    defaultValue
  );
  const value: string | null = boundValue ?? null;
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLInputElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });
  const isInteractive = !isDisabled && !readOnly;

  const hasDate = mode === 'datetime' || mode === 'date';
  const hasTime = mode === 'datetime' || mode === 'time';
  const firstDay = ((firstDayOfWeek % 7) + 7) % 7;

  const parsedValue = useMemo(
    () =>
      storedToDisplayParts(value, {
        format,
        // Upstream state cast applies timezone to datetime only;
        // date/time wall values are zone-less.
        timezone: mode === 'datetime' ? timezone : undefined,
        locale,
        fallbackParse: (raw) => parseValue(raw, mode),
      }),
    [value, mode, format, timezone, locale]
  );

  const initialFocus = useMemo<ParsedDateTime>(() => {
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
    // Initial focus is only a starting point; later value changes are
    // handled by the sync effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState({
    year: initialFocus.year,
    month: initialFocus.month,
    day: initialFocus.day,
  });
  const [timeParts, setTimeParts] = useState({
    hour: initialFocus.hour,
    minute: initialFocus.minute,
    second: initialFocus.second,
  });
  // Drafts are null when the input mirrors the committed value; a string
  // while the user is typing, so partial input is never snapped back.
  const [drafts, setDrafts] = useState<Record<TimePart, string | null>>({
    hour: null,
    minute: null,
    second: null,
  });
  const [yearDraft, setYearDraft] = useState<string | null>(null);
  const commitTimers = useRef<Partial<Record<TimePart, number>>>({});
  const focusedRef = useRef(focused);
  focusedRef.current = focused;
  const timePartsRef = useRef(timeParts);
  timePartsRef.current = timeParts;

  // External value changes move the focused date / time parts, matching the
  // source state watcher (but never while the user is mid-edit in a draft).
  const lastValueRef = useRef(value);
  useEffect(() => {
    if (value === lastValueRef.current) return;
    lastValueRef.current = value;
    if (parsedValue) {
      setFocused({
        year: parsedValue.year,
        month: parsedValue.month,
        day: parsedValue.day,
      });
      setTimeParts({
        hour: parsedValue.hour,
        minute: parsedValue.minute,
        second: parsedValue.second,
      });
    }
  }, [value, parsedValue]);

  useEffect(() => {
    if (autofocus && isInteractive) {
      setOpen(true);
    }
    // Mount only, like Filament's isAutofocused toggle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        !isInsideFloatingPortal(event.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  useEffect(
    () => () => {
      Object.values(commitTimers.current).forEach((timer) => {
        if (timer) window.clearTimeout(timer);
      });
    },
    []
  );

  const errors = useFieldErrors(name, error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const boundParts = (raw: string | undefined) =>
    storedToDisplayParts(raw, {
      format,
      timezone: mode === 'datetime' ? timezone : undefined,
      locale,
      fallbackParse: (value) => parseValue(value, mode),
    });
  const boundKey = (raw: string | undefined): string | null => {
    const parsed = boundParts(raw);
    return parsed ? toDateKey(parsed.year, parsed.month, parsed.day) : null;
  };
  const minKey = boundKey(minDate);
  const maxKey = boundKey(maxDate);
  const disabledSet = new Set(
    (disabledDates ?? []).map((d) => boundKey(d)).filter(Boolean) as string[],
  );

  const isDateDisabled = (year: number, month: number, day: number) => {
    const key = toDateKey(year, month, day);
    if (minKey && key < minKey) return true;
    if (maxKey && key > maxKey) return true;
    return disabledSet.has(key);
  };

  const monthOptions = useMemo(
    () =>
      Array.from({ length: 12 }, (_, idx) => ({
        value: idx,
        label: new Intl.DateTimeFormat(locale, { month: 'long' }).format(
          new Date(2024, idx, 1)
        ),
      })),
    [locale]
  );

  const weekdayLabels = useMemo(() => {
    // Jan 7, 2024 is a Sunday; dayjs weekdaysShort gives Sun/Mon/... in en.
    const base = Array.from({ length: 7 }, (_, i) =>
      new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(
        new Date(2024, 0, 7 + i)
      )
    );
    const full = Array.from({ length: 7 }, (_, i) =>
      new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(
        new Date(2024, 0, 7 + i)
      )
    );
    const rotate = <T,>(arr: T[]) => [
      ...arr.slice(firstDay),
      ...arr.slice(0, firstDay),
    ];
    return { short: rotate(base), full: rotate(full) };
  }, [locale, firstDay]);

  // Weeks of the focused month; out-of-month cells are null (empty), as in
  // the source setupDaysGrid().
  const weeks = useMemo(() => {
    const emptyDays =
      (new Date(focused.year, focused.month, 1).getDay() - firstDay + 7) % 7;
    const total = daysInMonth(focused.year, focused.month);
    return Array.from(
      { length: Math.ceil((emptyDays + total) / 7) },
      (_, week) =>
        Array.from({ length: 7 }, (_, column) => {
          const day = week * 7 + column - emptyDays + 1;
          return day > 0 && day <= total ? day : null;
        })
    );
  }, [focused.year, focused.month, firstDay]);

  const today = new Date();
  const todayKey = toDateKey(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const selectedKey = parsedValue
    ? toDateKey(parsedValue.year, parsedValue.month, parsedValue.day)
    : null;
  const displayText = parsedValue
    ? formatDisplay(parsedValue, mode, seconds, displayFormat, locale)
    : '';

  const resolvedSuffixIcon: IconName | undefined =
    suffixIcon !== undefined
      ? suffixIcon
      : icon
        ? icon
        : undefined;

  const commitParts = (next: ParsedDateTime) => {
    const serialized = displayPartsToStored(next, {
      format,
      timezone: mode === 'datetime' ? timezone : undefined,
      locale,
      fallbackSerialize: (parts) => serializeValue(parts, mode, seconds),
    });
    lastValueRef.current = serialized;
    onChange(serialized);
  };

  const focusCalendarDate = (
    target: { year: number; month: number; day: number } = focusedRef.current
  ) => {
    window.requestAnimationFrame(() => {
      calendarRef.current
        ?.querySelector<HTMLElement>(
          `[data-date="${toDateKey(target.year, target.month, target.day)}"]`
        )
        ?.focus({ preventScroll: true });
    });
  };

  const openPanel = (focusCalendar = hasDate) => {
    if (!isInteractive) return;
    // Opening refocuses on the selected date, like togglePanelVisibility().
    if (parsedValue) {
      setFocused({
        year: parsedValue.year,
        month: parsedValue.month,
        day: parsedValue.day,
      });
      setTimeParts({
        hour: parsedValue.hour,
        minute: parsedValue.minute,
        second: parsedValue.second,
      });
    }
    setOpen(true);
    if (focusCalendar) {
      focusCalendarDate(
        parsedValue
          ? {
              year: parsedValue.year,
              month: parsedValue.month,
              day: parsedValue.day,
            }
          : focusedRef.current
      );
    }
  };

  const closePanel = (restoreFocus = false) => {
    setOpen(false);
    setDrafts({ hour: null, minute: null, second: null });
    setYearDraft(null);
    if (restoreFocus) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  };

  const clearState = () => {
    lastValueRef.current = null;
    setTimeParts({ hour: 0, minute: 0, second: 0 });
    setDrafts({ hour: null, minute: null, second: null });
    onChange(null);
  };

  const selectDate = (day: number) => {
    if (!isInteractive) return;
    if (isDateDisabled(focused.year, focused.month, day)) return;
    setFocused((prev) => ({ ...prev, day }));
    commitParts({
      year: focused.year,
      month: focused.month,
      day,
      ...timeParts,
    });
    if (closeOnDateSelection) {
      closePanel(true);
    }
  };

  const commitTimePart = (part: TimePart, raw: string) => {
    if (!isInteractive) return;
    const nextTime = { ...timePartsRef.current, [part]: wrapTimePart(part, raw) };
    setTimeParts(nextTime);
    setDrafts((prev) => ({ ...prev, [part]: null }));
    const base = parsedValue ?? {
      ...focusedRef.current,
      ...timePartsRef.current,
    };
    if (hasDate && isDateDisabled(base.year, base.month, base.day)) return;
    commitParts({ ...base, ...nextTime });
  };

  const handleTimeInput = (part: TimePart, raw: string) => {
    setDrafts((prev) => ({ ...prev, [part]: raw }));
    const existing = commitTimers.current[part];
    if (existing) window.clearTimeout(existing);
    // Alpine x-model.debounce defaults to 250ms.
    commitTimers.current[part] = window.setTimeout(() => {
      commitTimePart(part, raw);
    }, 250);
  };

  const flushTimeInput = (part: TimePart) => {
    const existing = commitTimers.current[part];
    if (existing) window.clearTimeout(existing);
    const draft = drafts[part];
    if (draft !== null) commitTimePart(part, draft);
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!isInteractive) return;
    if (
      event.key === 'Backspace' ||
      event.key === 'Delete' ||
      event.key === 'Clear'
    ) {
      event.preventDefault();
      event.stopPropagation();
      clearState();
      return;
    }
    if (
      ['Enter', ' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(
        event.key
      ) &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      event.preventDefault();
      event.stopPropagation();
      if (open) {
        if (hasDate) focusCalendarDate();
      } else {
        openPanel();
      }
    }
  };

  const handleCalendarKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const isRtl =
      calendarRef.current &&
      getComputedStyle(calendarRef.current).direction === 'rtl';
    const weekDay =
      (new Date(focused.year, focused.month, focused.day).getDay() -
        firstDay +
        7) %
      7;
    let next: { year: number; month: number; day: number } | null = null;

    switch (event.key) {
      case 'ArrowLeft':
        next = addDays(focused, isRtl ? 1 : -1);
        break;
      case 'ArrowRight':
        next = addDays(focused, isRtl ? -1 : 1);
        break;
      case 'ArrowUp':
        next = addDays(focused, -7);
        break;
      case 'ArrowDown':
        next = addDays(focused, 7);
        break;
      case 'Home':
        next = addDays(focused, -weekDay);
        break;
      case 'End':
        next = addDays(focused, 6 - weekDay);
        break;
      case 'PageUp':
      case 'PageDown': {
        const delta =
          (event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1);
        const d = new Date(focused.year, focused.month + delta, 1);
        next = {
          year: d.getFullYear(),
          month: d.getMonth(),
          day: clampDay(d.getFullYear(), d.getMonth(), focused.day),
        };
        break;
      }
      case 'Enter':
      case ' ':
        event.preventDefault();
        event.stopPropagation();
        selectDate(focused.day);
        return;
      default:
        return;
    }

    event.preventDefault();
    event.stopPropagation();
    setFocused(next);
    window.requestAnimationFrame(() => {
      calendarRef.current
        ?.querySelector<HTMLElement>(
          `[data-date="${toDateKey(next.year, next.month, next.day)}"]`
        )
        ?.focus({ preventScroll: true });
    });
  };

  const calendarLabel = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(focused.year, focused.month, 1));

  const dayLabel = (day: number) =>
    new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(focused.year, focused.month, day));

  const nativeType =
    mode === 'date' ? 'date' : mode === 'time' ? 'time' : 'datetime-local';
  // Native inputs speak their own value grammar; convert display wall
  // parts to/from it so format/timezone apply in native mode too.
  const toNativeValue = (parts: ParsedDateTime | null): string => {
    if (!parts) return '';
    const datePart = toDateKey(parts.year, parts.month, parts.day);
    const timePart = seconds
      ? `${pad2(parts.hour)}:${pad2(parts.minute)}:${pad2(parts.second)}`
      : `${pad2(parts.hour)}:${pad2(parts.minute)}`;
    if (mode === 'date') return datePart;
    if (mode === 'time') return timePart;
    return `${datePart}T${timePart}`;
  };
  const nativeValue = toNativeValue(parsedValue);
  const nativeMin = toNativeValue(boundParts(minDate)) || undefined;
  const nativeMax = toNativeValue(boundParts(maxDate)) || undefined;
  const showDatalist =
    native && !isDisabled && !readOnly && datalist && datalist.length > 0;

  const timeInput = (part: TimePart, step: number, labelText: string) => (
    <input
      type="number"
      inputMode="numeric"
      aria-label={labelText}
      min={0}
      max={TIME_MAX[part]}
      step={step}
      value={drafts[part] ?? String(timeParts[part]).padStart(2, '0')}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => handleTimeInput(part, event.target.value)}
      onPaste={(event) => {
        // Pasting "12:30" / "12:30:45" into any segment distributes the
        // parts instead of being rejected by the number input.
        const text = event.clipboardData.getData('text');
        const groups = text.match(/\d+/g);
        if (!groups || groups.length < 2) return;
        event.preventDefault();
        const order: TimePart[] = ['hour', 'minute', 'second'];
        const start = order.indexOf(part);
        const nextTime = { ...timePartsRef.current };
        groups.slice(0, order.length - start).forEach((group, offset) => {
          const target = order[start + offset];
          nextTime[target] = wrapTimePart(target, group);
        });
        setTimeParts(nextTime);
        setDrafts({ hour: null, minute: null, second: null });
        const base = parsedValue ?? { ...focusedRef.current, ...timePartsRef.current };
        if (hasDate && isDateDisabled(base.year, base.month, base.day)) return;
        commitParts({ ...base, ...nextTime });
      }}
      onBlur={() => flushTimeInput(part)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          flushTimeInput(part);
        }
      }}
      className="fi-fo-date-time-picker-time-input"
    />
  );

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
        onKeyDown={(event) => {
          if (open && event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            closePanel(true);
          }
        }}
        onBlur={(event) => {
          if (
            open &&
            !event.currentTarget.contains(
              event.relatedTarget as Node | null
            ) &&
            !isInsideFloatingPortal(event.relatedTarget)
          ) {
            closePanel();
          }
        }}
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
              step={
                hasTime
                  ? seconds
                    ? secondsStep
                    : minutesStep > 1
                      ? minutesStep * 60
                      : undefined
                  : undefined
              }
              value={nativeValue}
              min={nativeMin}
              max={nativeMax}
              list={showDatalist ? `${id}-list` : undefined}
              disabled={isDisabled}
              readOnly={readOnly}
              required={required}
              autoFocus={autofocus}
              placeholder={placeholder}
              aria-invalid={hasErrors ? true : undefined}
              aria-describedby={describedBy}
              onChange={(event) => {
                const raw = event.target.value;
                if (!raw) {
                  lastValueRef.current = null;
                  onChange(null);
                  return;
                }
                const parts = parseValue(raw, mode);
                if (parts) commitParts(parts);
              }}
              className="fi-input"
            />
          ) : (
            <input
              ref={triggerRef}
              id={id}
              name={name}
              type="text"
              role="combobox"
              aria-haspopup="dialog"
              aria-controls={`${id}-panel`}
              aria-expanded={open}
              readOnly
              disabled={isDisabled}
              value={displayText}
              placeholder={placeholder}
              aria-invalid={hasErrors ? true : undefined}
              aria-describedby={describedBy}
              onClick={() => {
                if (!isInteractive) return;
                if (open) closePanel();
                else openPanel();
              }}
              onKeyDown={handleTriggerKeyDown}
              className="fi-fo-date-time-picker-trigger fi-fo-date-time-picker-display-text-input"
            />
          )}
        </InputWrapper>

        {showDatalist && (
          <datalist id={`${id}-list`}>
            {datalist.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
        )}

        {!native && open && isInteractive && (
          <FloatingPortal anchorRef={containerRef} offset={8} className="fi-fo-date-time-picker">
          <div
            id={`${id}-panel`}
            role="dialog"
            aria-label={
              typeof label === 'string'
                ? label
                : mode === 'time'
                  ? 'Time picker'
                  : 'Calendar picker'
            }
            className="fi-fo-date-time-picker-panel"
          >
            {hasDate && (
              <>
                <div className="fi-fo-date-time-picker-panel-header">
                  <select
                    aria-label="Month"
                    value={focused.month}
                    onChange={(event) => {
                      const month = Number(event.target.value);
                      setFocused((prev) => ({
                        ...prev,
                        month,
                        day: clampDay(prev.year, month, prev.day),
                      }));
                    }}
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
                    inputMode="numeric"
                    aria-label="Year"
                    value={yearDraft ?? String(focused.year)}
                    onChange={(event) => {
                      // Source watcher: truncate past 4 chars, apply only
                      // once a full 4-digit year is present.
                      const raw = event.target.value.slice(0, 4);
                      setYearDraft(raw);
                      if (raw.length === 4 && Number.isInteger(Number(raw))) {
                        const year = Number(raw);
                        setFocused((prev) => ({
                          ...prev,
                          year,
                          day: clampDay(year, prev.month, prev.day),
                        }));
                      }
                    }}
                    onBlur={() => setYearDraft(null)}
                    className="fi-fo-date-time-picker-year-input"
                  />
                </div>

                <div
                  aria-live="polite"
                  aria-atomic="true"
                  className="fi-fo-date-time-picker-calendar-description"
                >
                  {calendarLabel}
                </div>

                <div
                  ref={calendarRef}
                  role="grid"
                  tabIndex={-1}
                  aria-label={calendarLabel}
                  onKeyDown={handleCalendarKeyDown}
                  className="fi-fo-date-time-picker-calendar"
                >
                  <div
                    role="row"
                    className="fi-fo-date-time-picker-calendar-header"
                  >
                    {weekdayLabels.short.map((day, idx) => (
                      <div
                        key={idx}
                        role="columnheader"
                        aria-label={weekdayLabels.full[idx]}
                        className="fi-fo-date-time-picker-calendar-header-day"
                      >
                        {day}
                      </div>
                    ))}
                  </div>
                  {weeks.map((week, weekIndex) => (
                    <div
                      key={weekIndex}
                      role="row"
                      className="fi-fo-date-time-picker-calendar-week"
                    >
                      {week.map((day, dayIndex) => {
                        if (day === null) {
                          return <div key={`empty-${dayIndex}`} role="gridcell" />;
                        }
                        const key = toDateKey(focused.year, focused.month, day);
                        const cellDisabled = isDateDisabled(
                          focused.year,
                          focused.month,
                          day
                        );
                        const isSelected = key === selectedKey;
                        const isToday = key === todayKey;
                        return (
                          <div
                            key={key}
                            role="gridcell"
                            data-date={key}
                            aria-label={dayLabel(day)}
                            aria-selected={isSelected}
                            aria-current={isToday ? 'date' : undefined}
                            aria-disabled={cellDisabled}
                            tabIndex={focused.day === day ? 0 : -1}
                            onFocus={() =>
                              setFocused((prev) =>
                                prev.day === day ? prev : { ...prev, day }
                              )
                            }
                            onClick={(event) => {
                              event.currentTarget.focus();
                              selectDate(day);
                            }}
                            className={[
                              'fi-fo-date-time-picker-calendar-day',
                              isToday
                                ? 'fi-fo-date-time-picker-calendar-day-today'
                                : '',
                              focused.day === day ? 'fi-focused' : '',
                              isSelected ? 'fi-selected' : '',
                              cellDisabled ? 'fi-disabled' : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                          >
                            {day}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </>
            )}

            {hasTime && (
              <div className="fi-fo-date-time-picker-time-inputs">
                {timeInput('hour', hoursStep, 'Hour')}
                <span className="fi-fo-date-time-picker-time-input-separator">
                  :
                </span>
                {timeInput('minute', minutesStep, 'Minute')}
                {seconds && (
                  <>
                    <span className="fi-fo-date-time-picker-time-input-separator">
                      :
                    </span>
                    {timeInput('second', secondsStep, 'Second')}
                  </>
                )}
              </div>
            )}
          </div>
          </FloatingPortal>
        )}
      </div>
    </FieldWrapper>
  );
}
