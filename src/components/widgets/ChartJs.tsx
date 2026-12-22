/**
 * ChartJs — real Chart.js renderer for WIDGET-004..012 (the original is
 * Chart.js-backed). Colours resolve from design-token CSS vars at draw
 * time so Demo/Production themes and dark mode recolour correctly.
 * Falls back to ChartSvg when canvas/Chart.js is unavailable (tests/SSR).
 */
import { useEffect, useRef, useState } from 'react';
import type { FilamentColor } from '../primitives/colors';
import { ChartSvg, type ChartSvgProps } from './ChartSvg';

const PALETTE: FilamentColor[] = ['primary', 'success', 'info', 'warning', 'danger', 'gray'];
const PIE = ['pie', 'doughnut', 'polarArea'];

function cssVar(name: string): string {
  if (typeof window === 'undefined') return '#3b82f6';
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#3b82f6';
}

export function ChartJs(props: ChartSvgProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const { type, data, options, color = 'primary', onDataPointClick } = props;

  useEffect(() => {
    let chart: { destroy(): void } | undefined;
    let cancelled = false;
    (async () => {
      try {
        const { default: Chart } = await import('chart.js/auto');
        if (cancelled || !canvasRef.current) return;
        const palette = [color, ...PALETTE.filter((c) => c !== color)];
        const dark = document.documentElement.classList.contains('dark');
        const datasets = data.datasets.map((ds, i) => {
          const c = typeof ds.color === 'string' ? ds.color : palette[i % palette.length];
          const border = cssVar(`--${c}-${dark ? 400 : 500}`);
          const sliceColors = Array.isArray(ds.color)
            ? ds.color.map((s) => cssVar(`--${s}-${dark ? 400 : 500}`))
            : data.datasets.length === 1 && PIE.includes(type)
              ? (data.labels ?? ds.data).map((_, j) => cssVar(`--${palette[j % palette.length]}-${dark ? 400 : 500}`))
              : border;
          return {
            label: ds.label,
            data: ds.data,
            borderColor: sliceColors,
            backgroundColor: PIE.includes(type)
              ? sliceColors
              : `${border}26`,
            fill: ds.fill ?? (type === 'line'),
            borderDash: ds.borderDash,
            tension: 0.4,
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
                labels: { color: cssVar(dark ? '--gray-400' : '--gray-500'), usePointStyle: true },
              },
              tooltip: { backgroundColor: 'rgba(0,0,0,0.8)', titleColor: '#fff', bodyColor: '#fff' },
            },
            scales: PIE.includes(type) || type === 'radar'
              ? undefined
              : {
                  x: { stacked: options?.stacked, grid: { color: cssVar(dark ? '--gray-800' : '--gray-200') }, ticks: { color: cssVar(dark ? '--gray-400' : '--gray-500') } },
                  y: { stacked: options?.stacked, grid: { color: cssVar(dark ? '--gray-800' : '--gray-200') }, ticks: { color: cssVar(dark ? '--gray-400' : '--gray-500') } },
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
  }, [type, data, options, color, onDataPointClick]);

  if (failed) return <ChartSvg {...props} />;
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 220 }}>
      <canvas ref={canvasRef} role="img" aria-label="Chart" />
    </div>
  );
}
