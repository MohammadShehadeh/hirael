'use client';

import * as React from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/base/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/hirael/bases/base/ui/popover';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

export interface MonthValue {
  year: number;
  month: number;
}
export interface MonthRange {
  from: MonthValue;
  to?: MonthValue;
}
export type MonthPickerMode = 'single' | 'range';

// Default locale for labels, so a static export and the visitor's browser format the same way.
const DEFAULT_LOCALE = 'en-US';

interface MonthPickerSharedContext {
  setValue: (v: MonthValue) => void;
  clear: () => void;
  clearable: boolean;
  min: MonthValue;
  max: MonthValue;
  locale: string;
  displayYear: number;
  setDisplayYear: (n: number) => void;
  disabled?: boolean;
}

type MonthPickerContextValue =
  | (MonthPickerSharedContext & { mode: 'single'; value: MonthValue | undefined })
  | (MonthPickerSharedContext & { mode: 'range'; value: MonthRange | undefined });

const MonthPickerContext = React.createContext<MonthPickerContextValue | null>(null);

const useMonthPicker = () => {
  const ctx = React.useContext(MonthPickerContext);
  if (!ctx) {
    throw new Error('MonthPicker compound components must be used inside <MonthPicker>');
  }

  return ctx;
};

const shortMonthLabels = (locale: string) => {
  const fmt = new Intl.DateTimeFormat(locale, { month: 'short' });

  return Array.from({ length: 12 }, (_, m) => fmt.format(new Date(2024, m, 1)));
};

const currentMonth = (): MonthValue => {
  const d = new Date();

  return { year: d.getFullYear(), month: d.getMonth() };
};

const compareMonth = (a: MonthValue, b: MonthValue) => a.year * 12 + a.month - (b.year * 12 + b.month);

const monthEq = (a: MonthValue | undefined, b: MonthValue | undefined) => !!a && !!b && compareMonth(a, b) === 0;

interface MonthPickerSharedProps {
  /** Earliest selectable month. Takes precedence over `minYear`. */
  min?: MonthValue;
  /** Latest selectable month. Takes precedence over `maxYear`. */
  max?: MonthValue;
  minYear?: number;
  maxYear?: number;
  /** BCP 47 tag for labels. Defaults to `en-US` so server and client render the same text. */
  locale?: string;
  /** Shows a clear button in the popover once something is picked. Clearing reports `null`. */
  clearable?: boolean;
  disabled?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}

/** `null` and `undefined` both mean no selection; `value={null}` stays controlled. */
export type MonthPickerProps =
  | (MonthPickerSharedProps & {
      mode?: 'single';
      value?: MonthValue | null;
      defaultValue?: MonthValue | null;
      onValueChange?: (v: MonthValue | null) => void;
    })
  | (MonthPickerSharedProps & {
      mode: 'range';
      value?: MonthRange | null;
      defaultValue?: MonthRange | null;
      onValueChange?: (range: MonthRange | null) => void;
    });

const nextMonthRange = (current: MonthRange | undefined, month: MonthValue): MonthRange => {
  if (!current || current.to) return { from: month };
  if (compareMonth(month, current.from) < 0) return { from: month, to: current.from };

  return { from: current.from, to: month };
};

const MonthPicker = (props: MonthPickerProps) => {
  const {
    min: minProp,
    max: maxProp,
    minYear = 1900,
    maxYear = 2100,
    locale = DEFAULT_LOCALE,
    clearable = false,
    disabled,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    children,
  } = props;
  const mode = props.mode ?? 'single';
  const {
    value: valueProp,
    defaultValue,
    onValueChange,
    // Destructuring loses the mode union; `mode` still decides which value shape these are.
  } = props as {
    value?: MonthValue | MonthRange | null;
    defaultValue?: MonthValue | MonthRange | null;
    onValueChange?: (v: MonthValue | MonthRange | null) => void;
  };

  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });

  const minYearValue = minProp?.year ?? minYear;
  const minMonthValue = minProp?.month ?? 0;
  const maxYearValue = maxProp?.year ?? maxYear;
  const maxMonthValue = maxProp?.month ?? 11;
  const min: MonthValue = { year: minYearValue, month: minMonthValue };
  const max: MonthValue = { year: maxYearValue, month: maxMonthValue };

  const [internal, setInternal] = React.useState(defaultValue ?? undefined);
  const value = valueProp !== undefined ? (valueProp ?? undefined) : internal;
  const anchorOf = (v: MonthValue | MonthRange | null | undefined) => (v && 'from' in v ? v.from : (v ?? undefined));
  const anchor = anchorOf(value) ?? currentMonth();

  const [displayYear, setDisplayYear] = React.useState<number>(anchor.year);

  const controlledAnchorYear = anchorOf(valueProp)?.year;
  const [prevControlledAnchorYear, setPrevControlledAnchorYear] = React.useState(controlledAnchorYear);
  if (controlledAnchorYear !== prevControlledAnchorYear) {
    setPrevControlledAnchorYear(controlledAnchorYear);
    if (controlledAnchorYear !== undefined) setDisplayYear(controlledAnchorYear);
  }

  const [prevOpen, setPrevOpen] = React.useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setDisplayYear(anchor.year);
  }

  const setValue = (v: MonthValue) => {
    const next = mode === 'single' ? v : nextMonthRange(value && 'from' in value ? value : undefined, v);
    if (valueProp === undefined) setInternal(next);
    onValueChange?.(next);
    if (mode === 'single' || 'to' in next) setOpen(false);
  };

  const clear = () => {
    if (valueProp === undefined) setInternal(undefined);
    onValueChange?.(null);
  };

  const ctx = {
    mode,
    value,
    setValue,
    clear,
    clearable,
    min,
    max,
    locale,
    displayYear,
    setDisplayYear,
    disabled,
  } as MonthPickerContextValue;

  return (
    <MonthPickerContext.Provider value={ctx}>
      <Popover open={open} onOpenChange={setOpen}>
        {children}
      </Popover>
    </MonthPickerContext.Provider>
  );
};

const formatMonthValue = (ctx: MonthPickerContextValue, placeholder: string, fmt: Intl.DateTimeFormat): string => {
  const label = (v: MonthValue) => fmt.format(new Date(v.year, v.month, 1));
  if (!ctx.value) return placeholder;
  if (ctx.mode === 'single') return label(ctx.value);

  return `${label(ctx.value.from)} – ${ctx.value.to ? label(ctx.value.to) : '…'}`;
};

interface MonthPickerTriggerProps extends Omit<React.ComponentProps<'button'>, 'children'> {
  placeholder?: string;
  children?: React.ReactNode;
}

const MonthPickerTrigger = ({
  placeholder = 'Pick a month',
  className,
  children,
  ...props
}: MonthPickerTriggerProps) => {
  const ctx = useMonthPicker();
  const empty = ctx.value === undefined;
  const fmt = new Intl.DateTimeFormat(ctx.locale, { month: 'short', year: 'numeric' });

  return (
    <PopoverTrigger
      render={
        <Button
          type="button"
          variant="outline"
          disabled={ctx.disabled}
          data-slot="month-picker-trigger"
          data-empty={empty || undefined}
          className={cn('w-full justify-between font-normal tabular-nums data-empty:text-muted-foreground', className)}
          {...props}
        />
      }
    >
      {children ?? formatMonthValue(ctx, placeholder, fmt)}
    </PopoverTrigger>
  );
};

const isInRange = (v: MonthValue, range: MonthRange | undefined) => {
  if (!range || range.to === undefined) return false;

  return compareMonth(v, range.from) > 0 && compareMonth(v, range.to) < 0;
};

const isEndpoint = (v: MonthValue, range: MonthRange | undefined) =>
  !!range && (monthEq(v, range.from) || monthEq(v, range.to));

const defaultGridLabel = (year: number) => `Months in ${year}`;

type PageStep = -1 | 1;

interface CellState {
  isSelected: boolean;
  isInRange: boolean;
  isCurrent: boolean;
}

const cellClass = ({ isSelected, isInRange, isCurrent }: CellState) =>
  cn(
    'relative h-9 rounded-sm text-xs tabular-nums transition-colors outline-none',
    'hover:bg-accent hover:text-accent-foreground',
    'focus-visible:ring-2 focus-visible:ring-ring',
    'disabled:opacity-30 disabled:hover:bg-transparent',
    isInRange && 'bg-primary/15 text-foreground',
    isSelected && 'bg-primary text-primary-foreground hover:bg-primary',
    !isSelected && isCurrent && 'ring-1 ring-primary/60 ring-inset',
  );

const isInBounds = (v: MonthValue, min: MonthValue, max: MonthValue) =>
  compareMonth(v, min) >= 0 && compareMonth(v, max) <= 0;

/** The month Tab lands on: the selected one, else this month, else the first that can be picked. */
const tabbableMonthOf = ({ mode, value, displayYear, min, max }: MonthPickerContextValue) => {
  const selected = mode === 'single' ? value : value?.from;
  const isShown = (v: MonthValue | undefined) => v?.year === displayYear && isInBounds(v, min, max);
  const preferred = [selected, currentMonth()].find(isShown);
  if (preferred) return preferred.month;

  const first = Array.from({ length: 12 }, (_, month) => month).find((month) =>
    isInBounds({ year: displayYear, month }, min, max),
  );

  return first ?? 0;
};

interface MonthCellProps {
  label: string;
  month: number;
  isTabbable: boolean;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

const MonthCell = ({ label, month, isTabbable, onKeyDown }: MonthCellProps) => {
  const ctx = useMonthPicker();
  const v: MonthValue = { year: ctx.displayYear, month };
  const isSelected = ctx.mode === 'single' ? monthEq(ctx.value, v) : isEndpoint(v, ctx.value);
  const inRange = ctx.mode === 'range' && isInRange(v, ctx.value);
  const isCurrent = monthEq(currentMonth(), v);
  const yearMonthFmt = new Intl.DateTimeFormat(ctx.locale, { month: 'long', year: 'numeric' });

  return (
    <button
      type="button"
      role="gridcell"
      data-month-key={v.year * 12 + month}
      data-slot="month-picker-cell"
      disabled={!isInBounds(v, ctx.min, ctx.max)}
      aria-selected={isSelected || inRange}
      aria-current={isCurrent ? 'date' : undefined}
      aria-label={yearMonthFmt.format(new Date(v.year, month, 1))}
      onClick={() => ctx.setValue(v)}
      onKeyDown={onKeyDown}
      tabIndex={isTabbable ? 0 : -1}
      className={cellClass({ isSelected, isInRange: inRange, isCurrent })}
    >
      {label}
    </button>
  );
};

/** How many cells an arrow key moves the focus in a four-column grid. */
const arrowDelta = (e: React.KeyboardEvent) => {
  const forward = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1;
  const deltaByKey: Partial<Record<string, number>> = {
    ArrowLeft: -forward,
    ArrowRight: forward,
    ArrowUp: -4,
    ArrowDown: 4,
  };

  return deltaByKey[e.key];
};

/** How many months a key moves the focus, or `undefined` for any other key. */
const monthDelta = (e: React.KeyboardEvent, month: number) => {
  const deltaByKey: Partial<Record<string, number>> = {
    Home: -(month % 4),
    End: 3 - (month % 4),
    PageUp: -12,
    PageDown: 12,
  };

  return arrowDelta(e) ?? deltaByKey[e.key];
};

interface MonthGridProps {
  label: string;
  /** Focus the grid as it appears, after a year was picked. */
  shouldFocus: boolean;
}

const MonthGrid = ({ label, shouldFocus }: MonthGridProps) => {
  const ctx = useMonthPicker();
  const gridRef = React.useRef<HTMLDivElement>(null);
  const labels = shortMonthLabels(ctx.locale);
  const tabbable = tabbableMonthOf(ctx);

  const focusCell = (key: number) =>
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-month-key="${key}"]`)?.focus();

  React.useEffect(() => {
    if (shouldFocus) gridRef.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
  }, [shouldFocus]);

  const handleKeyDown = (e: React.KeyboardEvent, month: number) => {
    const delta = monthDelta(e, month);
    if (delta === undefined) return;

    e.preventDefault();
    const key = ctx.displayYear * 12 + month + delta;
    const next = { year: Math.floor(key / 12), month: ((key % 12) + 12) % 12 };
    // Past the first/last allowed month: stay put rather than wrap within the same year.
    if (!isInBounds(next, ctx.min, ctx.max)) return;
    if (next.year === ctx.displayYear) {
      focusCell(key);

      return;
    }
    ctx.setDisplayYear(next.year);
    requestAnimationFrame(() => focusCell(key));
  };

  return (
    <div ref={gridRef} role="grid" aria-label={label} data-slot="month-picker-grid" className="grid gap-1">
      {[0, 4, 8].map((start) => (
        <div key={start} role="row" className="grid grid-cols-4 gap-1">
          {labels.slice(start, start + 4).map((monthLabel, col) => (
            <MonthCell
              key={monthLabel}
              label={monthLabel}
              month={start + col}
              isTabbable={start + col === tabbable}
              onKeyDown={(e) => handleKeyDown(e, start + col)}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

interface YearListProps {
  label: string;
  onPick: (year: number) => void;
}

/** Every allowed year in one scrolling list, so a distant one is a scroll and a click away. */
const YearList = ({ label, onPick }: YearListProps) => {
  const { min, max, displayYear } = useMonthPicker();
  const listRef = React.useRef<HTMLDivElement>(null);
  const years = Array.from({ length: max.year - min.year + 1 }, (_, i) => min.year + i);

  const focusYear = (year: number) => listRef.current?.querySelector<HTMLElement>(`[data-year="${year}"]`)?.focus();

  // Scroll only this list; scrollIntoView would also move the page.
  React.useEffect(() => {
    const list = listRef.current;
    const cell = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !cell) return;

    list.scrollTop = cell.offsetTop - list.clientHeight / 2 + cell.offsetHeight / 2;
    cell.focus({ preventScroll: true });
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent, year: number) => {
    if (e.key === 'Home') focusYear(min.year);
    if (e.key === 'End') focusYear(max.year);
    const delta = arrowDelta(e);
    // A year past either end has no button, so the focus stays put.
    if (delta !== undefined) focusYear(year + delta);
    if (delta !== undefined || e.key === 'Home' || e.key === 'End') e.preventDefault();
  };

  return (
    <div
      ref={listRef}
      role="listbox"
      aria-label={label}
      data-slot="month-picker-years"
      className="relative grid h-40 [scrollbar-width:thin] grid-cols-4 content-start gap-1 overflow-y-auto overscroll-contain p-0.5"
    >
      {years.map((year) => (
        <button
          key={year}
          type="button"
          role="option"
          aria-selected={year === displayYear}
          data-year={year}
          data-slot="month-picker-year"
          tabIndex={year === displayYear ? 0 : -1}
          onClick={() => onPick(year)}
          onKeyDown={(e) => handleKeyDown(e, year)}
          className={cellClass({
            isSelected: year === displayYear,
            isInRange: false,
            isCurrent: year === currentMonth().year,
          })}
        >
          {year}
        </button>
      ))}
    </div>
  );
};

interface YearStepButtonProps {
  step: PageStep;
  label: string;
  isHidden: boolean;
}

const YearStepButton = ({ step, label, isHidden }: YearStepButtonProps) => {
  const { displayYear, setDisplayYear, min, max } = useMonthPicker();
  const next = displayYear + step;
  const Icon = step < 0 ? ChevronLeft : ChevronRight;

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      disabled={next < min.year || next > max.year}
      onClick={() => setDisplayYear(next)}
      className={cn('size-7', isHidden && 'invisible')}
    >
      <Icon className="size-3.5 rtl:rotate-180" />
    </Button>
  );
};

interface YearCaptionProps {
  label: string;
  isOpen: boolean;
  onToggle: () => void;
}

/** The year shown, which opens the list of years. */
const YearCaption = ({ label, isOpen, onToggle }: YearCaptionProps) => {
  const { displayYear } = useMonthPicker();

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      data-slot="month-picker-caption"
      aria-expanded={isOpen}
      aria-label={`${label}, ${displayYear}`}
      onClick={onToggle}
      className="h-7 gap-1 px-2 tabular-nums"
    >
      {displayYear}
      <ChevronDown className={cn('size-3.5 text-muted-foreground transition-transform', isOpen && 'rotate-180')} />
    </Button>
  );
};

interface ClearButtonProps {
  label: string;
  onClear: () => void;
}

const ClearButton = ({ label, onClear }: ClearButtonProps) => (
  <Button
    type="button"
    variant="ghost"
    size="sm"
    data-slot="month-picker-clear"
    onClick={onClear}
    className="mt-2 w-full"
  >
    <X />
    {label}
  </Button>
);

interface MonthPickerLabels {
  previousLabel: string;
  nextLabel: string;
  gridLabel: (year: number) => string;
  yearsLabel: string;
  clearLabel: string;
}

type MonthPickerView = 'months' | 'years';

// Its own component so the popover always opens on the months.
const MonthPickerBody = ({ previousLabel, nextLabel, gridLabel, yearsLabel, clearLabel }: MonthPickerLabels) => {
  const ctx = useMonthPicker();
  const [view, setView] = React.useState<MonthPickerView>('months');
  const [hasPickedYear, setHasPickedYear] = React.useState(false);
  const isYears = view === 'years';

  const handlePickYear = (year: number) => {
    ctx.setDisplayYear(year);
    setHasPickedYear(true);
    setView('months');
  };

  return (
    <>
      <div data-slot="month-picker-header" className="mb-2 flex items-center justify-between">
        <YearStepButton step={-1} label={previousLabel} isHidden={isYears} />
        <YearCaption label={yearsLabel} isOpen={isYears} onToggle={() => setView(isYears ? 'months' : 'years')} />
        <YearStepButton step={1} label={nextLabel} isHidden={isYears} />
      </div>
      {isYears ? (
        <YearList label={yearsLabel} onPick={handlePickYear} />
      ) : (
        <MonthGrid label={gridLabel(ctx.displayYear)} shouldFocus={hasPickedYear} />
      )}
      {ctx.clearable && ctx.value !== undefined && <ClearButton label={clearLabel} onClear={ctx.clear} />}
    </>
  );
};

interface MonthPickerContentProps
  extends Omit<React.ComponentProps<typeof PopoverContent>, 'children'>, Partial<MonthPickerLabels> {}

const MonthPickerContent = ({
  previousLabel = 'Previous year',
  nextLabel = 'Next year',
  gridLabel = defaultGridLabel,
  yearsLabel = 'Choose a year',
  clearLabel = 'Clear',
  className,
  ...props
}: MonthPickerContentProps) => (
  <PopoverContent align="start" data-slot="month-picker-content" className={cn('block w-64 p-3', className)} {...props}>
    <MonthPickerBody
      previousLabel={previousLabel}
      nextLabel={nextLabel}
      gridLabel={gridLabel}
      yearsLabel={yearsLabel}
      clearLabel={clearLabel}
    />
  </PopoverContent>
);

export { MonthPicker, MonthPickerTrigger, MonthPickerContent };
