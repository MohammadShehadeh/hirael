import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as baseDate from '@/registry/hirael/bases/base/components/date-picker';
import * as baseRange from '@/registry/hirael/bases/base/components/date-range-picker';
import * as baseMonth from '@/registry/hirael/bases/base/components/month-picker';
import * as baseSlot from '@/registry/hirael/bases/base/components/time-slot-picker';
import * as baseYear from '@/registry/hirael/bases/base/components/year-picker';
import * as radixDate from '@/registry/hirael/bases/radix/components/date-picker';
import * as radixRange from '@/registry/hirael/bases/radix/components/date-range-picker';
import * as radixMonth from '@/registry/hirael/bases/radix/components/month-picker';
import * as radixSlot from '@/registry/hirael/bases/radix/components/time-slot-picker';
import * as radixYear from '@/registry/hirael/bases/radix/components/year-picker';
import { hijriCalendar } from '@/registry/hirael/lib/hijri-calendar';

const JUNE_12 = new Date(2026, 5, 12);

const type = (input: HTMLElement, text: string) => {
  fireEvent.change(input, { target: { value: text } });
  fireEvent.keyDown(input, { key: 'Enter' });
};

describe.each([
  ['radix', { ...radixDate, ...radixRange, ...radixMonth, ...radixSlot, ...radixYear }],
  ['base', { ...baseDate, ...baseRange, ...baseMonth, ...baseSlot, ...baseYear }],
] as const)('date pickers (%s)', (_, pickers) => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 5, 20, 12));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe('DatePicker', () => {
    const { DatePicker, DatePickerContent, DatePickerTrigger } = pickers;

    const setup = async (
      props: Partial<radixDate.DatePickerProps> = {},
      contentProps: Pick<radixDate.DateLimits, 'disabled'> = {},
    ) => {
      const onValueChange = vi.fn();
      const onOpenChange = vi.fn();
      render(
        <DatePicker
          defaultOpen
          defaultValue={JUNE_12}
          onValueChange={onValueChange}
          onOpenChange={onOpenChange}
          {...props}
        >
          <DatePickerTrigger />
          <DatePickerContent {...contentProps} />
        </DatePicker>,
      );

      return { input: await screen.findByRole('textbox', { name: 'Date' }), onValueChange, onOpenChange };
    };

    it('should keep the date and close when the selected day is clicked', async () => {
      const { onValueChange, onOpenChange } = await setup();
      fireEvent.click(screen.getByRole('button', { name: /June 12th/ }));

      expect(onValueChange).not.toHaveBeenCalledWith(undefined);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it.each([
      ['6/14', 'en-US', 2026, 5, 14],
      ['6/14/26', 'en-US', 2026, 5, 14],
      ['6/14/1985', 'en-US', 1985, 5, 14],
      ['6/14/85', 'en-US', 1985, 5, 14],
      ['2027-01-05', 'en-US', 2027, 0, 5],
      ['Jun 14, 2026', 'en-US', 2026, 5, 14],
      ['14 september', 'en-US', 2026, 8, 14],
      ['14/6/2026', 'en-GB', 2026, 5, 14],
      ['14.6.2026', 'de-DE', 2026, 5, 14],
      ['2026年6月14日', 'zh-CN', 2026, 5, 14],
      ['١٤ يونيو ٢٠٢٦', 'ar-EG', 2026, 5, 14],
    ])('should read "%s" in %s', async (text, locale, year, month, day) => {
      const { input, onValueChange } = await setup({ locale });
      type(input, text);

      expect(onValueChange).toHaveBeenLastCalledWith(new Date(year, month, day));
    });

    it.each(['en-US', 'en-GB', 'de-DE', 'fr-FR', 'es-ES', 'zh-CN', 'ja-JP', 'ko-KR', 'ar', 'ar-SA', 'pl-PL', 'tr-TR'])(
      'should read back every month it shows in %s',
      async (locale) => {
        const { input, onValueChange } = await setup({ locale, open: true });
        const formatter = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', calendar: 'gregory' });
        for (let month = 0; month < 12; month += 1) {
          const date = new Date(2025, month, 23);
          type(input, formatter.format(date));
          expect(onValueChange).toHaveBeenLastCalledWith(date);
        }
      },
    );

    it.each(['2/30/2026', 'soon', '14/6/2026', '6/14/202', 'about 6/14'])(
      'should reject "%s" and restore the value on blur',
      async (text) => {
        const { input, onValueChange } = await setup();
        type(input, text);
        expect(input).toHaveAttribute('aria-invalid', 'true');

        fireEvent.blur(input);
        expect(input).toHaveValue('Jun 12, 2026');
        expect(onValueChange).not.toHaveBeenCalled();
      },
    );

    it('should reject a disabled day', async () => {
      const { input, onValueChange } = await setup({}, { disabled: { dayOfWeek: [0, 6] } });
      type(input, '6/14');

      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('should show the month of a typed date before it is confirmed', async () => {
      const { input } = await setup();
      fireEvent.change(input, { target: { value: '3/5/1990' } });

      expect(await screen.findByText('March 1990')).toBeInTheDocument();
    });

    it('should read a typed Hijri date', async () => {
      const { input, onValueChange } = await setup({ calendar: hijriCalendar });
      type(input, '10/1/1447');

      expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 2, 20));
    });

    it('should clear the date', async () => {
      const { onValueChange } = await setup({ clearable: true });
      fireEvent.click(screen.getByRole('button', { name: 'Clear' }));

      expect(onValueChange).toHaveBeenLastCalledWith(undefined);
    });
  });

  describe('DateRangePicker', () => {
    const { DateRangePicker, DateRangePickerContent, DateRangePickerTrigger } = pickers;

    const setup = async (props: Partial<radixRange.DateRangePickerProps> = {}) => {
      const onValueChange = vi.fn();
      const onOpenChange = vi.fn();
      render(
        <DateRangePicker
          defaultOpen
          defaultValue={{ from: new Date(2026, 5, 1), to: new Date(2026, 5, 14) }}
          onValueChange={onValueChange}
          onOpenChange={onOpenChange}
          {...props}
        >
          <DateRangePickerTrigger />
          <DateRangePickerContent disabled={{ from: new Date(2026, 5, 25), to: new Date(2026, 5, 26) }} />
        </DateRangePicker>,
      );
      await screen.findByRole('textbox', { name: 'Start date' });

      return { onValueChange, onOpenChange };
    };

    it('should start a new range after a full one, then close', async () => {
      const { onValueChange, onOpenChange } = await setup();
      fireEvent.click(screen.getByRole('button', { name: /June 10th/ }));
      expect(onValueChange).toHaveBeenLastCalledWith({ from: new Date(2026, 5, 10), to: undefined });
      expect(onOpenChange).not.toHaveBeenCalled();

      fireEvent.click(screen.getByRole('button', { name: /June 21st/ }));
      expect(onValueChange).toHaveBeenLastCalledWith({ from: new Date(2026, 5, 10), to: new Date(2026, 5, 21) });
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it('should type a range, moving from the first day to the last', async () => {
      const { onValueChange, onOpenChange } = await setup({ defaultValue: undefined });
      const end = screen.getByRole('textbox', { name: 'End date' });
      expect(end).toBeDisabled();

      type(screen.getByRole('textbox', { name: 'Start date' }), '6/3');
      await waitFor(() => expect(end).toHaveFocus());
      type(end, '6/9');

      expect(onValueChange).toHaveBeenLastCalledWith({ from: new Date(2026, 5, 3), to: new Date(2026, 5, 9) });
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it.each(['5/30/2026', '6/28/2026'])('should reject %s as a last day', async (text) => {
      const { onValueChange } = await setup();
      const end = screen.getByRole('textbox', { name: 'End date' });
      type(end, text);

      expect(end).toHaveAttribute('aria-invalid', 'true');
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('should focus the first field instead of the presets on open', async () => {
      await setup();

      await waitFor(() => expect(screen.getByRole('textbox', { name: 'Start date' })).toHaveFocus());
    });

    it('should mark the preset that matches the range', async () => {
      await setup({ defaultValue: { from: new Date(2026, 5, 14), to: new Date(2026, 5, 20) } });

      expect(screen.getByRole('button', { name: 'Last 7 days' })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: 'Last 30 days' })).toHaveAttribute('aria-pressed', 'false');
    });
  });

  it('should keep the times when the open day is clicked again', () => {
    const { TimeSlotPicker, TimeSlotPickerCalendar, TimeSlotPickerSlots } = pickers;
    render(
      <TimeSlotPicker defaultDay={JUNE_12} getSlots={(day) => [{ start: day }]}>
        <TimeSlotPickerCalendar />
        <TimeSlotPickerSlots />
      </TimeSlotPicker>,
    );
    fireEvent.click(screen.getByRole('button', { name: /June 12th/ }));

    expect(screen.getAllByRole('radio')).toHaveLength(1);
  });

  it('should jump to a distant year and pick a month in it', async () => {
    const { MonthPicker, MonthPickerContent, MonthPickerTrigger } = pickers;
    const onValueChange = vi.fn();
    render(
      <MonthPicker defaultOpen clearable defaultValue={{ year: 2026, month: 5 }} onValueChange={onValueChange}>
        <MonthPickerTrigger />
        <MonthPickerContent />
      </MonthPicker>,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Choose a year, 2026' }));
    fireEvent.click(screen.getByRole('option', { name: '1990' }));
    expect(screen.getByRole('gridcell', { name: 'January 1990' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);

    fireEvent.click(screen.getByRole('gridcell', { name: 'March 1990' }));
    expect(onValueChange).toHaveBeenLastCalledWith({ year: 1990, month: 2 });
  });

  it('should clear the year', async () => {
    const { YearPicker, YearPickerContent, YearPickerTrigger } = pickers;
    const onValueChange = vi.fn();
    render(
      <YearPicker defaultOpen clearable defaultValue={2026} onValueChange={onValueChange}>
        <YearPickerTrigger />
        <YearPickerContent />
      </YearPicker>,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Clear' }));

    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByText('Pick a year')).toBeInTheDocument();
  });
});
