import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/currency-input';
import * as radix from '@/registry/hirael/bases/radix/components/currency-input';

const registry = {
  radix,
  base,
};

interface ClampedProps {
  onValue: (value: number | null) => void;
}

describe.each(Object.entries(registry))('CurrencyInput (%s)', (_, { CurrencyInput, CurrencyInputField }) => {
  const Clamped = ({ onValue }: ClampedProps) => {
    const [value, setValue] = React.useState<number | null>(null);

    return (
      <CurrencyInput
        value={value}
        onValueChange={(next) => {
          const clamped = next === null ? null : Math.min(next, 1000);
          onValue(clamped);
          setValue(clamped);
        }}
      >
        <CurrencyInputField aria-label="Amount" />
      </CurrencyInput>
    );
  };

  it('should keep a value the parent clamps while the field is focused', () => {
    const seen: (number | null)[] = [];
    render(<Clamped onValue={(value) => seen.push(value)} />);
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Amount' });

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: '5000' } });
    expect(input.value).toBe('1000.00');

    fireEvent.blur(input);
    expect(input.value).toBe('1,000.00');
    expect(seen).toEqual([1000]);
  });

  it('should show the grouped value at rest and plain digits while editing', () => {
    render(
      <CurrencyInput defaultValue={1234.5}>
        <CurrencyInputField aria-label="Amount" />
      </CurrencyInput>,
    );
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Amount' });
    expect(input.value).toBe('1,234.50');

    fireEvent.focus(input);
    expect(input.value).toBe('1234.50');

    fireEvent.blur(input);
    expect(input.value).toBe('1,234.50');
  });
});

describe.each(Object.entries(registry))('CurrencyInput typing (%s)', (_, { CurrencyInput, CurrencyInputField }) => {
  it.each([
    ['de-DE', '12.50', 12.5],
    ['de-DE', '12,50', 12.5],
    ['de-DE', '1.234', 1234],
    ['de-DE', '1.234,50', 1234.5],
    ['de-DE', '1,234.50', 1234.5],
    ['en-US', '12,50', 12.5],
    ['en-US', '1,234', 1234],
    ['en-US', '1,234,567', 1234567],
    ['en-US', '1,234.50', 1234.5],
    ['en-US', '0.125', 0.12],
    ['en-US', '-12.5', -12.5],
    ['en-US', '١٢٫٥٠', 12.5],
    ['ar-EG', '١٢٣', 123],
    ['ar-EG', '12.50', 12.5],
  ])('should read %s text %s as %d', (locale, text, expected) => {
    const onValueChange = vi.fn();
    render(
      <CurrencyInput locale={locale} onValueChange={onValueChange}>
        <CurrencyInputField aria-label="Amount" />
      </CurrencyInput>,
    );
    const input = screen.getByRole('textbox', { name: 'Amount' });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: text } });
    expect(onValueChange).toHaveBeenLastCalledWith(expected);
  });

  it('should replace the amount when tabbing in and typing', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <CurrencyInput defaultValue={1499.5} onValueChange={onValueChange}>
        <CurrencyInputField aria-label="Amount" />
      </CurrencyInput>,
    );
    await user.tab();
    await user.keyboard('25');
    expect(onValueChange).toHaveBeenLastCalledWith(25);
  });

  it('should keep the amount when it is typed one key at a time', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <CurrencyInput locale="de-DE" onValueChange={onValueChange}>
        <CurrencyInputField aria-label="Amount" />
      </CurrencyInput>,
    );
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Amount' });
    await user.type(input, '12.50');
    await user.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(12.5);
    expect(input.value).toBe('12,50');
  });
});
