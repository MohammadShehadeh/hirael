'use client';

import * as React from 'react';
import { CalendarClock } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/base/ui/button';
import { Calendar } from '@/registry/hirael/bases/base/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/hirael/bases/base/ui/popover';
import { TimePickerPanel, type TimeFormat, type TimeValue } from '@/registry/hirael/bases/base/components/time-picker';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

/** A non-Gregorian calendar, such as `hijriCalendar` from `hijri-calendar`. */
export interface CalendarSystem {
  /** Intl calendar id for the trigger label, such as `islamic-umalqura`. */
  intl: string;
  /** Spread onto the calendar before its own props. */
  props: Pick<React.ComponentProps<typeof Calendar>, 'dateLib' | 'startMonth' | 'endMonth' | 'formatters'>;
}

interface DateTimePickerContextValue {
  value: Date | undefined;
  setValue: (value: Date | undefined) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  format: TimeFormat;
  minuteStep: number;
  locale: string;
  calendar?: CalendarSystem;
  disabled?: boolean;
}

const DateTimePickerContext = React.createContext<DateTimePickerContextValue | null>(null);

const useDateTimePicker = () => {
  const ctx = React.useContext(DateTimePickerContext);
  if (!ctx) {
    throw new Error('DateTimePicker compound parts must be used inside <DateTimePicker>');
  }

  return ctx;
};

export interface DateTimePickerProps {
  value?: Date;
  defaultValue?: Date;
  /** Fires when the day or the time changes. */
  onValueChange?: (value: Date | undefined) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 12-hour clock with AM and PM, or 24-hour. */
  format?: TimeFormat;
  /** Minutes between times in the list. Any minute can still be typed. */
  minuteStep?: number;
  /** BCP 47 tag for the trigger label and the times. Defaults to `en-US` so server and client render the same text. */
  locale?: string;
  /** Shows another calendar, such as `hijriCalendar` from `hijri-calendar`. Values stay `Date`s. */
  calendar?: CalendarSystem;
  disabled?: boolean;
  children?: React.ReactNode;
}

const DateTimePicker = ({
  value: valueProp,
  defaultValue,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  format = '24h',
  minuteStep = 30,
  locale = 'en-US',
  calendar,
  disabled,
  children,
}: DateTimePickerProps) => {
  const [value, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });
  const [open, setOpen] = useControllableState({ prop: openProp, defaultProp: defaultOpen, onChange: onOpenChange });

  const ctx: DateTimePickerContextValue = {
    value,
    setValue,
    open,
    setOpen,
    format,
    minuteStep: Math.max(1, minuteStep),
    locale,
    calendar,
    disabled,
  };

  return (
    <DateTimePickerContext.Provider value={ctx}>
      <Popover open={open} onOpenChange={setOpen}>
        {children}
      </Popover>
    </DateTimePickerContext.Provider>
  );
};

export interface DateTimePickerTriggerProps extends Omit<React.ComponentProps<'button'>, 'children'> {
  placeholder?: string;
  children?: React.ReactNode;
}

const DateTimePickerTrigger = ({
  placeholder = 'Pick a date and time',
  className,
  children,
  ...props
}: DateTimePickerTriggerProps) => {
  const ctx = useDateTimePicker();
  const formatter = new Intl.DateTimeFormat(ctx.locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    hourCycle: ctx.format === '12h' ? 'h12' : 'h23',
    calendar: ctx.calendar?.intl,
  });

  return (
    <PopoverTrigger
      render={
        <Button
          type="button"
          variant="outline"
          disabled={ctx.disabled}
          data-slot="date-time-picker-trigger"
          data-empty={!ctx.value || undefined}
          className={cn('w-full justify-start font-normal tabular-nums data-empty:text-muted-foreground', className)}
          {...props}
        />
      }
    >
      <CalendarClock className="text-muted-foreground" />
      <span dir="auto" data-slot="date-time-picker-trigger-label" className="flex-1 truncate text-start">
        {children ?? (ctx.value ? formatter.format(ctx.value) : placeholder)}
      </span>
    </PopoverTrigger>
  );
};

const MINUTES_PER_DAY = 24 * 60;

const timeOf = (date: Date): TimeValue => ({ hour: date.getHours(), minute: date.getMinutes() });

const dateAt = (day: Date, { hour, minute }: TimeValue) => {
  const date = new Date(day);
  date.setHours(hour, minute, 0, 0);

  return date;
};

/** The next free time after `wanted` on its day, or else the first free one. */
const closestFreeTime = (wanted: Date, minuteStep: number, isTimeDisabled: (date: Date) => boolean) => {
  const free = Array.from({ length: Math.ceil(MINUTES_PER_DAY / minuteStep) }, (_, i) =>
    dateAt(wanted, { hour: 0, minute: i * minuteStep }),
  ).filter((date) => !isTimeDisabled(date));

  return free.find((date) => date > wanted) ?? free.at(0);
};

export interface DateTimePickerContentProps extends Omit<
  React.ComponentProps<typeof Calendar>,
  'mode' | 'selected' | 'onSelect' | 'required'
> {
  align?: React.ComponentProps<typeof PopoverContent>['align'];
  /** Name of the time field and list for screen readers. */
  timeLabel?: string;
  /** Time used when a day is picked before any time, as `[hour, minute]`. */
  defaultTime?: [number, number];
  /** Return `true` for a moment that can't be picked, such as one in the past. */
  isTimeDisabled?: (date: Date) => boolean;
}

/** A calendar beside a time field and a list of times. Takes the calendar's props. */
const DateTimePickerContent = ({
  align = 'start',
  timeLabel = 'Time',
  defaultTime = [9, 0],
  isTimeDisabled,
  className,
  ...calendarProps
}: DateTimePickerContentProps) => {
  const { value, setValue, setOpen, format, minuteStep, locale, calendar } = useDateTimePicker();
  const day = value ?? new Date();
  const fallback: TimeValue = { hour: defaultTime[0], minute: defaultTime[1] };

  const handleSelectDay = (nextDay: Date | undefined) => {
    // The calendar reports `undefined` when the selected day is clicked again.
    if (!nextDay) return;

    const wanted = dateAt(nextDay, value ? timeOf(value) : fallback);
    const free = isTimeDisabled?.(wanted) ? closestFreeTime(wanted, minuteStep, isTimeDisabled) : wanted;
    if (free) setValue(free);
  };

  return (
    <PopoverContent align={align} data-slot="date-time-picker-content" className="w-auto p-0">
      <div className="flex flex-col sm:flex-row">
        <Calendar
          mode="single"
          selected={value}
          defaultMonth={value}
          onSelect={handleSelectDay}
          {...calendar?.props}
          {...calendarProps}
          className={cn('bg-transparent', className)}
        />
        <div
          data-slot="date-time-picker-time"
          className="relative h-56 border-t border-border sm:h-auto sm:w-28 sm:border-s sm:border-t-0"
        >
          {/* Out of flow beside the calendar, so the calendar alone sets the height. */}
          <TimePickerPanel
            value={value ? timeOf(value) : null}
            onValueChange={(time) => setValue(dateAt(day, time))}
            onConfirm={() => {
              // Without a day yet the time lands on today, so stay open to let the day be changed.
              if (value) setOpen(false);
            }}
            format={format}
            locale={locale}
            minuteStep={minuteStep}
            defaultTime={fallback}
            isTimeDisabled={isTimeDisabled && ((time) => isTimeDisabled(dateAt(day, time)))}
            label={timeLabel}
            className="absolute inset-0"
          />
        </div>
      </div>
    </PopoverContent>
  );
};

export { DateTimePicker, DateTimePickerTrigger, DateTimePickerContent, useDateTimePicker };
