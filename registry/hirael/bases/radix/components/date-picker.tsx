'use client';

import * as React from 'react';
import { CalendarIcon, X } from 'lucide-react';
import { DateLib, dateMatchModifiers } from 'react-day-picker';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { Calendar } from '@/registry/hirael/bases/radix/ui/calendar';
import { Input } from '@/registry/hirael/bases/radix/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/hirael/bases/radix/ui/popover';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

/** A non-Gregorian calendar, such as `hijriCalendar` from `hijri-calendar`. */
export interface CalendarSystem {
  /** Intl calendar id for the trigger label, such as `islamic-umalqura`. */
  intl: string;
  /** Spread onto the calendar before its own props. */
  props: Pick<React.ComponentProps<typeof Calendar>, 'dateLib' | 'startMonth' | 'endMonth' | 'formatters'>;
}

/** Lowercase, without direction marks, and with Arabic and Persian digits as 0-9. */
const normalizeText = (text: string) =>
  text
    .toLowerCase()
    .replace(/[\u200e\u200f\u061c]/g, '')
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 0xf))
    .trim();

/** The locale's names for each month, longest first so `Rabiʻ II` never reads as `Rabiʻ I`. */
const monthNames = (year: number, locale: string, intl: string, dateLib: DateLib) => {
  const names = (['long', 'short'] as const).flatMap((style) => {
    const formatter = new Intl.DateTimeFormat(locale, { day: 'numeric', month: style, calendar: intl });

    return Array.from({ length: 12 }, (_, month) => {
      const part = formatter.formatToParts(dateLib.newDate(year, month, 1)).find(({ type }) => type === 'month');

      return { month: month + 1, name: normalizeText(part?.value ?? '').replace(/\.$/, '') };
    });
  });

  return names.filter(({ name }) => /^\D+$/.test(name)).toSorted((a, b) => b.name.length - a.name.length);
};

type DatePart = 'year' | 'month' | 'day';

const isDatePart = (type: string): type is DatePart => type === 'year' || type === 'month' || type === 'day';

const dateParts = (date: Date, intl: string, locale = 'en-u-nu-latn') =>
  new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'numeric', day: 'numeric', calendar: intl }).formatToParts(
    date,
  );

/** The year, month and day of a date as the calendar in use counts them. */
const readParts = (date: Date, intl: string) => {
  const read = (type: DatePart) => Number(dateParts(date, intl).find((part) => part.type === type)?.value);

  return { year: read('year'), month: read('month'), day: read('day') };
};

/** Reads `26` as 2026 and `85` as 1985: the closest year no more than 20 years ahead. */
const fullYear = (year: number, currentYear: number) => {
  if (year >= 100) return year;
  const guess = Math.floor(currentYear / 100) * 100 + year;

  return guess > currentYear + 20 ? guess - 100 : guess;
};

/** Which part of the date each typed number is. */
const partOrder = (numbers: string[], hasMonthName: boolean, locale: string, intl: string): DatePart[] => {
  const order = dateParts(new Date(), intl, locale).flatMap(({ type }) => (isDatePart(type) ? [type] : []));
  const isYearFirst = numbers[0].length === 4;
  const withYear: DatePart[] = isYearFirst ? ['year', 'month', 'day'] : order.filter((part) => part !== 'year');
  if (!isYearFirst) withYear.splice(order[0] === 'year' && numbers.length === 3 ? 0 : 2, 0, 'year');

  return withYear.filter((part) => !(hasMonthName && part === 'month'));
};

interface DateReading {
  locale: string;
  calendar?: CalendarSystem;
}

/** Reads `6/14/2026` in the locale's order, `2026-06-14`, `Jun 14` or `14 June 26`. Without a year, takes this one. */
const parseDate = (input: string, { locale, calendar }: DateReading) => {
  const intl = calendar?.intl ?? 'gregory';
  const dateLib = new DateLib(undefined, calendar?.props.dateLib);
  const currentYear = readParts(new Date(), intl).year;
  const text = normalizeText(input);
  const named = monthNames(currentYear, locale, intl, dateLib).find(({ name }) => text.includes(name));
  const numbers = text.match(/\d+/g) ?? [];
  // Letters that aren't a month mean the text says something this can't read.
  if (!named && /[a-z]{3}/.test(text)) return undefined;
  if (numbers.length < (named ? 1 : 2) || numbers.length > (named ? 2 : 3)) return undefined;

  const order = partOrder(numbers, Boolean(named), locale, intl);
  const read = (part: DatePart) => {
    const index = order.indexOf(part);

    return index === -1 || numbers[index] === undefined ? undefined : Number(numbers[index]);
  };
  const typedYear = read('year');
  // Three digits are a year still being typed.
  if (typedYear !== undefined && typedYear >= 100 && typedYear < 1000) return undefined;

  const year = typedYear === undefined ? currentYear : fullYear(typedYear, currentYear);
  const month = named?.month ?? read('month') ?? 0;
  const day = read('day') ?? 0;
  if (month < 1 || month > 12) return undefined;

  const date = dateLib.newDate(year, month - 1, day);
  const actual = readParts(date, intl);

  // A day the month doesn't have, such as Feb 30, rolls over into the next one.
  return actual.year === year && actual.month === month && actual.day === day ? date : undefined;
};

export interface DateLimits extends Pick<
  React.ComponentProps<typeof Calendar>,
  'disabled' | 'startMonth' | 'endMonth'
> {
  calendar?: CalendarSystem;
}

/** Whether the calendar would refuse this day. */
const isDateBlocked = (date: Date, { disabled, startMonth, endMonth, calendar }: DateLimits) => {
  const dateLib = new DateLib(undefined, calendar?.props.dateLib);
  const first = startMonth ?? calendar?.props.startMonth;
  const last = endMonth ?? calendar?.props.endMonth;
  if (first && date < dateLib.startOfMonth(first)) return true;
  if (last && date > dateLib.endOfMonth(last)) return true;

  return disabled !== undefined && dateMatchModifiers(date, disabled, dateLib);
};

// Left alone, a click drops the selection and typing adds to the old date instead of replacing it.
const selectText = (event: React.MouseEvent<HTMLInputElement>) => {
  event.preventDefault();
  event.currentTarget.focus();
  event.currentTarget.select();
};

/** Text being typed. `isRejected` once Enter was pressed on something that can't be used. */
interface DateDraft {
  text: string;
  isRejected: boolean;
}

export interface DatePickerInputProps
  extends Omit<React.ComponentProps<typeof Input>, 'value' | 'defaultValue' | 'onChange'>, Partial<DateReading> {
  value: Date | undefined;
  /** Fires when a typed date is confirmed with Enter or by leaving the field. */
  onValueChange: (value: Date) => void;
  /** Fires after Enter, once the field holds a usable date. */
  onConfirm?: () => void;
  /** Fires while typing, as soon as the text reads as a date. */
  onPreview?: (value: Date) => void;
  /** Return `true` for a day that can't be picked. */
  isDateDisabled?: (date: Date) => boolean;
}

/** A field to type a date into. Escape drops what was typed. */
const DatePickerInput = ({
  value,
  onValueChange,
  onConfirm,
  onPreview,
  isDateDisabled,
  locale = 'en-US',
  calendar,
  className,
  ...props
}: DatePickerInputProps) => {
  // `null` while the field isn't being edited and mirrors the value.
  const [draft, setDraft] = React.useState<DateDraft | null>(null);
  const formatter = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', calendar: calendar?.intl ?? 'gregory' });
  const typed = draft ? parseDate(draft.text, { locale, calendar }) : undefined;
  const usable = typed && !isDateDisabled?.(typed) ? typed : undefined;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDraft({ text: event.target.value, isRejected: false });
    const next = parseDate(event.target.value, { locale, calendar });
    if (next) onPreview?.(next);
  };

  const commit = () => {
    if (usable) onValueChange(usable);
    setDraft(null);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    // Dropped before the popover closes, or the blur would commit it.
    if (event.key === 'Escape') setDraft(null);
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;

    event.preventDefault();
    if (draft && !usable) return setDraft({ ...draft, isRejected: true });

    commit();
    if (usable ?? value) onConfirm?.();
  };

  return (
    <Input
      autoComplete="off"
      aria-label="Date"
      placeholder={formatter.format(new Date())}
      data-slot="date-picker-input"
      {...props}
      aria-invalid={draft?.isRejected || undefined}
      className={cn('h-9 tabular-nums sm:h-8 sm:px-2', className)}
      value={draft?.text ?? (value ? formatter.format(value) : '')}
      onFocus={(event) => event.currentTarget.select()}
      onMouseDown={draft ? undefined : selectText}
      onChange={handleChange}
      onBlur={commit}
      onKeyDown={handleKeyDown}
    />
  );
};

interface DatePickerContextValue {
  value: Date | undefined;
  setValue: (value: Date | undefined) => void;
  setOpen: (open: boolean) => void;
  clearable: boolean;
  locale: string;
  calendar?: CalendarSystem;
  disabled?: boolean;
}

const DatePickerContext = React.createContext<DatePickerContextValue | null>(null);

const useDatePicker = () => {
  const ctx = React.useContext(DatePickerContext);
  if (!ctx) {
    throw new Error('DatePicker compound parts must be used inside <DatePicker>');
  }

  return ctx;
};

export interface DatePickerProps {
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (value: Date | undefined) => void;
  /** Shows a clear button in the popover once something is picked. */
  clearable?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** BCP 47 tag for the trigger label. Defaults to `en-US` so server and client render the same text. */
  locale?: string;
  /** Shows another calendar, such as `hijriCalendar` from `hijri-calendar`. Values stay `Date`s. */
  calendar?: CalendarSystem;
  disabled?: boolean;
  children?: React.ReactNode;
}

const DatePicker = ({
  value: valueProp,
  defaultValue,
  onValueChange,
  clearable = false,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  locale = 'en-US',
  calendar,
  disabled,
  children,
}: DatePickerProps) => {
  const [value, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });

  const ctx: DatePickerContextValue = { value, setValue, setOpen, clearable, locale, calendar, disabled };

  return (
    <DatePickerContext.Provider value={ctx}>
      <Popover open={open} onOpenChange={setOpen}>
        {children}
      </Popover>
    </DatePickerContext.Provider>
  );
};

interface DatePickerTriggerProps extends Omit<React.ComponentProps<'button'>, 'children'> {
  placeholder?: string;
  children?: React.ReactNode;
}

const DatePickerTrigger = ({ placeholder = 'Pick a date', className, children, ...props }: DatePickerTriggerProps) => {
  const ctx = useDatePicker();
  const fmt = new Intl.DateTimeFormat(ctx.locale, { dateStyle: 'medium', calendar: ctx.calendar?.intl });

  return (
    <PopoverTrigger asChild>
      <Button
        type="button"
        variant="outline"
        disabled={ctx.disabled}
        data-slot="date-picker-trigger"
        data-empty={!ctx.value || undefined}
        className={cn('w-full justify-start font-normal tabular-nums data-empty:text-muted-foreground', className)}
        {...props}
      >
        <CalendarIcon className="text-muted-foreground" />
        <span data-slot="date-picker-trigger-label" className="flex-1 truncate text-start">
          {children ?? (ctx.value ? fmt.format(ctx.value) : placeholder)}
        </span>
      </Button>
    </PopoverTrigger>
  );
};

type DatePickerCalendarProps = Omit<
  React.ComponentProps<typeof Calendar>,
  'mode' | 'selected' | 'onSelect' | 'required'
>;

interface DatePickerBodyProps extends DatePickerCalendarProps {
  dateLabel: string;
  clearLabel: string;
}

// Its own component so the typed month resets each time the popover opens.
const DatePickerBody = ({ dateLabel, clearLabel, className, ...props }: DatePickerBodyProps) => {
  const { value, setValue, setOpen, clearable, locale, calendar } = useDatePicker();
  const [month, setMonth] = React.useState<Date>();

  return (
    <>
      <div className="border-b border-border p-2">
        <DatePickerInput
          value={value}
          onValueChange={setValue}
          onConfirm={() => setOpen(false)}
          onPreview={setMonth}
          isDateDisabled={(date) => isDateBlocked(date, { ...props, calendar })}
          locale={locale}
          calendar={calendar}
          aria-label={dateLabel}
        />
      </div>
      <Calendar
        mode="single"
        // Clicking the selected day confirms it instead of clearing it.
        required
        selected={value}
        defaultMonth={value}
        month={month}
        onMonthChange={setMonth}
        onSelect={(date) => {
          setValue(date);
          setOpen(false);
        }}
        {...calendar?.props}
        {...props}
        className={cn('bg-transparent', className)}
      />
      {clearable && value && (
        <div className="border-t border-border p-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-slot="date-picker-clear"
            onClick={() => setValue(undefined)}
            className="w-full"
          >
            <X />
            {clearLabel}
          </Button>
        </div>
      )}
    </>
  );
};

/** Focuses the date field, or the popover itself on a touch screen, where the field would open the keyboard. */
const handleOpenAutoFocus = (event: Event) => {
  if (!(event.currentTarget instanceof HTMLElement)) return;

  event.preventDefault();
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const target = isTouch ? null : event.currentTarget.querySelector('input');
  (target ?? event.currentTarget).focus();
};

type DatePickerContentProps = DatePickerCalendarProps &
  Pick<React.ComponentProps<typeof PopoverContent>, 'align'> & {
    /** Name of the date field for screen readers. */
    dateLabel?: string;
    /** Text of the clear button. */
    clearLabel?: string;
  };

/** Takes the calendar's props (`disabled`, `startMonth`, `weekStartsOn`, …) and closes on pick. */
const DatePickerContent = ({
  align = 'start',
  dateLabel = 'Date',
  clearLabel = 'Clear',
  ...props
}: DatePickerContentProps) => (
  <PopoverContent
    align={align}
    data-slot="date-picker-content"
    onOpenAutoFocus={handleOpenAutoFocus}
    className="w-auto gap-0 p-0"
  >
    <DatePickerBody dateLabel={dateLabel} clearLabel={clearLabel} {...props} />
  </PopoverContent>
);

export { DatePicker, DatePickerTrigger, DatePickerContent, DatePickerInput, isDateBlocked, handleOpenAutoFocus };
