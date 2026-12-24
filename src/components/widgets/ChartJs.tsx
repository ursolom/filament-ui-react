/**
 * ChartJs — real Chart.js renderer for WIDGET-004..012 (the original is
 * Chart.js-backed). Colours resolve from design-token CSS vars at draw
 * time so Demo/Production themes and dark mode recolour correctly.
 * Falls back to ChartSvg when canvas/Chart.js is unavailable (tests/SSR).
 *
 * Dataset colours (WIDGET-004 §5): border color-500 (dark color-400),
 * fill color-50 (dark color-400 at 10%). Tokens are oklch() values, so
 * alpha must be applied inside the colour function — appending a hex
 * alpha suffix (`${color}26`) produces an invalid colour that canvas
 * silently renders as solid black.
 */
import { useEffect, useRef, useState } from 'react';
import type { FilamentColor } from '../primitives/colors';
import { ChartSvg, type ChartSvgProps } from './ChartSvg';

const PALETTE: FilamentColor[] = ['primary', 'success', 'info', 'warning', 'danger', 'gray'];
const PIE = ['pie', 'doughnut', 'polarArea'];

function cssVar(name: string, fallback = '#3b82f6'): string {
  if (typeof window === 'undefined') return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

/**
 * Apply an alpha channel to a CSS colour in any syntax the tokens or
 * callers may produce: oklch()/rgb()/hsl() functional notation, hex,
 * or anything else via color-mix. Never string-append hex alpha to a
 * functional colour — that is invalid and canvas falls back to black.
 */
export function withAlpha(color: string, alpha: number): string {
  const value = color.trim();
  const a = Math.min(1, Math.max(0, alpha));
  const functional = value.match(/^(oklch|oklab|rgb|rgba|hsl|hsla|lab|lch)\((.*)\)$/i);
  if (functional) {
    const [, fn, inner] = functional;
    const [channels] = inner.split('/');
    // Legacy comma syntax rgb(0, 0, 0) cannot mix with slash alpha;
    // normalise to space-separated channels first.
    const normalised = channels.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
    return `${fn.toLowerCase()}(${normalised} / ${a})`;
  }
  const hex = value.match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    let digits = hex[1];
    if (digits.length === 3 || digits.length === 4) {
      digits = digits.split('').map((d) => d + d).join('');
    }
    const suffix = Math.round(a * 255).toString(16).padStart(2, '0');
    return `#${digits.slice(0, 6)}${suffix}`;
  }
  return `color-mix(in oklch, ${value} ${Math.round(a * 100)}%, transparent)`;
}

type PlainObject = Record<string, unknown>;
const isPlainObject = (v: unknown): v is PlainObject =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Deep-merge user Chart.js options over Filament defaults: plain
 *  objects merge recursively, everything else (incl. arrays/functions)
 *  replaces. This is the options() passthrough — unknown keys are
 *  forwarded to Chart.js, never dropped (audit: options ignored). */
export function mergeChartOptions(
  defaults: PlainObject,
  user: PlainObject | undefined,
): PlainObject {
  if (!user) return defaults;
  const out: PlainObject = { ...defaults };
  for (const [key, value] of Object.entries(user)) {
    out[key] =
      isPlainObject(value) && isPlainObject(out[key])
        ? mergeChartOptions(out[key] as PlainObject, value)
        : value;
  }
  return out;
}

/** Strip typed shorthand keys (already translated into defaults)
 *  so the rest can deep-merge as raw Chart.js options. */
function chartUserOptions(
  options: ChartSvgProps['options'],
): PlainObject | undefined {
  if (!options) return undefined;
  const {
    indexAxis: _indexAxis,
    cutout: _cutout,
    stacked: _stacked,
    legend: _legend,
    legendPosition: _legendPosition,
    ...rest
  } = options;
  return rest;
}

export function ChartJs(props: ChartSvgProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Live Chart.js instance + last applied signature: parent
  // re-renders hand us fresh data/options object identities every
  // time, and destroying/recreating the chart for those replayed
  // the entrance animation (chart disappeared and reappeared).
  const chartRef = useRef<{
    destroy(): void;
    update(mode?: string): void;
    data: unknown;
    options: unknown;
  } | null>(null);
  const appliedRef = useRef<string>('');
  const [failed, setFailed] = useState(false);
  const [dark, setDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark'),
  );
  const { type, data, options, color = 'primary', onDataPointClick } = props;

  // Redraw when the theme class flips so token colours re-resolve.
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { default: Chart } = await import('chart.js/auto');
        if (cancelled || !canvasRef.current) return;
        const palette = [color, ...PALETTE.filter((c) => c !== color)];
        const datasets = data.datasets.map((ds, i) => {
          const c = typeof ds.color === 'string' ? ds.color : palette[i % palette.length];
          const border = cssVar(`--${c}-${dark ? 400 : 500}`);
          const sliceColors = Array.isArray(ds.color)
            ? ds.color.map((s) => cssVar(`--${s}-${dark ? 400 : 500}`))
            : data.datasets.length === 1 && PIE.includes(type)
              ? (data.labels ?? ds.data).map((_, j) => cssVar(`--${palette[j % palette.length]}-${dark ? 400 : 500}`))
              : border;
          // Fill per WIDGET-004 §5; bars/points get a stronger tint
          // of the border colour so they stay readable at small sizes.
          const backgroundColor = PIE.includes(type)
            ? sliceColors
            : Array.isArray(sliceColors)
              ? // Per-bar colours (e.g. Project Health by status): fill
                // each bar with its own colour, not the palette primary.
                sliceColors.map((slice) => withAlpha(slice, 0.5))
              : type === 'bar' || type === 'scatter' || type === 'bubble'
                ? withAlpha(border, 0.5)
              : dark
                ? withAlpha(border, 0.1)
                : cssVar(`--${c}-50`, withAlpha(border, 0.15));
          const {
            color: _color,
            fill: _fill,
            borderDash: _dash,
            hidden: _hidden,
            label: _label,
            data: _data,
            ...extraDatasetOptions
          } = ds;
          return {
            label: ds.label,
            data: ds.data,
            borderColor: sliceColors,
            backgroundColor,
            // Filled area is a dataset variant (line spec §3), not a
            // default; radar keeps its area so series stay readable.
            fill: ds.fill ?? type === 'radar',
            borderDash: ds.borderDash,
            tension: 0.4,
            pointStyle: 'circle' as const,
            pointRadius: type === 'scatter' || type === 'bubble' ? 3 : 0,
            pointHoverRadius: 4,
            borderWidth: 2,
            hidden: ds.hidden,
            // Caller dataset options (tension, pointRadius, …) win.
            ...extraDatasetOptions,
          };
        });
        const nextData = { labels: data.labels, datasets: datasets as never };
        const nextOptions = mergeChartOptions({
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: options?.indexAxis,
            cutout: options?.cutout,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: {
                display: options?.legend ?? data.datasets.length > 1,
                position: options?.legendPosition ?? 'bottom',
                labels: {
                  color: cssVar(dark ? '--gray-400' : '--gray-500', '#71717a'),
                  usePointStyle: true,
                  pointStyle: 'circle',
                  // Without explicit box sizes Chart.js draws the
                  // legend point at its 40px default box — huge dots.
                  boxWidth: 6,
                  boxHeight: 6,
                  padding: 16,
                  font: { size: 12 },
                },
              },
              tooltip: {
                backgroundColor: 'rgba(0,0,0,0.8)',
                titleColor: '#fff',
                bodyColor: '#fff',
                borderColor: 'rgba(255,255,255,0.2)',
                borderWidth: 1,
              },
            },
            scales:
              type === 'pie' || type === 'doughnut'
                ? undefined
                : type === 'radar' || type === 'polarArea'
                  ? {
                      r: {
                        grid: { color: cssVar(dark ? '--gray-800' : '--gray-200', '#e4e4e7') },
                        angleLines: { color: cssVar(dark ? '--gray-800' : '--gray-200', '#e4e4e7') },
                        ticks: { color: cssVar(dark ? '--gray-400' : '--gray-500', '#71717a'), backdropColor: 'transparent' },
                        pointLabels: { color: cssVar(dark ? '--gray-400' : '--gray-500', '#71717a') },
                      },
                    }
                  : {
                      x: { stacked: options?.stacked, grid: { color: cssVar(dark ? '--gray-800' : '--gray-200', '#e4e4e7') }, ticks: { color: cssVar(dark ? '--gray-400' : '--gray-500', '#71717a') } },
                      y: { stacked: options?.stacked, grid: { color: cssVar(dark ? '--gray-800' : '--gray-200', '#e4e4e7') }, ticks: { color: cssVar(dark ? '--gray-400' : '--gray-500', '#71717a') } },
                    },
            onClick: (_e: unknown, els: { datasetIndex: number; index: number }[]) => {
              const el = els[0];
              if (el && onDataPointClick) {
                onDataPointClick({
                  datasetIndex: el.datasetIndex,
                  index: el.index,
                  label: data.labels?.[el.index],
                  value: data.datasets[el.datasetIndex].data[el.index],
                });
              }
            },
          }, chartUserOptions(options)) as never;
        const signature = JSON.stringify({ type, data: nextData, dark });
        const existing = chartRef.current;
        if (existing && appliedRef.current.split('|')[0] === type) {
          if (appliedRef.current !== `${type}|${signature}`) {
            existing.data = nextData;
            existing.options = nextOptions;
            // In-place update, no entrance animation replay.
            existing.update('none');
            appliedRef.current = `${type}|${signature}`;
          }
          return;
        }
        existing?.destroy();
        chartRef.current = new Chart(canvasRef.current, {
          type: type as never,
          data: nextData,
          options: nextOptions,
        }) as never;
        appliedRef.current = `${type}|${signature}`;
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => { cancelled = true; };
  }, [type, data, options, color, onDataPointClick, dark]);

  // Destroy only on unmount, never on data/options identity churn.
  useEffect(
    () => () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    },
    [],
  );

  if (failed) return <ChartSvg {...props} />;
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 220 }}>
      {/* Data is exposed by ChartWidget's assistive table; canvas is visual. */}
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
