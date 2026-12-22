/**
 * Floating portal layer: every popup portals to document.body at the
 * --z-floating layer (above cards/modals), unclipped by ancestors.
 * Regression: DateTimePicker calendar rendered UNDER a stat card.
 */
import { readFileSync } from 'node:fs';
import { useRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  FloatingPortal,
  computeFloatingPosition,
  isInsideFloatingPortal,
} from '../src/components/primitives/FloatingPortal';
import { Dropdown, DropdownList, DropdownListItem } from '../src/components/primitives/Dropdown';
import { Select } from '../src/components/forms/Select';
import { DateTimePicker } from '../src/components/forms/DateTimePicker';
import { ColorPicker } from '../src/components/forms/ColorPicker';

function Harness() {
  const anchorRef = useRef<HTMLButtonElement>(null);
  return (
    <div style={{ overflow: 'hidden' }}>
      <button ref={anchorRef} type="button">
        Anchor
      </button>
      <FloatingPortal anchorRef={anchorRef}>
        <div>Floating panel</div>
      </FloatingPortal>
    </div>
  );
}

describe('FloatingPortal', () => {
  it('portals to document.body outside the clipping ancestor', () => {
    const { container } = render(<Harness />);
    const panel = screen.getByText('Floating panel');
    const portal = panel.closest('[data-floating-portal]');
    expect(portal).not.toBeNull();
    expect(portal?.parentElement).toBe(document.body);
    expect(container.contains(panel)).toBe(false);
    expect(portal).toHaveClass('fi-floating-portal');
    expect(isInsideFloatingPortal(panel)).toBe(true);
    expect(isInsideFloatingPortal(document.body)).toBe(false);
  });

  it('z-index token sits above modal layers', () => {
    const tokens = readFileSync('src/tokens/tokens.css', 'utf8');
    const floating = Number(tokens.match(/--z-floating:\s*(\d+)/)?.[1]);
    const modalContent = Number(tokens.match(/--z-modal-content:\s*(\d+)/)?.[1]);
    expect(floating).toBeGreaterThan(modalContent);
    const primitives = readFileSync(
      'src/components/primitives/primitives.css',
      'utf8'
    );
    expect(primitives).toContain('z-index: var(--z-floating)');
  });

  it('computeFloatingPosition flips above at viewport bottom and shifts', () => {
    const anchor = { top: 700, bottom: 736, left: 900, right: 1000, width: 100, height: 36 };
    const pos = computeFloatingPosition(
      anchor,
      { width: 224, height: 200 },
      'bottom-start',
      8,
      { width: 1024, height: 768 },
      false
    );
    expect(pos.placement).toBe('top-start');
    expect(pos.top).toBe(700 - 200 - 8);
    expect(pos.left).toBeLessThanOrEqual(1024 - 224 - 8);
  });

  it('computeFloatingPosition mirrors start alignment in RTL', () => {
    const anchor = { top: 100, bottom: 136, left: 400, right: 600, width: 200, height: 36 };
    const pos = computeFloatingPosition(
      anchor,
      { width: 200, height: 100 },
      'bottom-start',
      8,
      { width: 1024, height: 768 },
      true
    );
    expect(pos.left).toBe(400);
    expect(pos.top).toBe(144);
  });
});

describe('popups render in the floating layer', () => {
  it('Dropdown panel is a direct body portal', async () => {
    render(
      <Dropdown trigger={<button type="button">Menu</button>}>
        <DropdownList>
          <DropdownListItem>Edit</DropdownListItem>
        </DropdownList>
      </Dropdown>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }));
    const item = await screen.findByText('Edit');
    expect(item.closest('[data-floating-portal]')?.parentElement).toBe(document.body);
  });

  it('Select dropdown is a direct body portal', async () => {
    render(
      <Select
        name="status"
        label="Status"
        value={null}
        onChange={() => {}}
        searchable
        options={[
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Beta' },
        ]}
      />
    );
    await userEvent.click(screen.getByRole('combobox'));
    const option = await screen.findByText('Alpha');
    expect(option.closest('[data-floating-portal]')?.parentElement).toBe(document.body);
  });

  it('DateTimePicker calendar is a direct body portal (stat-card regression)', async () => {
    render(
      <DateTimePicker
        name="starts_at"
        label="Starts at"
        value="2026-12-21 09:30:00"
        onChange={() => {}}
      />
    );
    await userEvent.click(screen.getByLabelText(/starts at/i));
    const panel = await screen.findByRole('dialog');
    expect(panel.closest('[data-floating-portal]')?.parentElement).toBe(document.body);
  });

  it('ColorPicker panel is a direct body portal', async () => {
    render(
      <ColorPicker name="color" label="Color" value="#3b82f6" onChange={() => {}} />
    );
    await userEvent.click(screen.getByLabelText(/color/i));
    const panel = await screen.findByRole('dialog', { name: /color picker/i });
    expect(panel.closest('[data-floating-portal]')?.parentElement).toBe(document.body);
  });
});
