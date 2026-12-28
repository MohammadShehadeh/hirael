'use client';

import * as React from 'react';
import { CalendarClock } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/base/ui/button';
import { Calendar } from '@/registry/hirael/bases/base/ui/calendar';
import { Input } from '@/registry/hirael/bases/base/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/hirael/bases/base/ui/popover';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

export type DateTimeFormat = '12h' | '24h';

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
  format: DateTimeFormat;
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
  format?: DateTimeFormat;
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

const HALF_DAY = 12 * 60;
const FULL_DAY = 24 * 60;

const minutesOf = (date: Date) => date.getHours() * 60 + date.getMinutes();

const dateAt = (day: Date, minutes: number) => {
  const date = new Date(day);
  date.setHours(0, minutes, 0, 0);

  return date;
};

const timeFormatter = (locale: string, format: DateTimeFormat) =>
  new Intl.DateTimeFormat(locale, {
    hour: format === '12h' ? 'numeric' : '2-digit',
    minute: '2-digit',
    hourCycle: format === '12h' ? 'h12' : 'h23',
  });

const formatMinutes = (minutes: number, locale: string, format: DateTimeFormat) =>
  timeFormatter(locale, format).format(dateAt(new Date(2000, 0, 1), minutes));

const timesOfDay = (minuteStep: number) =>
  Array.from({ length: Math.ceil(FULL_DAY / minuteStep) }, (_, i) => i * minuteStep);

/** Every time of day, plus the selected one when it falls between steps. */
const timesWith = (selected: number | undefined, minuteStep: number) => {
  const times = timesOfDay(minuteStep);
  if (selected === undefined || times.includes(selected)) return times;

  return [...times, selected].toSorted((a, b) => a - b);
};

/** Lowercase, with Arabic and Persian digits as 0-9. */
const normalizeText = (text: string) =>
  text
    .toLowerCase()
    .replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 0xf))
    .trim();

/** The locale's own words for AM and PM. */
const dayPeriods = (locale: string) => {
  const formatter = timeFormatter(locale, '12h');

  return [9, 21].map((hour) => {
    const part = formatter.formatToParts(new Date(2000, 0, 1, hour)).find(({ type }) => type === 'dayPeriod');

    return normalizeText(part?.value ?? '');
  });
};

const findHalf = (text: string, periods: string[]) => {
  const local = periods.findIndex((period) => period !== '' && text.includes(period));
  if (local !== -1) return local;

  const latin = /[ap]/.exec(text)?.[0];
  if (!latin) return undefined;

  return latin === 'p' ? 1 : 0;
};

/** Reads `930`, `9:30`, `9.30pm`, `2p` or `14` as minutes since midnight. */
const parseTime = (input: string, format: DateTimeFormat, locale: string) => {
  const text = normalizeText(input);
  const periods = dayPeriods(locale);
  const half = findHalf(text, periods);
  const digits = periods
    .reduce((rest, period) => rest.replace(period, ''), text)
    .replace(/[ap]\.?(m\.?)?/, '')
    .trim();
  const match = /^(\d{1,2}?)(?:\s*[:.h]\s*(\d{0,2})|\s*(\d{2}))?$/.exec(digits);
  if (!match) return undefined;

  const hour = Number(match[1]);
  const minute = Number((match[2] ?? match[3] ?? '').padEnd(2, '0'));
  if (hour > 23 || minute > 59) return undefined;
  if (hour > 12 || (half === undefined && (format === '24h' || hour === 0))) return hour * 60 + minute;

  // With no AM or PM typed, take the waking hour: 7 to 11 is morning, 12 to 6 is afternoon.
  const resolvedHalf = half ?? (hour >= 7 && hour < 12 ? 0 : 1);

  return (hour % 12) * 60 + minute + resolvedHalf * HALF_DAY;
};

interface TimeOption {
  minutes: number;
  label: string;
  isDisabled: boolean;
}

interface TimeRowProps {
  option: TimeOption;
  isSelected: boolean;
  isTabbable: boolean;
  onPick: (minutes: number) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
}

const TimeRow = ({ option, isSelected, isTabbable, onPick, onKeyDown }: TimeRowProps) => (
  <button
    type="button"
    role="option"
    aria-selected={isSelected}
    disabled={option.isDisabled}
    data-value={option.minutes}
    data-slot="date-time-picker-option"
    tabIndex={isTabbable ? 0 : -1}
    onClick={() => onPick(option.minutes)}
    onKeyDown={onKeyDown}
    className={cn(
      'h-9 shrink-0 rounded-md px-3 text-start text-sm tabular-nums transition-colors outline-none sm:h-7 sm:px-2',
      'hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50',
      'disabled:pointer-events-none disabled:opacity-50',
      isSelected && 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
    )}
  >
    <span dir="auto">{option.label}</span>
  </button>
);

interface TimeListProps {
  label: string;
  options: TimeOption[];
  selected: number | undefined;
  /** Scrolled into view while nothing is selected. */
  fallback: number;
  onSelect: (minutes: number) => void;
  onPick: (minutes: number) => void;
}

const TimeList = ({ label, options, selected, fallback, onSelect, onPick }: TimeListProps) => {
  const listRef = React.useRef<HTMLDivElement>(null);
  const enabled = options.filter((option) => !option.isDisabled);
  const target = selected ?? fallback;
  const anchor = (enabled.find((option) => option.minutes >= target) ?? enabled.at(-1))?.minutes;

  // Scroll only this list; scrollIntoView would also move the page.
  React.useEffect(() => {
    const list = listRef.current;
    const row = list?.querySelector<HTMLElement>(`[data-value="${anchor}"]`);
    if (!list || !row) return;

    list.scrollTop = row.offsetTop - list.clientHeight / 2 + row.offsetHeight / 2;
  }, [anchor]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, minutes: number) => {
    const index = enabled.findIndex((option) => option.minutes === minutes);
    const last = enabled.length - 1;
    const nextByKey: Partial<Record<string, number>> = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: last };
    const next = nextByKey[event.key];
    if (next === undefined) return;

    event.preventDefault();
    const option = enabled[Math.min(last, Math.max(0, next))];
    onSelect(option.minutes);
    listRef.current?.querySelector<HTMLButtonElement>(`[data-value="${option.minutes}"]`)?.focus();
  };

  return (
    <div
      ref={listRef}
      role="listbox"
      aria-label={label}
      data-slot="date-time-picker-list"
      className="relative flex min-h-0 flex-1 [scrollbar-width:thin] flex-col gap-0.5 overflow-y-auto overscroll-contain p-2 sm:p-1.5"
    >
      {options.map((option) => (
        <TimeRow
          key={option.minutes}
          option={option}
          isSelected={option.minutes === selected}
          isTabbable={option.minutes === anchor}
          onPick={onPick}
          onKeyDown={(event) => handleKeyDown(event, option.minutes)}
        />
      ))}
    </div>
  );
};

/** Text being typed. `isRejected` once Enter was pressed on something that can't be used. */
interface TimeDraft {
  text: string;
  isRejected: boolean;
}

interface TimeInputProps {
  label: string;
  options: TimeOption[];
  /** The typed time, or the current one while nothing is being typed. */
  selected: number | undefined;
  fallback: number;
  draft: TimeDraft | null;
  onDraftChange: (draft: TimeDraft | null) => void;
  onSelect: (minutes: number) => void;
  onPick: (minutes: number) => void;
}

const TimeInput = ({ label, options, selected, fallback, draft, onDraftChange, onSelect, onPick }: TimeInputProps) => {
  const { value, format, locale } = useDateTimePicker();
  const enabled = options.filter((option) => !option.isDisabled);
  const current = enabled.find((option) => option.minutes === selected);
  // Text that isn't a time must not fall back to the current value on Enter.
  const isUsable = current !== undefined && (!draft || parseTime(draft.text, format, locale) !== undefined);

  const handleBlur = () => {
    if (draft && isUsable) onSelect(current.minutes);
    onDraftChange(null);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;

    // Dropped before the popover closes, or the blur would commit it.
    if (event.key === 'Escape') onDraftChange(null);

    if (event.key === 'Enter') {
      event.preventDefault();
      if (isUsable) onPick(current.minutes);
      else if (draft) onDraftChange({ ...draft, isRejected: true });
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const from = selected ?? fallback;
      const next =
        event.key === 'ArrowDown'
          ? enabled.find((option) => option.minutes > from)
          : enabled.findLast((option) => option.minutes < from);
      if (next) onSelect(next.minutes);
    }
  };

  return (
    <Input
      autoComplete="off"
      inputMode={format === '24h' ? 'numeric' : 'text'}
      aria-label={label}
      aria-invalid={draft?.isRejected || undefined}
      placeholder={formatMinutes(fallback, locale, format)}
      data-slot="date-time-picker-input"
      className="h-9 tabular-nums sm:h-8 sm:px-2"
      value={draft?.text ?? (value ? formatMinutes(minutesOf(value), locale, format) : '')}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => onDraftChange({ text: event.target.value, isRejected: false })}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    />
  );
};

interface TimePanelProps {
  label: string;
  /** Minutes since midnight used before any time is set. */
  fallback: number;
  isTimeDisabled?: (date: Date) => boolean;
}

/** A field to type a time into, above a list of every time in the day. */
const TimePanel = ({ label, fallback, isTimeDisabled }: TimePanelProps) => {
  const { value, setValue, setOpen, format, minuteStep, locale } = useDateTimePicker();
  // `null` while the field isn't being edited and mirrors the value.
  const [draft, setDraft] = React.useState<TimeDraft | null>(null);

  const day = value ?? new Date();
  const typed = draft ? parseTime(draft.text, format, locale) : undefined;
  const selected = typed ?? (value && minutesOf(value));
  const options = timesWith(selected, minuteStep).map((minutes) => ({
    minutes,
    label: formatMinutes(minutes, locale, format),
    isDisabled: isTimeDisabled?.(dateAt(day, minutes)) ?? false,
  }));

  const handleSelect = (minutes: number) => {
    setDraft(null);
    setValue(dateAt(day, minutes));
  };

  const handlePick = (minutes: number) => {
    handleSelect(minutes);
    // Without a day yet the time lands on today, so stay open to let the day be changed.
    if (value) setOpen(false);
  };

  const shared = { label, options, selected, fallback, onSelect: handleSelect, onPick: handlePick };

  return (
    <div
      data-slot="date-time-picker-time"
      className="relative h-56 border-t border-border sm:h-auto sm:w-28 sm:border-s sm:border-t-0"
    >
      {/* Out of flow beside the calendar, so the calendar alone sets the height. */}
      <div className="absolute inset-0 flex flex-col">
        <div className="border-b border-border p-2 sm:p-1.5">
          <TimeInput {...shared} draft={draft} onDraftChange={setDraft} />
        </div>
        <TimeList {...shared} />
      </div>
    </div>
  );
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
  const { value, setValue, minuteStep, calendar } = useDateTimePicker();
  const fallback = defaultTime[0] * 60 + defaultTime[1];

  const handleSelectDay = (day: Date | undefined) => {
    // The calendar reports `undefined` when the selected day is clicked again.
    if (!day) return;

    const wanted = dateAt(day, value ? minutesOf(value) : fallback);
    if (!isTimeDisabled?.(wanted)) {
      setValue(wanted);

      return;
    }

    // The time isn't free on this day: move to the closest later one, or else the first.
    const free = timesOfDay(minuteStep)
      .map((minutes) => dateAt(day, minutes))
      .filter((date) => !isTimeDisabled(date));
    const next = free.find((date) => date > wanted) ?? free.at(0);
    if (next) setValue(next);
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
        <TimePanel label={timeLabel} fallback={fallback} isTimeDisabled={isTimeDisabled} />
      </div>
    </PopoverContent>
  );
};

export { DateTimePicker, DateTimePickerTrigger, DateTimePickerContent, useDateTimePicker };
