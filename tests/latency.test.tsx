/**
 * Phase 7 QA — simulated latency config/wrapper/hook.
 */
import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DemoRoot } from '../src/demo/DemoRoot';
import {
  fetchSimulated,
  getSimulatedLatencyMs,
  setSimulatedLatencyMs,
  useSimulatedLoading,
} from '../src/demo/lib/latency';

afterEach(() => setSimulatedLatencyMs(0));

describe('simulated latency', () => {
  it('defaults are configurable via setter', () => {
    setSimulatedLatencyMs(100);
    expect(getSimulatedLatencyMs()).toBe(100);
    setSimulatedLatencyMs(0);
    expect(getSimulatedLatencyMs()).toBe(0);
  });

  it('fetchSimulated resolves after the delay with the read result', async () => {
    setSimulatedLatencyMs(30);
    const start = Date.now();
    const value = await fetchSimulated(() => 'data');
    expect(value).toBe('data');
    expect(Date.now() - start).toBeGreaterThanOrEqual(25);
  });

  it('fetchSimulated is immediate at 0ms', async () => {
    setSimulatedLatencyMs(0);
    await expect(fetchSimulated(() => 42)).resolves.toBe(42);
  });

  it('useSimulatedLoading flips true -> false', async () => {
    setSimulatedLatencyMs(30);
    function Probe() {
      const loading = useSimulatedLoading('probe');
      return <p>{loading ? 'loading' : 'ready'}</p>;
    }
    render(<Probe />);
    expect(screen.getByText('loading')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('ready')).toBeInTheDocument());
  });

  it('skeleton is immediate and visible for at least the full latency', () => {
    vi.useFakeTimers();
    try {
      setSimulatedLatencyMs(100);
      function Probe({ k }: { k: string }) {
        const loading = useSimulatedLoading(k);
        return <p>{loading ? 'loading' : 'ready'}</p>;
      }
      const { rerender } = render(<Probe k="a" />);
      // First paint is already the skeleton — no content flash.
      expect(screen.getByText('loading')).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(99));
      expect(screen.getByText('loading')).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(1));
      expect(screen.getByText('ready')).toBeInTheDocument();
      // Key change re-enters loading synchronously, same minimum.
      rerender(<Probe k="b" />);
      expect(screen.getByText('loading')).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(99));
      expect(screen.getByText('loading')).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(1));
      expect(screen.getByText('ready')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
  it('dashboard chrome and filters render immediately; skeleton only in widget region', () => {
    setSimulatedLatencyMs(1000);
    const { unmount } = render(
      <DemoRoot pathname="/admin/shop" navigate={vi.fn()} />,
    );
    // Static shell + page chrome + filter fields are present on
    // first paint, while the widget region shows the skeleton.
    expect(screen.getByTestId('dashboard-loading')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /shop dashboard/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Start date')).toBeInTheDocument();
    expect(screen.getByText('Order status')).toBeInTheDocument();
    expect(screen.getByText('Welcome')).toBeInTheDocument();
    unmount();
  });
});
