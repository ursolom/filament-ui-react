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
  const functional = value.match(/^(oklch|oklab|rgb|rgba|hsl|hsla|lab|lch)\((.*)\)$/i);
  if (functional) {
    const [, fn, inner] = functional;
    const [channels] = inner.split('/');
    return `${fn.toLowerCase()}(${channels.trim()} / ${alpha})`;
  }
  const hex = value.match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    let digits = hex[1];
    if (digits.length === 3 || digits.length === 4) {
      digits = digits.split('').map((d) => d + d).join('');
    }
    const suffix = Math.round(alpha * 255).toString(16).padStart(2, '0');
    return `#${digits.slice(0, 6)}${suffix}`;
  }
  return `color-mix(in oklch, ${value} ${Math.round(alpha * 100)}%, transparent)`;
}

export function ChartJs(props: ChartSvgProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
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
    let chart: { destroy(): void } | undefined;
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
          return {
            label: ds.label,
            data: ds.data,
            borderColor: sliceColors,
            backgroundColor,
            fill: ds.fill ?? (type === 'line' || type === 'radar'),
            borderDash: ds.borderDash,
            tension: 0.4,
            pointStyle: 'circle' as const,
            pointRadius: type === 'scatter' || type === 'bubble' ? 3 : 0,
            pointHoverRadius: 4,
            borderWidth: 2,
            hidden: ds.hidden,
          };
        });
        chart = new Chart(canvasRef.current, {
          type: type as never,
          data: { labels: data.labels, datasets: datasets as never },
          options: {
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
              tooltip: { backgroundColor: 'rgba(0,0,0,0.8)', titleColor: '#fff', bodyColor: '#fff' },
            },
            scales: PIE.includes(type) || type === 'radar'
              ? undefined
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
          } as never,
        }) as { destroy(): void };
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => { cancelled = true; chart?.destroy(); };
  }, [type, data, options, color, onDataPointClick, dark]);

  if (failed) return <ChartSvg {...props} />;
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 220 }}>
      <canvas ref={canvasRef} role="img" aria-label="Chart" />
    </div>
  );
}
