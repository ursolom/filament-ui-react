/** Lazy Slider — noUiSlider loads only when the field renders. */
import { lazyField } from './lazy-field';
import type { SliderProps } from './slider-types';

export const Slider = lazyField<SliderProps>(
  () => import('./Slider').then((m) => ({ default: m.Slider })),
  'slider',
);
