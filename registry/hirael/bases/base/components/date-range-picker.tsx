'use client';

import * as React from 'react';
import { CalendarIcon, X } from 'lucide-react';
import { DateLib, rangeContainsModifiers, type DateRange } from 'react-day-picker';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/base/ui/button';
import { Calendar } from '@/registry/hirael/bases/base/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/hirael/bases/base/ui/popover';
import {
  DatePickerInput,
  isDateBlocked,
  type CalendarSystem,
  type DateLimits,
} from '@/registry/hirael/bases/base/components/date-picker';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

export type { DateRange };

interface DateRangePickerContextValue {
  value: DateRange | undefined;
  setValue: (value: DateRange | undefined) => void;
  setOpen: (open: boolean) => void;
  clearable: boolean;
  locale: string;
  calendar?: CalendarSystem;
  disabled?: boolean;
}

const DateRangePickerContext = React.createContext<DateRangePickerContextValue | null>(null);

const useDateRangePicker = () => {
  const ctx = React.useContext(DateRangePickerContext);
  if (!ctx) {
    throw new Error('DateRangePicker compound parts must be used inside <DateRangePicker>');
  }

  return ctx;
};

export interface DateRangePickerProps {
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (value: DateRange | undefined) => void;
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

const DateRangePicker = ({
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
}: DateRangePickerProps) => {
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

  const ctx: DateRangePickerContextValue = { value, setValue, setOpen, clearable, locale, calendar, disabled };

  return (
    <DateRangePickerContext.Provider value={ctx}>
      <Popover open={open} onOpenChange={setOpen}>
        {children}
      </Popover>
    </DateRangePickerContext.Provider>
  );
};

interface DateRangePickerTriggerProps extends Omit<React.ComponentProps<'button'>, 'children'> {
  placeholder?: string;
  children?: React.ReactNode;
}

const DateRangePickerTrigger = ({
  placeholder = 'Pick a date range',
  className,
  children,
  ...props
}: DateRangePickerTriggerProps) => {
  const ctx = useDateRangePicker();
  const fmt = new Intl.DateTimeFormat(ctx.locale, { dateStyle: 'medium', calendar: ctx.calendar?.intl });

  return (
    <PopoverTrigger
      render={
        <Button
          type="button"
          variant="outline"
          disabled={ctx.disabled}
          data-slot="date-range-picker-trigger"
          data-empty={!ctx.value?.from || undefined}
          className={cn('w-full justify-start font-normal tabular-nums data-empty:text-muted-foreground', className)}
          {...props}
        />
      }
    >
      <CalendarIcon className="text-muted-foreground" />
      <span data-slot="date-range-picker-trigger-label" className="flex-1 truncate text-start">
        {children ??
          (ctx.value?.from
            ? `${fmt.format(ctx.value.from)} – ${ctx.value.to ? fmt.format(ctx.value.to) : '…'}`
            : placeholder)}
      </span>
    </PopoverTrigger>
  );
};

export interface DateRangePreset {
  label: string;
  /** Gets the picker's date library, so month presets follow its calendar. */
  range: (dateLib: DateLib) => DateRange;
}

const lastDays = (days: number): DateRange => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const from = new Date(today);
  from.setDate(today.getDate() + 1 - days);

  return { from, to: today };
};

const calendarMonth = (dateLib: DateLib, offset: number): DateRange => {
  const from = dateLib.startOfMonth(dateLib.addMonths(new Date(), offset));

  return { from, to: dateLib.startOfDay(dateLib.endOfMonth(from)) };
};

const DEFAULT_PRESETS: DateRangePreset[] = [
  { label: 'Today', range: () => lastDays(1) },
  { label: 'Last 7 days', range: () => lastDays(7) },
  { label: 'Last 30 days', range: () => lastDays(30) },
  { label: 'This month', range: (dateLib) => calendarMonth(dateLib, 0) },
  { label: 'Last month', range: (dateLib) => calendarMonth(dateLib, -1) },
];

const isSameRange = (a: DateRange | undefined, b: DateRange, dateLib: DateLib) =>
  Boolean(a?.from && a.to && b.from && b.to && dateLib.isSameDay(a.from, b.from) && dateLib.isSameDay(a.to, b.to));

interface DateRangePresetsProps {
  presets: DateRangePreset[];
}

const DateRangePresets = ({ presets }: DateRangePresetsProps) => {
  const { value, setValue, setOpen, calendar } = useDateRangePicker();
  const dateLib = new DateLib(undefined, calendar?.props.dateLib);
  const active = presets.find((preset) => isSameRange(value, preset.range(dateLib), dateLib));

  return (
    <div
      data-slot="date-range-picker-presets"
      className="flex w-72 max-w-full flex-wrap gap-0.5 border-b p-2 sm:w-36 sm:flex-col sm:border-e sm:border-b-0"
    >
      {presets.map((preset) => (
        <Button
          key={preset.label}
          type="button"
          variant={preset === active ? 'secondary' : 'ghost'}
          size="sm"
          aria-pressed={preset === active}
          data-slot="date-range-picker-preset"
          className="justify-start font-normal"
          onClick={() => {
            setValue(preset.range(dateLib));
            setOpen(false);
          }}
        >
          {preset.label}
        </Button>
      ))}
    </div>
  );
};

interface DateRangeInputsProps extends DateLimits {
  startLabel: string;
  endLabel: string;
  onPreview: (date: Date) => void;
}

/** The first and last day as two fields. Enter moves from the first to the last, then closes. */
const DateRangeInputs = ({ startLabel, endLabel, onPreview, ...limits }: DateRangeInputsProps) => {
  const { value, setValue, setOpen, locale, calendar } = useDateRangePicker();
  const endRef = React.useRef<HTMLInputElement>(null);
  const dateLib = new DateLib(undefined, calendar?.props.dateLib);
  const from = value?.from;

  const canSpan = (start: Date, end: Date) =>
    start <= end && !(limits.disabled && rangeContainsModifiers({ from: start, to: end }, limits.disabled, dateLib));

  const handleStartChange = (start: Date) => {
    const end = value?.to;
    setValue({ from: start, to: end && canSpan(start, end) ? end : undefined });
  };

  const shared = { locale, calendar, onPreview };

  return (
    <div className="grid w-0 min-w-full grid-cols-2 gap-2 border-b border-border p-2">
      <DatePickerInput
        {...shared}
        value={from}
        onValueChange={handleStartChange}
        // The last day stays disabled until the first one renders.
        onConfirm={() => requestAnimationFrame(() => endRef.current?.focus())}
        isDateDisabled={(date) => isDateBlocked(date, { ...limits, calendar })}
        aria-label={startLabel}
      />
      <DatePickerInput
        {...shared}
        ref={endRef}
        value={value?.to}
        disabled={!from}
        onValueChange={(end) => setValue({ from, to: end })}
        onConfirm={() => setOpen(false)}
        isDateDisabled={(date) => !from || isDateBlocked(date, { ...limits, calendar }) || !canSpan(from, date)}
        aria-label={endLabel}
      />
    </div>
  );
};

type DateRangeCalendarProps = Omit<
  React.ComponentProps<typeof Calendar>,
  'mode' | 'selected' | 'onSelect' | 'required'
>;

interface DateRangeBodyProps extends DateRangeCalendarProps {
  startLabel: string;
  endLabel: string;
  clearLabel: string;
}

// Its own component so the typed month resets each time the popover opens.
const DateRangeBody = ({ startLabel, endLabel, clearLabel, className, ...props }: DateRangeBodyProps) => {
  const { value, setValue, setOpen, clearable, calendar } = useDateRangePicker();
  const [month, setMonth] = React.useState<Date>();

  const handleSelect = (range: DateRange | undefined) => {
    setValue(range);
    if (range?.from && range.to) setOpen(false);
  };

  return (
    <div className="w-72 max-w-full sm:w-auto">
      <DateRangeInputs
        startLabel={startLabel}
        endLabel={endLabel}
        onPreview={setMonth}
        disabled={props.disabled}
        startMonth={props.startMonth}
        endMonth={props.endMonth}
      />
      <Calendar
        mode="range"
        numberOfMonths={2}
        selected={value}
        defaultMonth={value?.from}
        month={month}
        onMonthChange={setMonth}
        onSelect={handleSelect}
        // With a full range picked, the next click starts a new one.
        resetOnSelect
        excludeDisabled
        {...calendar?.props}
        {...props}
        className={cn(
          'min-w-full bg-transparent',
          // Two stacked months run off a phone screen.
          props.numberOfMonths === undefined && 'max-md:[&_.rdp-month~.rdp-month]:hidden',
          className,
        )}
      />
      {clearable && value?.from && (
        <div className="border-t border-border p-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-slot="date-range-picker-clear"
            onClick={() => setValue(undefined)}
            className="w-full"
          >
            <X />
            {clearLabel}
          </Button>
        </div>
      )}
    </div>
  );
};

interface DateRangePickerContentProps
  extends DateRangeCalendarProps, Pick<React.ComponentProps<typeof PopoverContent>, 'align'> {
  /** Pass `[]` to hide the preset column. */
  presets?: DateRangePreset[];
  /** Name of the first day's field for screen readers. */
  startLabel?: string;
  /** Name of the last day's field for screen readers. */
  endLabel?: string;
  /** Text of the clear button. */
  clearLabel?: string;
}

/** Takes the calendar's props (`disabled`, `numberOfMonths`, `weekStartsOn`, …). Shows two months, or one on a phone. */
const DateRangePickerContent = ({
  presets = DEFAULT_PRESETS,
  align = 'start',
  startLabel = 'Start date',
  endLabel = 'End date',
  clearLabel = 'Clear',
  ...props
}: DateRangePickerContentProps) => {
  const popupRef = React.useRef<HTMLDivElement>(null);

  return (
    <PopoverContent
      ref={popupRef}
      align={align}
      // The presets come first, but typing should land in the first field. On touch it would open the keyboard.
      initialFocus={(openType) => openType === 'touch' || (popupRef.current?.querySelector('input') ?? true)}
      data-slot="date-range-picker-content"
      className="max-h-(--available-height) w-auto max-w-(--available-width) overflow-y-auto p-0"
    >
      <div className="flex flex-col sm:flex-row">
        {presets.length > 0 && <DateRangePresets presets={presets} />}
        <DateRangeBody startLabel={startLabel} endLabel={endLabel} clearLabel={clearLabel} {...props} />
      </div>
    </PopoverContent>
  );
};

export { DateRangePicker, DateRangePickerTrigger, DateRangePickerContent };
