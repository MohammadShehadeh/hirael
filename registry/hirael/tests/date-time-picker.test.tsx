import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/date-time-picker';
import * as radix from '@/registry/hirael/bases/radix/components/date-time-picker';

const START = new Date(2026, 9, 14, 9, 0);

describe.each([
  ['radix', radix],
  ['base', base],
] as const)('DateTimePicker (%s)', (_, picker) => {
  const { DateTimePicker, DateTimePickerContent, DateTimePickerTrigger } = picker;

  const setup = async (
    props: Partial<radix.DateTimePickerProps> = {},
    contentProps: Partial<radix.DateTimePickerContentProps> = {},
  ) => {
    const onValueChange = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <DateTimePicker
        defaultOpen
        defaultValue={START}
        onValueChange={onValueChange}
        onOpenChange={onOpenChange}
        {...props}
      >
        <DateTimePickerTrigger />
        <DateTimePickerContent {...contentProps} />
      </DateTimePicker>,
    );
    const input = await screen.findByRole('textbox', { name: 'Time' });

    return { input, onValueChange, onOpenChange };
  };

  const type = (input: HTMLElement, text: string) => {
    fireEvent.change(input, { target: { value: text } });
    fireEvent.keyDown(input, { key: 'Enter' });
  };

  it.each([
    ['930', '24h', 9, 30],
    ['1430', '24h', 14, 30],
    ['2', '24h', 2, 0],
    ['9.05', '24h', 9, 5],
    ['2pm', '24h', 14, 0],
    ['٩:٣٠', '24h', 9, 30],
    ['2', '12h', 14, 0],
    ['8', '12h', 8, 0],
    ['8:15 p', '12h', 20, 15],
    ['12am', '12h', 0, 0],
    ['12', '12h', 12, 0],
    ['1842', '12h', 18, 42],
  ] as const)('should read "%s" on a %s clock as %i:%i', async (text, format, hour, minute) => {
    const { input, onValueChange } = await setup({ format });
    type(input, text);

    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 9, 14, hour, minute));
  });

  it("should read the locale's own AM and PM", async () => {
    const { input, onValueChange } = await setup({ format: '12h', locale: 'ar' });
    type(input, '8:15 م');

    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 9, 14, 20, 15));
  });

  it('should set the time and close in one click', async () => {
    const { onValueChange, onOpenChange } = await setup();
    fireEvent.click(screen.getByRole('option', { name: '14:30' }));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 9, 14, 14, 30));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('should stay open when a time is picked before a day', async () => {
    const { onValueChange, onOpenChange } = await setup({ defaultValue: undefined });
    fireEvent.click(screen.getByRole('option', { name: '14:30' }));

    expect(onValueChange).toHaveBeenCalledOnce();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('should show the typed time in the list before it is committed', async () => {
    const { input, onValueChange } = await setup();
    fireEvent.change(input, { target: { value: '1107' } });

    expect(screen.getByRole('option', { name: '11:07' })).toHaveAttribute('aria-selected', 'true');
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.blur(input);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 9, 14, 11, 7));
  });

  it('should flag text that is not a time and restore the value on blur', async () => {
    const { input, onValueChange } = await setup();
    type(input, 'soon');

    expect(input).toHaveAttribute('aria-invalid', 'true');
    fireEvent.blur(input);
    expect(input).toHaveValue('09:00');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('should skip and reject disabled times', async () => {
    const isTimeDisabled = (date: Date) => date.getHours() === 9 && date.getMinutes() > 0;
    const { input, onValueChange } = await setup({}, { isTimeDisabled });

    expect(screen.getByRole('option', { name: '09:30' })).toBeDisabled();
    type(input, '930');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: '9' } });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 9, 14, 10, 0));
  });

  it('should keep the time when the day changes, or move to the next free one', async () => {
    const isTimeDisabled = (date: Date) => date < new Date(2026, 9, 13, 11, 10);
    const { onValueChange } = await setup({}, { isTimeDisabled });

    fireEvent.click(screen.getByRole('button', { name: /October 15th/ }));
    await waitFor(() => expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 9, 15, 9, 0)));
    fireEvent.click(screen.getByRole('button', { name: /October 13th/ }));
    await waitFor(() => expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 9, 13, 11, 30)));
  });
});
