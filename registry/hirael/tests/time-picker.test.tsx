import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/time-picker';
import * as radix from '@/registry/hirael/bases/radix/components/time-picker';

describe.each([
  ['radix', radix],
  ['base', base],
] as const)('TimePicker (%s)', (_, picker) => {
  const { TimePicker, TimePickerContent, TimePickerTrigger } = picker;

  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const setup = async (
    props: Partial<radix.TimePickerProps> = {},
    isTimeDisabled?: (time: radix.TimeValue) => boolean,
  ) => {
    const onValueChange = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <TimePicker
        defaultOpen
        defaultValue={{ hour: 9, minute: 0 }}
        onValueChange={onValueChange}
        onOpenChange={onOpenChange}
        {...props}
      >
        <TimePickerTrigger />
        <TimePickerContent isTimeDisabled={isTimeDisabled} />
      </TimePicker>,
    );
    const input = await screen.findByRole('textbox', { name: 'Time' });

    return { input, onValueChange, onOpenChange };
  };

  const type = (input: HTMLElement, text: string) => {
    fireEvent.change(input, { target: { value: text } });
    fireEvent.keyDown(input, { key: 'Enter' });
  };

  it('should set the time and close in one click, even without a value', async () => {
    const { onValueChange, onOpenChange } = await setup({ defaultValue: undefined });
    fireEvent.click(screen.getByRole('option', { name: '14:30' }));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ hour: 14, minute: 30 });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it.each([
    ['9:30:15', 9, 30, 15],
    ['93015', 9, 30, 15],
    ['143015', 14, 30, 15],
    ['930', 9, 30, 0],
  ])('should read "%s" with seconds shown', async (text, hour, minute, second) => {
    const { input, onValueChange } = await setup({ showSeconds: true });
    type(input, text);

    expect(onValueChange).toHaveBeenLastCalledWith({ hour, minute, second });
  });

  it('should reject typed seconds when they are not shown', async () => {
    const { input, onValueChange } = await setup();
    type(input, '9:30:15');

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('should label the trigger on the chosen clock', async () => {
    await setup({ format: '12h', showSeconds: true, defaultValue: { hour: 21, minute: 5, second: 7 } });

    expect(document.querySelector('[data-slot="time-picker-trigger"]')).toHaveTextContent('9:05:07 PM');
  });

  it('should reject a disabled time', async () => {
    const { input, onValueChange } = await setup({}, (time) => time.hour < 12);
    type(input, '11');

    expect(screen.getByRole('option', { name: '11:00' })).toBeDisabled();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('should clear the value', async () => {
    const { input, onValueChange } = await setup({ clearable: true });
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
    expect(input).toHaveValue('');
  });
});
