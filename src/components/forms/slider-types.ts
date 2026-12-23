/**
 * Slider public types — isolated from the noUiSlider
 * implementation (see file-upload-types.ts for the rationale).
 */
import type { BaseFieldProps } from './types';

export interface SliderPipsConfig {
  /** Number of pip ticks including start & end (maps to noUiSlider 'count' mode) */
  count?: number;
  /** Explicit tick values (maps to noUiSlider 'values' mode) */
  values?: readonly number[];
  /** Custom label formatter */
  format?: (value: number) => string;
  /** noUiSlider pips mode (Filament PipsMode); defaults to 'range' like pips() */
  mode?: 'range' | 'steps' | 'positions' | 'count' | 'values';
  /** Pip density (Filament pips() default 10) */
  density?: number;
  /** Snap pip values to steps */
  stepped?: boolean;
}

export interface SliderProps extends Omit<BaseFieldProps, 'placeholder'> {
  /** Controlled single value or multi-handle array */
  value?: number | number[];
  /** Change callback matching single or multi-handle shape */
  onChange?: (value: number | number[]) => void;
  /** Initial value when uncontrolled / schema-bound by name */
  defaultValue?: number | number[];
  /** Minimum value */
  min: number;
  /** Maximum value */
  max: number;
  /** Step increment */
  step?: number;
  /** Decimal places for formatting tooltips/pips */
  decimalPlaces?: number;
  /** Vertical orientation */
  vertical?: boolean;
  /** Orientation alias for `vertical` (additive) */
  orientation?: 'horizontal' | 'vertical';
  /** Render scale pips */
  pips?: boolean | SliderPipsConfig;
  /** Render value tooltips, or a formatter for them */
  tooltips?: boolean | ((value: number) => string);
  /** Highlight track fill: true/false, or per-segment like Filament fillTrack([...]) */
  fillTrack?: boolean | boolean[];
  /** Optional minimum difference between adjacent handles (noUiSlider margin) */
  minDifference?: number;
  /** Optional maximum difference between adjacent handles (noUiSlider limit) */
  maxDifference?: number;
  /** noUiSlider behaviour string, e.g. 'tap-drag' (Filament Behavior enum) */
  behavior?: string;
  /** Right-to-left direction */
  rtl?: boolean;
  /**
   * Non-linear range points (nonLinearPoints()): noUiSlider range
   * map, e.g. { min: 0, '50%': 100, max: 1000 } or with per-segment
   * steps { '50%': [100, 10] }. Overrides min/max when given.
   */
  nonLinearPoints?: Record<string, number | [number, number?]>;
  /** Range padding (rangePadding()): value units kept from the edges */
  rangePadding?: number | [number, number];
}
