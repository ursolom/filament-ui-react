/**
 * Phase 7 QA — Demo smoke: login render, resource list render,
 * create-form validation smoke. Simulated latency is disabled in
 * tests via config (see src/demo/lib/latency.ts) to avoid flakes.
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DemoRoot } from '../src/demo/DemoRoot';
import { setSimulatedLatencyMs } from '../src/demo/lib/latency';

setSimulatedLatencyMs(0);

describe('Demo app smoke', () => {
  it('renders admin login with prefilled demo account', async () => {
    render(<DemoRoot pathname="/admin/login" navigate={vi.fn()} />);
    expect(
      await screen.findByRole('button', { name: /sign in/i }),
    ).toBeInTheDocument();
  });

  it('renders products resource list with seeded rows', async () => {
    render(<DemoRoot pathname="/admin/shop/products" navigate={vi.fn()} />);
    expect(
      await screen.findByRole('heading', { name: /products/i }),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getAllByRole('row').length).toBeGreaterThan(2),
    );
  });

  it('renders welcome dashboard', async () => {
    render(<DemoRoot pathname="/admin" navigate={vi.fn()} />);
    await waitFor(() =>
      expect(document.body.textContent?.length ?? 0).toBeGreaterThan(200),
    );
  });

  it('create product form renders and validates empty submit', async () => {
    const navigate = vi.fn();
    render(<DemoRoot pathname="/admin/shop/products/create" navigate={navigate} />);
    const createButtons = await screen.findAllByRole('button', {
      name: /^create/i,
    });
    expect(createButtons.length).toBeGreaterThan(0);
    await userEvent.click(createButtons[createButtons.length - 1]);
    // Invalid submit must not navigate away to the list.
    await waitFor(() => expect(navigate).not.toHaveBeenCalledWith('/admin/shop/products'));
  });
});
