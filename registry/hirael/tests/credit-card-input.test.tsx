import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/credit-card-input';
import * as radix from '@/registry/hirael/bases/radix/components/credit-card-input';

const registry = {
  radix,
  base,
};

const VISA = { number: '4242424242424242', expiry: '', cvc: '' };

// Writes through the native setter so React's value tracker still sees a change, like a real keystroke.
const typeAt = (input: HTMLInputElement, value: string, caret: number) => {
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
  setValue?.call(input, value);
  input.setSelectionRange(caret, caret);
  fireEvent.input(input);
};

describe.each(Object.entries(registry))(
  'CreditCardInputNumber (%s)',
  (_, { CreditCardInput, CreditCardInputNumber }) => {
    const renderNumber = () => {
      render(
        <CreditCardInput defaultValue={VISA}>
          <CreditCardInputNumber />
        </CreditCardInput>,
      );
      const input = screen.getByRole('textbox', { name: 'Card number' }) as HTMLInputElement;
      input.focus();

      return input;
    };

    it('should keep the caret after a digit typed in the middle', () => {
      const input = renderNumber();
      typeAt(input, '42942 4242 4242 4242', 3);

      expect(input.value).toBe('4294 2424 2424 24242');
      expect(input.selectionStart).toBe(3);
    });

    it('should delete the digit before a group space on Backspace', () => {
      const input = renderNumber();
      input.setSelectionRange(5, 5);
      fireEvent.keyDown(input, { key: 'Backspace' });

      expect(input.value).toBe('4244 2424 2424 242');
      expect(input.selectionStart).toBe(3);
    });

    it('should delete the digit after a group space on Delete', () => {
      const input = renderNumber();
      input.setSelectionRange(4, 4);
      fireEvent.keyDown(input, { key: 'Delete' });

      expect(input.value).toBe('4242 2424 2424 242');
      expect(input.selectionStart).toBe(4);
    });
  },
);

// Two-digit year of next year, so the expiry stays in the future whenever the tests run.
const NEXT_YEAR = String((new Date().getFullYear() + 1) % 100).padStart(2, '0');

describe.each(Object.entries(registry))(
  'CreditCardInput validation (%s)',
  (_, { CreditCardInput, CreditCardInputNumber, CreditCardInputExpiry, CreditCardInputCvc }) => {
    // Types the last CVC digit and returns what the card reported for the finished value.
    const completeCard = (number: string, expiry: string) => {
      const onValueChange = vi.fn();
      render(
        <CreditCardInput defaultValue={{ number, expiry, cvc: '12' }} onValueChange={onValueChange}>
          <CreditCardInputNumber />
          <CreditCardInputExpiry />
          <CreditCardInputCvc />
        </CreditCardInput>,
      );
      typeAt(screen.getByRole('textbox', { name: 'Security code' }) as HTMLInputElement, '123', 3);

      return onValueChange.mock.lastCall?.[0];
    };

    it('should report a complete card as valid', () => {
      expect(completeCard('4242424242424242', `12/${NEXT_YEAR}`)).toMatchObject({ brand: 'visa', valid: true });
    });

    it('should flag a number that fails the checksum', () => {
      expect(completeCard('4242424242424241', `12/${NEXT_YEAR}`)).toMatchObject({ valid: false, errors: ['number'] });
    });

    it('should flag an expiry in the past', () => {
      expect(completeCard('4242424242424242', '01/20')).toMatchObject({ valid: false, errors: ['expiry'] });
    });

    it('should accept a number from a brand it does not know when the checksum passes', () => {
      expect(completeCard('9792000000000003', `12/${NEXT_YEAR}`)).toMatchObject({ brand: 'unknown', valid: true });
    });

    it('should flag a number from a brand it does not know when the checksum fails', () => {
      expect(completeCard('9792000000000004', `12/${NEXT_YEAR}`)).toMatchObject({ brand: 'unknown', valid: false });
    });
  },
);
