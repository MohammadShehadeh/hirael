import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import * as baseCard from '@/registry/hirael/bases/base/components/credit-card-input';
import * as baseDuration from '@/registry/hirael/bases/base/components/duration-input';
import * as baseRange from '@/registry/hirael/bases/base/components/number-range';
import * as basePhone from '@/registry/hirael/bases/base/components/phone-input';
import * as radixCard from '@/registry/hirael/bases/radix/components/credit-card-input';
import * as radixDuration from '@/registry/hirael/bases/radix/components/duration-input';
import * as radixRange from '@/registry/hirael/bases/radix/components/number-range';
import * as radixPhone from '@/registry/hirael/bases/radix/components/phone-input';
import { normalizeDigits } from '@/registry/hirael/lib/normalize-digits';

const registry = {
  radix: { ...radixCard, ...radixDuration, ...radixRange, ...radixPhone },
  base: { ...baseCard, ...baseDuration, ...baseRange, ...basePhone },
};

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const typeInto = (input: HTMLElement, value: string) => fireEvent.change(input, { target: { value } });

it('should write Arabic and Persian digits as 0-9', () => {
  expect(normalizeDigits('٠١٢٣٤٥٦٧٨٩ ۰۱۲۳۴۵۶۷۸۹ a1')).toBe('0123456789 0123456789 a1');
});

describe.each(Object.entries(registry))('Arabic digits (%s)', (_, items) => {
  it('should fill a phone number', () => {
    const onValueChange = vi.fn();
    render(
      <items.PhoneInput defaultCountry="JO" onValueChange={onValueChange}>
        <items.PhoneInputField aria-label="Phone" />
      </items.PhoneInput>,
    );
    typeInto(screen.getByRole('textbox', { name: 'Phone' }), '٠٧٩٠١٢٣٤٥٦');
    expect(onValueChange).toHaveBeenLastCalledWith('+962790123456');
  });

  it('should fill a card number', () => {
    const onValueChange = vi.fn();
    render(
      <items.CreditCardInput onValueChange={onValueChange}>
        <items.CreditCardInputNumber />
      </items.CreditCardInput>,
    );
    typeInto(screen.getByRole('textbox'), '٤٢٤٢');
    expect(onValueChange.mock.lastCall?.[0]).toMatchObject({ number: '4242' });
  });

  it('should fill a duration', () => {
    const onValueChange = vi.fn();
    render(<items.DurationInput onValueChange={onValueChange} />);
    typeInto(screen.getAllByRole('spinbutton')[0], '٥');
    expect(onValueChange).toHaveBeenLastCalledWith(5 * 3600);
  });

  it.each([
    ['٣٠', 30],
    ['12,5', 12.5],
  ])('should fill a range bound with %s', (text, expected) => {
    const onValueChange = vi.fn();
    render(
      <items.NumberRange defaultValue={[20, 60]} step={0.5} onValueChange={onValueChange}>
        <items.NumberRangeInputs />
      </items.NumberRange>,
    );
    const [min] = screen.getAllByRole('textbox');
    typeInto(min, text);
    fireEvent.blur(min);
    expect(onValueChange).toHaveBeenLastCalledWith([expected, 60]);
  });
});
