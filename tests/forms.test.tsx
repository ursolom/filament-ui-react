/**
 * Phase 7 QA — form validation surface, ColorPicker, Slider
 * (vertical), DateTimePicker hour entry.
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { TextInput } from '../src/components/forms/TextInput';
import { ColorPicker } from '../src/components/forms/ColorPicker';
import { Slider } from '../src/components/forms/Slider';
import { DateTimePicker } from '../src/components/forms/DateTimePicker';

describe('TextInput validation surface', () => {
  it('links error via aria and marks invalid', () => {
    render(
      <TextInput
        name="email"
        label="Email"
        value=""
        onChange={() => {}}
        required
        error="Email is required"
      />,
    );
    const input = screen.getByLabelText(/email/i);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    const describedBy = input.getAttribute('aria-describedby') ?? '';
    expect(describedBy.length).toBeGreaterThan(0);
  });

  it('typing emits onChange', async () => {
    const onChange = vi.fn();
    render(<TextInput name="name" label="Name" value="" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText(/name/i), 'A');
    expect(onChange).toHaveBeenCalledWith('A');
  });
});

describe('ColorPicker', () => {
  it('opens panel with saturation/hue controls', async () => {
    render(
      <ColorPicker name="color" label="Color" value="#3b82f6" onChange={() => {}} />,
    );
    const trigger = screen.getByLabelText(/color/i);
    await userEvent.click(trigger);
    expect(
      await screen.findByLabelText(/saturation and brightness/i),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^hue$/i)).toBeInTheDocument();
  });
});

describe('Slider', () => {
  it('vertical orientation renders handle(s) with tooltip value', async () => {
    render(
      <Slider
        name="volume"
        label="Volume"
        value={40}
        min={0}
        max={100}
        vertical
        tooltips
        onChange={() => {}}
      />,
    );
    await waitFor(() =>
      expect(document.querySelector('.noUi-vertical')).not.toBeNull(),
    );
    expect(document.querySelector('.noUi-handle')).not.toBeNull();
  });

  it('horizontal renders without vertical class', async () => {
    render(
      <Slider name="level" label="Level" value={10} min={0} max={50} onChange={() => {}} />,
    );
    await waitFor(() =>
      expect(document.querySelector('.noUi-horizontal')).not.toBeNull(),
    );
  });
});

describe('DateTimePicker', () => {
  it('hour input accepts a new hour value', async () => {
    function Harness() {
      const [value, setValue] = useState<string | null>('2026-12-21 09:30:00');
      return (
        <DateTimePicker
          name="starts_at"
          label="Starts at"
          value={value}
          onChange={setValue}
        />
      );
    }
    render(<Harness />);
    const trigger = screen.getByLabelText(/starts at/i);
    await userEvent.click(trigger);
    const hour = await screen.findByLabelText(/hour/i);
    await userEvent.clear(hour);
    await userEvent.type(hour, '14');
    await waitFor(() => expect((hour as HTMLInputElement).value).toContain('14'));
  });
});

describe('Select multiple badges', () => {
  it('does not nest the badge delete button inside a button trigger', async () => {
    const { Select } = await import('../src/components/forms/Select');
    const { container } = render(
      <Select
        name="categories"
        label="Categories"
        multiple
        searchable
        value={['a']}
        onChange={() => {}}
        options={[
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Beta' },
        ]}
      />,
    );
    // Regression: trigger was a <button> containing each badge's
    // delete <button> — invalid HTML, hydration error in Next.
    expect(container.querySelector('button button')).toBeNull();
    const trigger = screen.getByRole('combobox');
    expect(trigger.tagName).toBe('DIV');
    expect(screen.getByRole('button', { name: 'Remove Alpha' })).toBeTruthy();
    // Keyboard: Enter on the focused trigger opens the listbox.
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    expect(await screen.findByRole('listbox')).toBeTruthy();
  });
});
