/**
 * Slider — FORM-023-001
 *
 * Pinned source:
 * - packages/forms/src/Components/Slider.php (656 lines)
 * - packages/forms/resources/css/components/slider.css
 * - packages/forms/resources/js/components/slider.js (noUiSlider)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - .fi-fo-slider container: rounded-lg ring-1 gray-950/10 dark white/20 shadow-sm.
 * - Track: bg-gray-950/5 dark white/5 rounded-lg.
 * - Connect: bg-primary-500 dark primary-600.
 * - Handle: rounded-lg border gray-950/10 bg-white dark gray-700, focus outline-2 primary-600.
 * - Tooltip: rounded-md bg-white dark gray-800 shadow-sm ring-1.
 * - Vertical: h-40 mt-4 (ms-10 with tooltips); horizontal pips mb-8, tooltips mt-10.
 *
 * Cursor contract:
 * - Enabled handle & pip labels: cursor-pointer.
 * - Disabled handle & pip labels: cursor-default opacity-70.
 *
 * INFERRED / TODO-VERIFY:
 * - Pure React pointer-drag + keyboard implementation (no noUiSlider package installed).
 * - Default step (1), decimalPlaces (0), and exact handle dimensions (noUiSlider CSS)
 *   are marked TODO-VERIFY per spec §13.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import {
  useCallback,
  useId,
  useMemo,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export interface SliderPipsConfig {
  /** Number of pip ticks including start & end (default 5) */
  count?: number;
  /** Optional explicit tick values */
  values?: readonly number[];
  /** Custom label formatter */
  format?: (value: number) => string;
}

export interface SliderProps extends Omit<BaseFieldProps, 'placeholder'> {
  /** Controlled single value or multi-handle array */
  value: number | number[];
  /** Change callback matching single or multi-handle shape */
  onChange: (value: number | number[]) => void;
  /** Minimum value */
  min: number;
  /** Maximum value */
  max: number;
  /** Step increment (default 1 — TODO-VERIFY) */
  step?: number;
  /** Decimal places for formatting tooltips/pips (default 0 — TODO-VERIFY) */
  decimalPlaces?: number;
  /** Vertical orientation */
  vertical?: boolean;
  /** Render scale pips */
  pips?: boolean | SliderPipsConfig;
  /** Render value tooltips above/beside handles */
  tooltips?: boolean;
  /** Highlight track fill (single handle fills start->handle; range fills between handles) */
  fillTrack?: boolean;
  /** Optional minimum difference between adjacent handles */
  minDifference?: number;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function roundToStep(value: number, min: number, max: number, step: number): number {
  const safeStep = step > 0 ? step : 1;
  const snapped = Math.round((value - min) / safeStep) * safeStep + min;
  const precision = Math.max(
    0,
    (String(safeStep).split('.')[1] ?? '').length,
    (String(min).split('.')[1] ?? '').length
  );
  return clamp(Number(snapped.toFixed(precision)), min, max);
}

export function Slider({
  id: providedId,
  name,
  value,
  onChange,
  min,
  max,
  step = 1,
  decimalPlaces = 0,
  vertical = false,
  pips = false,
  tooltips = false,
  fillTrack = true,
  minDifference = 0,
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
}: SliderProps) {
  const autoId = useId();
  const id = providedId ?? `fi-slider-${autoId}`;
  const schema = useSchema();
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingIndexRef = useRef<number | null>(null);

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const isMulti = Array.isArray(value);
  const handles = useMemo<number[]>(
    () => (isMulti ? value.map((v) => clamp(v, min, max)) : [clamp(value, min, max)]),
    [isMulti, value, min, max]
  );

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const span = max - min || 1;
  const toPercent = useCallback(
    (val: number) => clamp(((val - min) / span) * 100, 0, 100),
    [min, span]
  );

  const formatVal = useCallback(
    (val: number) => {
      if (typeof pips === 'object' && pips.format) {
        return pips.format(val);
      }
      return decimalPlaces > 0 ? val.toFixed(decimalPlaces) : String(Math.round(val));
    },
    [pips, decimalPlaces]
  );

  const commitHandle = useCallback(
    (index: number, rawVal: number) => {
      if (isDisabled || readOnly) return;
      const snapped = roundToStep(rawVal, min, max, step);
      if (!isMulti) {
        onChange(snapped);
        return;
      }
      const next = [...handles];
      const lowBound = index > 0 ? next[index - 1] + minDifference : min;
      const highBound = index < next.length - 1 ? next[index + 1] - minDifference : max;
      next[index] = clamp(snapped, lowBound, highBound);
      onChange(next);
    },
    [handles, isDisabled, isMulti, max, min, minDifference, onChange, readOnly, step]
  );

  const pointerToValue = useCallback(
    (clientX: number, clientY: number): number => {
      const rect = trackRef.current?.getBoundingClientRect();
      if (!rect) return min;
      if (vertical) {
        const ratio = clamp((rect.bottom - clientY) / (rect.height || 1), 0, 1);
        return min + ratio * span;
      }
      const isRtl =
        typeof document !== 'undefined' &&
        (trackRef.current?.closest('[dir="rtl"]') !== null ||
          document.documentElement.dir === 'rtl');
      const rawRatio = (clientX - rect.left) / (rect.width || 1);
      const ratio = clamp(isRtl ? 1 - rawRatio : rawRatio, 0, 1);
      return min + ratio * span;
    },
    [min, span, vertical]
  );

  const handleTrackPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (isDisabled || readOnly) return;
    const nextVal = pointerToValue(event.clientX, event.clientY);
    let targetIdx = 0;
    if (handles.length > 1) {
      let bestDist = Infinity;
      handles.forEach((h, idx) => {
        const dist = Math.abs(h - nextVal);
        if (dist < bestDist) {
          bestDist = dist;
          targetIdx = idx;
        }
      });
    }
    draggingIndexRef.current = targetIdx;
    event.currentTarget.setPointerCapture(event.pointerId);
    commitHandle(targetIdx, nextVal);
  };

  const handleTrackPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (draggingIndexRef.current === null || isDisabled || readOnly) return;
    commitHandle(draggingIndexRef.current, pointerToValue(event.clientX, event.clientY));
  };

  const handleTrackPointerUp = () => {
    draggingIndexRef.current = null;
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLDivElement>) => {
    if (isDisabled || readOnly) return;
    const current = handles[index];
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      commitHandle(index, current + step);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      commitHandle(index, current - step);
    } else if (event.key === 'Home') {
      event.preventDefault();
      commitHandle(index, min);
    } else if (event.key === 'End') {
      event.preventDefault();
      commitHandle(index, max);
    }
  };

  const pipTicks = useMemo(() => {
    if (!pips) return [];
    if (typeof pips === 'object' && pips.values && pips.values.length > 0) {
      return pips.values.map((v) => clamp(v, min, max));
    }
    const count = typeof pips === 'object' && pips.count ? Math.max(2, pips.count) : 5;
    return Array.from({ length: count }, (_, idx) => min + (span * idx) / (count - 1));
  }, [pips, min, max, span]);

  const connectStyle = useMemo(() => {
    if (!fillTrack || handles.length === 0) return null;
    const startPct = handles.length > 1 ? toPercent(Math.min(...handles)) : 0;
    const endPct = toPercent(Math.max(...handles));
    const sizePct = Math.max(0, endPct - startPct);
    if (vertical) {
      return { bottom: `${startPct}%`, height: `${sizePct}%`, insetInline: 0 };
    }
    return { insetInlineStart: `${startPct}%`, width: `${sizePct}%`, top: 0, bottom: 0 };
  }, [fillTrack, handles, toPercent, vertical]);

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
      labelTag="span"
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
        id={id}
        className={[
          'fi-fo-slider',
          vertical ? 'fi-fo-slider-vertical' : '',
          pips ? 'fi-fo-slider-has-pips' : '',
          tooltips ? 'fi-fo-slider-has-tooltips' : '',
          isDisabled ? 'fi-disabled' : '',
          hasErrors ? 'fi-invalid' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div
          ref={trackRef}
          className={`fi-fo-slider-track ${vertical ? 'fi-fo-slider-track-vertical' : ''}`.trim()}
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={handleTrackPointerUp}
          onPointerCancel={handleTrackPointerUp}
        >
          {connectStyle && <div className="fi-fo-slider-connect" style={connectStyle} />}

          {handles.map((handleVal, idx) => {
            const pct = toPercent(handleVal);
            const handlePosStyle = vertical
              ? { bottom: `${pct}%`, left: '50%', transform: 'translate(-50%, 50%)' }
              : { insetInlineStart: `${pct}%`, top: '50%' };

            return (
              <div
                key={idx}
                role="slider"
                tabIndex={isDisabled ? -1 : 0}
                autoFocus={autofocus && idx === 0}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={handleVal}
                aria-disabled={isDisabled || undefined}
                aria-invalid={hasErrors ? true : undefined}
                aria-describedby={describedBy}
                aria-labelledby={`${id}-label`}
                aria-orientation={vertical ? 'vertical' : 'horizontal'}
                onKeyDown={(event) => handleKeyDown(idx, event)}
                className={`fi-fo-slider-handle ${isDisabled ? 'fi-disabled' : ''}`.trim()}
                style={handlePosStyle}
              >
                {tooltips && (
                  <span
                    className="fi-fo-slider-tooltip"
                    style={
                      vertical
                        ? { insetInlineEnd: 'calc(100% + 0.5rem)', top: '50%', transform: 'translateY(-50%)' }
                        : { bottom: 'calc(100% + 0.5rem)', left: '50%', transform: 'translateX(-50%)' }
                    }
                  >
                    {formatVal(handleVal)}
                  </span>
                )}
              </div>
            );
          })}

          {pips &&
            pipTicks.map((tick, idx) => {
              const pct = toPercent(tick);
              return (
                <div key={idx}>
                  <span
                    className="fi-fo-slider-pip-mark"
                    style={
                      vertical
                        ? { bottom: `${pct}%`, left: '100%', width: '0.375rem', height: '1px', marginInlineStart: '0.25rem' }
                        : { insetInlineStart: `${pct}%`, top: '100%', width: '1px', height: '0.375rem', marginTop: '0.25rem' }
                    }
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    disabled={isDisabled}
                    onClick={(event) => {
                      event.stopPropagation();
                      const closestIdx = handles.reduce(
                        (best, cur, i) =>
                          Math.abs(cur - tick) < Math.abs(handles[best] - tick) ? i : best,
                        0
                      );
                      commitHandle(closestIdx, tick);
                    }}
                    className={`fi-fo-slider-pip-label ${isDisabled ? 'fi-disabled' : ''}`.trim()}
                    style={
                      vertical
                        ? { bottom: `${pct}%`, left: 'calc(100% + 0.75rem)', transform: 'translateY(50%)' }
                        : { insetInlineStart: `${pct}%`, top: 'calc(100% + 0.75rem)', transform: 'translateX(-50%)' }
                    }
                  >
                    {formatVal(tick)}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </FieldWrapper>
  );
}
