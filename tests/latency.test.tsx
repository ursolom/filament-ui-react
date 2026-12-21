/**
 * Phase 7 QA — simulated latency config/wrapper/hook.
 */
import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  fetchSimulated,
  getSimulatedLatencyMs,
  setSimulatedLatencyMs,
  useSimulatedLoading,
} from '../src/demo/latency';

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
});
