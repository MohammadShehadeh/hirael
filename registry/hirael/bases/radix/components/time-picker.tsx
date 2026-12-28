'use client';

import * as React from 'react';
import { Clock, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { Input } from '@/registry/hirael/bases/radix/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/hirael/bases/radix/ui/popover';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

export interface TimeValue {
  hour: number;
  minute: number;
  second?: number;
}

export type TimeFormat = '12h' | '24h';

const HALF_DAY = 12 * 60 * 60;
const FULL_DAY = 24 * 60 * 60;

const secondsOf = ({ hour, minute, second = 0 }: TimeValue) => (hour * 60 + minute) * 60 + second;

const timeAt = (seconds: number, showSeconds: boolean): TimeValue => {
  const time = { hour: Math.floor(seconds / 3600), minute: Math.floor(seconds / 60) % 60 };

  return showSeconds ? { ...time, second: seconds % 60 } : time;
};

interface TimeDisplay {
  /** 12-hour clock with AM and PM, or 24-hour. */
  format: TimeFormat;
  /** BCP 47 tag for the times. Defaults to `en-US` so server and client render the same text. */
  locale: string;
  showSeconds: boolean;
}

const createFormatter = ({ format, locale, showSeconds }: TimeDisplay) =>
  new Intl.DateTimeFormat(locale, {
    hour: format === '12h' ? 'numeric' : '2-digit',
    minute: '2-digit',
    second: showSeconds ? '2-digit' : undefined,
    hourCycle: format === '12h' ? 'h12' : 'h23',
  });

const formatSeconds = (formatter: Intl.DateTimeFormat, seconds: number) =>
  formatter.format(new Date(2000, 0, 1, 0, 0, seconds));

/** Every time of day, plus the selected one when it falls between steps. */
const timesWith = (selected: number | undefined, minuteStep: number) => {
  const step = Math.max(1, minuteStep) * 60;
  const times = Array.from({ length: Math.ceil(FULL_DAY / step) }, (_, i) => i * step);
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
  const formatter = createFormatter({ format: '12h', locale, showSeconds: false });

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

const TIME_PATTERN = /^(\d{1,2}?)(?:\s*[:.h]\s*(\d{0,2})(?:\s*[:.]\s*(\d{0,2}))?|\s*(\d{2})(\d{2})?)?$/;

/** Reads `930`, `9:30`, `9.30pm`, `2p` or `14` as seconds since midnight, and `9:30:15` when seconds are shown. */
const parseTime = (input: string, { format, locale, showSeconds }: TimeDisplay) => {
  const text = normalizeText(input);
  const periods = dayPeriods(locale);
  const half = findHalf(text, periods);
  const digits = periods
    .reduce((rest, period) => rest.replace(period, ''), text)
    .replace(/[ap]\.?(m\.?)?/, '')
    .trim();
  const match = TIME_PATTERN.exec(digits);
  if (!match) return undefined;

  const typedSeconds = match[3] ?? match[5];
  if (typedSeconds !== undefined && !showSeconds) return undefined;

  const hour = Number(match[1]);
  const minute = Number((match[2] ?? match[4] ?? '').padEnd(2, '0'));
  const second = Number((typedSeconds ?? '').padEnd(2, '0'));
  if (hour > 23 || minute > 59 || second > 59) return undefined;
  if (hour > 12 || (half === undefined && (format === '24h' || hour === 0))) return secondsOf({ hour, minute, second });

  // With no AM or PM typed, take the waking hour: 7 to 11 is morning, 12 to 6 is afternoon.
  const resolvedHalf = half ?? (hour >= 7 && hour < 12 ? 0 : 1);

  return secondsOf({ hour: hour % 12, minute, second }) + resolvedHalf * HALF_DAY;
};

interface TimeOption {
  seconds: number;
  label: string;
  isDisabled: boolean;
}

interface TimeRowProps {
  option: TimeOption;
  isSelected: boolean;
  isTabbable: boolean;
  onPick: (seconds: number) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
}

const TimeRow = ({ option, isSelected, isTabbable, onPick, onKeyDown }: TimeRowProps) => (
  <button
    type="button"
    role="option"
    aria-selected={isSelected}
    disabled={option.isDisabled}
    data-value={option.seconds}
    data-slot="time-picker-option"
    tabIndex={isTabbable ? 0 : -1}
    onClick={() => onPick(option.seconds)}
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
  onSelect: (seconds: number) => void;
  onPick: (seconds: number) => void;
}

const TimeList = ({ label, options, selected, fallback, onSelect, onPick }: TimeListProps) => {
  const listRef = React.useRef<HTMLDivElement>(null);
  const enabled = options.filter((option) => !option.isDisabled);
  const target = selected ?? fallback;
  const anchor = (enabled.find((option) => option.seconds >= target) ?? enabled.at(-1))?.seconds;

  // Scroll only this list; scrollIntoView would also move the page.
  React.useEffect(() => {
    const list = listRef.current;
    const row = list?.querySelector<HTMLElement>(`[data-value="${anchor}"]`);
    if (!list || !row) return;

    list.scrollTop = row.offsetTop - list.clientHeight / 2 + row.offsetHeight / 2;
  }, [anchor]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, seconds: number) => {
    const index = enabled.findIndex((option) => option.seconds === seconds);
    const last = enabled.length - 1;
    const nextByKey: Partial<Record<string, number>> = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: last };
    const next = nextByKey[event.key];
    if (next === undefined) return;

    event.preventDefault();
    const option = enabled[Math.min(last, Math.max(0, next))];
    onSelect(option.seconds);
    listRef.current?.querySelector<HTMLButtonElement>(`[data-value="${option.seconds}"]`)?.focus();
  };

  return (
    <div
      ref={listRef}
      role="listbox"
      aria-label={label}
      data-slot="time-picker-list"
      className="relative flex min-h-0 flex-1 [scrollbar-width:thin] flex-col gap-0.5 overflow-y-auto overscroll-contain p-2 sm:p-1.5"
    >
      {options.map((option) => (
        <TimeRow
          key={option.seconds}
          option={option}
          isSelected={option.seconds === selected}
          isTabbable={option.seconds === anchor}
          onPick={onPick}
          onKeyDown={(event) => handleKeyDown(event, option.seconds)}
        />
      ))}
    </div>
  );
};

const nextOption = (options: TimeOption[], from: number, key: 'ArrowDown' | 'ArrowUp') =>
  key === 'ArrowDown'
    ? options.find((option) => option.seconds > from)
    : options.findLast((option) => option.seconds < from);

/** Text being typed. `isRejected` once Enter was pressed on something that can't be used. */
interface TimeDraft {
  text: string;
  isRejected: boolean;
}

// Left alone, a click drops the selection and typing adds to the old time instead of replacing it.
const selectText = (event: React.MouseEvent<HTMLInputElement>) => {
  event.preventDefault();
  event.currentTarget.focus();
  event.currentTarget.select();
};

interface TimeInputProps extends Pick<React.ComponentProps<typeof Input>, 'placeholder' | 'inputMode'> {
  label: string;
  options: TimeOption[];
  /** The typed time, or the current one while nothing is being typed. */
  selected: number | undefined;
  fallback: number;
  /** The current value, shown while nothing is being typed. */
  text: string;
  draft: TimeDraft | null;
  /** The draft reads as a time, or there is no draft. */
  isReadable: boolean;
  onDraftChange: (draft: TimeDraft | null) => void;
  onSelect: (seconds: number) => void;
  onPick: (seconds: number) => void;
}

const TimeInput = ({
  label,
  options,
  selected,
  fallback,
  text,
  draft,
  isReadable,
  onDraftChange,
  onSelect,
  onPick,
  ...props
}: TimeInputProps) => {
  const enabled = options.filter((option) => !option.isDisabled);
  const current = enabled.find((option) => option.seconds === selected);
  // Text that isn't a time must not fall back to the current value on Enter.
  const isUsable = isReadable && current !== undefined;

  const handleBlur = () => {
    if (draft && isUsable) onSelect(current.seconds);
    onDraftChange(null);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;

    // Dropped before the popover closes, or the blur would commit it.
    if (event.key === 'Escape') onDraftChange(null);

    if (event.key === 'Enter') {
      event.preventDefault();
      if (isUsable) onPick(current.seconds);
      else if (draft) onDraftChange({ ...draft, isRejected: true });
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = nextOption(enabled, selected ?? fallback, event.key);
      if (next) onSelect(next.seconds);
    }
  };

  return (
    <Input
      {...props}
      autoComplete="off"
      aria-label={label}
      aria-invalid={draft?.isRejected || undefined}
      data-slot="time-picker-input"
      className="h-9 tabular-nums sm:h-8 sm:px-2"
      value={draft?.text ?? text}
      onFocus={(event) => event.currentTarget.select()}
      onMouseDown={draft ? undefined : selectText}
      onChange={(event) => onDraftChange({ text: event.target.value, isRejected: false })}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    />
  );
};

export interface TimePickerPanelProps extends Partial<TimeDisplay> {
  value: TimeValue | null;
  /** Fires on every change, including arrow keys. */
  onValueChange: (value: TimeValue) => void;
  /** Fires after `onValueChange` when a time is clicked or confirmed with Enter. */
  onConfirm?: () => void;
  /** Minutes between times in the list. Any minute can still be typed. */
  minuteStep?: number;
  /** Where the list starts before any time is set. */
  defaultTime?: TimeValue;
  /** Return `true` for a time that can't be picked. */
  isTimeDisabled?: (time: TimeValue) => boolean;
  /** Name of the field and list for screen readers. */
  label?: string;
  className?: string;
}

const DEFAULT_TIME: TimeValue = { hour: 9, minute: 0 };

/** A field to type a time into, above a list of every time in the day. Fills its parent's height. */
const TimePickerPanel = ({
  value,
  onValueChange,
  onConfirm,
  format = '24h',
  locale = 'en-US',
  showSeconds = false,
  minuteStep = 30,
  defaultTime = DEFAULT_TIME,
  isTimeDisabled,
  label = 'Time',
  className,
}: TimePickerPanelProps) => {
  // `null` while the field isn't being edited and mirrors the value.
  const [draft, setDraft] = React.useState<TimeDraft | null>(null);

  const display: TimeDisplay = { format, locale, showSeconds };
  const formatter = createFormatter(display);
  const typed = draft ? parseTime(draft.text, display) : undefined;
  const current = value ? secondsOf(timeAt(secondsOf(value), showSeconds)) : undefined;
  const selected = typed ?? current;
  const fallback = secondsOf(defaultTime);
  const options = timesWith(selected, minuteStep).map((seconds) => ({
    seconds,
    label: formatSeconds(formatter, seconds),
    isDisabled: isTimeDisabled?.(timeAt(seconds, showSeconds)) ?? false,
  }));

  const handleSelect = (seconds: number) => {
    setDraft(null);
    onValueChange(timeAt(seconds, showSeconds));
  };

  const handlePick = (seconds: number) => {
    handleSelect(seconds);
    onConfirm?.();
  };

  const shared = { label, options, selected, fallback, onSelect: handleSelect, onPick: handlePick };

  return (
    <div data-slot="time-picker-panel" className={cn('flex h-full min-h-0 flex-col', className)}>
      <div className="border-b border-border p-2 sm:p-1.5">
        <TimeInput
          {...shared}
          text={current === undefined ? '' : formatSeconds(formatter, current)}
          placeholder={formatSeconds(formatter, fallback)}
          inputMode={format === '24h' ? 'numeric' : 'text'}
          draft={draft}
          isReadable={!draft || typed !== undefined}
          onDraftChange={setDraft}
        />
      </div>
      <TimeList {...shared} />
    </div>
  );
};

interface TimePickerContextValue extends TimeDisplay {
  value: TimeValue | null;
  setValue: (value: TimeValue | null) => void;
  clearable: boolean;
  minuteStep: number;
  setOpen: (open: boolean) => void;
  disabled?: boolean;
}

const TimePickerContext = React.createContext<TimePickerContextValue | null>(null);

const useTimePicker = () => {
  const ctx = React.useContext(TimePickerContext);
  if (!ctx) {
    throw new Error('TimePicker compound components must be used inside <TimePicker>');
  }

  return ctx;
};

export interface TimePickerProps extends Partial<TimeDisplay> {
  value?: TimeValue | null;
  defaultValue?: TimeValue;
  /** Reports every change, including `null` when the value is cleared. */
  onValueChange?: (v: TimeValue | null) => void;
  clearable?: boolean;
  /** Minutes between times in the list. Any minute can still be typed. */
  minuteStep?: number;
  disabled?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}

const TimePicker = ({
  value: valueProp,
  defaultValue,
  onValueChange,
  clearable = false,
  format = '24h',
  locale = 'en-US',
  showSeconds = false,
  minuteStep = 30,
  disabled,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
}: TimePickerProps) => {
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });

  const [value, setValue] = useControllableState<TimeValue | null>({
    prop: valueProp,
    defaultProp: defaultValue ?? null,
    onChange: onValueChange,
  });

  const ctx: TimePickerContextValue = {
    value,
    setValue,
    clearable,
    format,
    locale,
    showSeconds,
    minuteStep,
    setOpen,
    disabled,
  };

  return (
    <TimePickerContext.Provider value={ctx}>
      <Popover open={open} onOpenChange={setOpen}>
        {children}
      </Popover>
    </TimePickerContext.Provider>
  );
};

interface TimePickerTriggerProps extends Omit<React.ComponentProps<'button'>, 'children'> {
  placeholder?: string;
  children?: React.ReactNode;
}

const TimePickerTrigger = ({ placeholder = 'Pick a time', className, children, ...props }: TimePickerTriggerProps) => {
  const ctx = useTimePicker();
  const label = ctx.value ? formatSeconds(createFormatter(ctx), secondsOf(ctx.value)) : null;

  return (
    <PopoverTrigger asChild>
      <Button
        type="button"
        variant="outline"
        disabled={ctx.disabled}
        data-slot="time-picker-trigger"
        data-empty={!ctx.value || undefined}
        className={cn('w-full justify-start font-normal tabular-nums data-empty:text-muted-foreground', className)}
        {...props}
      >
        <Clock className="text-muted-foreground" />
        <span data-slot="time-picker-trigger-label" className="flex-1 truncate text-start">
          {children ?? label ?? placeholder}
        </span>
      </Button>
    </PopoverTrigger>
  );
};

interface TimePickerContentProps
  extends
    Omit<React.ComponentProps<typeof PopoverContent>, 'children'>,
    Pick<TimePickerPanelProps, 'defaultTime' | 'isTimeDisabled'> {
  /** Name of the time field and list for screen readers. */
  timeLabel?: string;
  /** Text of the clear button. */
  clearLabel?: string;
}

// Focusing the field on a touch screen would open the keyboard over the list.
const handleOpenAutoFocus = (event: Event) => {
  if (!window.matchMedia('(pointer: coarse)').matches) return;

  event.preventDefault();
  if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus();
};

const TimePickerContent = ({
  defaultTime,
  isTimeDisabled,
  timeLabel,
  clearLabel = 'Clear',
  className,
  ...props
}: TimePickerContentProps) => {
  const { value, setValue, clearable, setOpen, format, locale, showSeconds, minuteStep } = useTimePicker();

  return (
    <PopoverContent
      align="start"
      data-slot="time-picker-content"
      onOpenAutoFocus={handleOpenAutoFocus}
      className={cn('flex h-64 w-36 flex-col gap-0 p-0', className)}
      {...props}
    >
      <TimePickerPanel
        value={value}
        onValueChange={setValue}
        onConfirm={() => setOpen(false)}
        format={format}
        locale={locale}
        showSeconds={showSeconds}
        minuteStep={minuteStep}
        defaultTime={defaultTime}
        isTimeDisabled={isTimeDisabled}
        label={timeLabel}
        className="flex-1"
      />
      {clearable && value && (
        <div data-slot="time-picker-content-footer" className="border-t border-border p-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-slot="time-picker-clear"
            onClick={() => setValue(null)}
            className="w-full"
          >
            <X />
            {clearLabel}
          </Button>
        </div>
      )}
    </PopoverContent>
  );
};

export { TimePicker, TimePickerTrigger, TimePickerContent, TimePickerPanel };
