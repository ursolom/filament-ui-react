/**
 * Regression: Wizard step inputs froze (controlled value + no-op onChange
 * in docs, fields never bound to schema state). Fields now bind by name
 * inside Schema/Wizard/Tabs and fall back to internal state standalone.
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TextInput } from '../src/components/forms/TextInput';
import { Textarea } from '../src/components/forms/Textarea';
import { Fieldset } from '../src/components/schemas/Fieldset';
import { Group } from '../src/components/schemas/Group';
import { Schema } from '../src/components/schemas/schema';
import { Section } from '../src/components/schemas/Section';
import { Tabs } from '../src/components/schemas/Tabs';
import { Wizard } from '../src/components/schemas/Wizard';

describe('Wizard input editing', () => {
  it('typing changes values and next/back preserves them', async () => {
    const user = userEvent.setup();
    render(
      <Wizard
        skippable
        steps={[
          {
            id: 'customer',
            label: 'Customer',
            content: (
              <TextInput name="customer_name" label="Name" defaultValue="Ada Lovelace" />
            ),
          },
          {
            id: 'shipping',
            label: 'Shipping',
            content: <TextInput name="city" label="City" defaultValue="Amsterdam" />,
          },
          { id: 'review', label: 'Review', content: <p>Review</p> },
        ]}
      />,
    );

    const name = screen.getByLabelText(/name/i);
    await user.clear(name);
    await user.type(name, 'Grace Hopper');
    expect(name).toHaveValue('Grace Hopper');

    await user.click(screen.getByRole('button', { name: /next/i }));
    const city = screen.getByLabelText(/city/i);
    await user.clear(city);
    await user.type(city, 'Cairo');
    expect(city).toHaveValue('Cairo');

    await user.click(screen.getByRole('button', { name: /back/i }));
    expect(screen.getByLabelText(/name/i)).toHaveValue('Grace Hopper');
    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByLabelText(/city/i)).toHaveValue('Cairo');
  });

  it('validation blocks advancing until the step is valid', async () => {
    const user = userEvent.setup();
    let cityValue = '';
    render(
      <Wizard
        steps={[
          {
            id: 'shipping',
            label: 'Shipping',
            validate: () => cityValue.trim().length > 0,
            content: (
              <TextInput
                name="city"
                label="City"
                value={cityValue}
                onChange={(v) => {
                  cityValue = String(v ?? '');
                }}
              />
            ),
          },
          { id: 'review', label: 'Review', content: <p>Review step</p> },
        ]}
      />,
    );
    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(screen.getByLabelText(/city/i)).toBeVisible();
    await user.type(screen.getByLabelText(/city/i), 'Cairo');
    await user.click(screen.getByRole('button', { name: /next/i }));
    expect(await screen.findByText('Review step')).toBeVisible();
  });
});

describe('schema container input binding', () => {
  it('Schema defaultState binds fields by name', async () => {
    const user = userEvent.setup();
    const onStateChange = vi.fn();
    render(
      <Schema
        defaultState={{ name: 'Ada', country: 'Netherlands' }}
        onStateChange={onStateChange}
      >
        <TextInput name="name" label="Name" />
        <TextInput name="country" label="Country" />
      </Schema>,
    );
    const country = screen.getByLabelText(/country/i);
    expect(country).toHaveValue('Netherlands');
    await user.clear(country);
    await user.type(country, 'Egypt');
    expect(country).toHaveValue('Egypt');
    expect(onStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: 'Ada', country: 'Egypt' }),
    );
  });

  it('Tabs, Section, Fieldset and Group inputs are editable standalone', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Tabs
          label="Tabs"
          tabs={[
            {
              id: 'a',
              label: 'A',
              content: <TextInput name="tab_city" label="Tab city" defaultValue="Amsterdam" />,
            },
          ]}
        />
        <Section heading="Section">
          <TextInput name="section_city" label="Section city" defaultValue="Amsterdam" />
        </Section>
        <Fieldset label="Address">
          <TextInput name="street" label="Street" defaultValue="Herengracht 420" />
        </Fieldset>
        <Group>
          <Textarea name="notes" label="Notes" defaultValue="hello" />
        </Group>
      </>,
    );
    for (const [label, next] of [
      [/tab city/i, 'Cairo'],
      [/section city/i, 'Giza'],
      [/street/i, 'Tahrir St'],
      [/notes/i, 'world'],
    ] as const) {
      const input = screen.getByLabelText(label);
      await user.clear(input);
      await user.type(input, next);
      expect(input).toHaveValue(next);
    }
  });

  it('standalone TextInput without onChange is editable, not frozen', async () => {
    const user = userEvent.setup();
    render(<TextInput name="city" label="City" value="Amsterdam" />);
    const city = screen.getByLabelText(/city/i);
    await user.clear(city);
    await user.type(city, 'Cairo');
    expect(city).toHaveValue('Cairo');
  });
});
