'use client';

import * as React from 'react';
import { addDays, addMonths, startOfDay } from 'date-fns';

import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/registry/hirael/bases/radix/ui/tooltip';

const CELL_SIZES = { sm: 10, md: 12, lg: 16 } as const;
const MS_PER_DAY = 86_400_000;

const DEFAULT_LEVEL_CLASSES = ['bg-muted', 'bg-primary/25', 'bg-primary/50', 'bg-primary/75', 'bg-primary'];
const LAST_LEVEL_CLASS_INDEX = DEFAULT_LEVEL_CLASSES.length - 1;

const defaultClassForLevel = (level: number, levels: number) => {
  if (level <= 0 || levels <= 1) return DEFAULT_LEVEL_CLASSES[0];
  const index = Math.max(1, Math.round((level / (levels - 1)) * LAST_LEVEL_CLASS_INDEX));

  return DEFAULT_LEVEL_CLASSES[Math.min(index, LAST_LEVEL_CLASS_INDEX)];
};

const toLocalDate = (input: Date | string): Date => {
  if (input instanceof Date) return startOfDay(input);
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(input);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }

  return startOfDay(new Date(input));
};

const dayKey = (date: Date): number => {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
};

const fromDayKey = (key: number): Date => {
  return new Date(Math.floor(key / 10000), (Math.floor(key / 100) % 100) - 1, key % 100);
};

// "Today" is read on the client only: a prerendered page would otherwise freeze the build date into the HTML.
const subscribeNever = () => () => {};
const getTodayKey = () => dayKey(new Date());
const getServerTodayKey = () => null;

interface CalendarHeatmapCell {
  date: Date;
  value: number;
  level: number;
  inRange: boolean;
}

const NO_CELLS: CalendarHeatmapCell[] = [];

type CalendarHeatmapCellSize = keyof typeof CELL_SIZES | number;

const resolveCellSize = (cellSize: CalendarHeatmapCellSize): number => {
  return typeof cellSize === 'number' ? cellSize : CELL_SIZES[cellSize];
};

interface CalendarHeatmapDatum {
  date: Date | string;
  value: number;
}

interface CalendarHeatmapProps extends Omit<React.ComponentProps<'div'>, 'onSelect'> {
  data: CalendarHeatmapDatum[];
  endDate?: Date;
  startDate?: Date;
  months?: number;
  weekStartsOn?: 0 | 1;
  levels?: number;
  thresholds?: number[];
  classForLevel?: (level: number) => string;
  cellSize?: CalendarHeatmapCellSize;
  gap?: number;
  /** Defaults to `en-US` so server and client render the same labels. */
  locale?: string;
  showMonthLabels?: boolean;
  showWeekdayLabels?: boolean;
  tooltipFormatter?: (date: Date, value: number) => React.ReactNode;
  onSelectDay?: (date: Date, value: number) => void;
}

interface WeekdayLabel {
  label: string;
  isVisible: boolean;
}

const buildWeekdayLabels = (locale: string, weekStartsOn: number): WeekdayLabel[] => {
  const dayFormatter = new Intl.DateTimeFormat(locale, { weekday: 'short' });

  return Array.from({ length: 7 }, (_, row) => {
    const day = (weekStartsOn + row) % 7;

    return {
      label: dayFormatter.format(new Date(2024, 0, 7 + day)),
      isVisible: day === 1 || day === 3 || day === 5,
    };
  });
};

const sumValuesByDay = (data: CalendarHeatmapDatum[]) => {
  const values = new Map<number, number>();
  for (const datum of data) {
    const key = dayKey(toLocalDate(datum.date));
    values.set(key, (values.get(key) ?? 0) + datum.value);
  }

  return values;
};

const levelForValue = (value: number, max: number, levels: number, thresholds: number[] | undefined) => {
  if (value <= 0 || levels <= 1) return 0;
  // Without thresholds the scale splits (0, max] evenly, so any activity at all reads as level 1, not as empty.
  if (!thresholds) return Math.min(levels - 1, Math.max(1, Math.ceil((value / max) * (levels - 1))));

  return Math.min(thresholds.filter((cut) => value >= cut).length, levels - 1);
};

interface CellOptions
  extends Required<Pick<CalendarHeatmapProps, 'weekStartsOn' | 'levels'>>, Pick<CalendarHeatmapProps, 'thresholds'> {
  rangeStart: Date;
  rangeEnd: Date;
  values: Map<number, number>;
}

/** Whole weeks, from the week `rangeStart` falls in to the week `rangeEnd` falls in. */
const buildCells = ({ rangeStart, rangeEnd, values, weekStartsOn, levels, thresholds }: CellOptions) => {
  const leading = (rangeStart.getDay() - weekStartsOn + 7) % 7;
  const gridStart = addDays(rangeStart, -leading);
  // A clock change inside the range leaves the span an hour off a whole number of days.
  const totalDays = Math.round((rangeEnd.getTime() - gridStart.getTime()) / MS_PER_DAY) + 1;
  const weekCount = Math.ceil(totalDays / 7);

  const days = Array.from({ length: weekCount * 7 }, (_, index) => {
    const date = addDays(gridStart, index);
    const inRange = date >= rangeStart && date <= rangeEnd;

    return { date, inRange, value: inRange ? (values.get(dayKey(date)) ?? 0) : 0 };
  });
  const highest = days.reduce((max, day) => Math.max(max, day.value), 0);
  const scaleMax = highest <= 0 ? 1 : highest;

  const cells: CalendarHeatmapCell[] = days.map((day) => ({
    ...day,
    level: day.inRange ? levelForValue(day.value, scaleMax, levels, thresholds) : 0,
  }));

  return { cells, weekCount };
};

interface MonthLabel {
  weekIndex: number;
  label: string;
}

const buildMonthLabels = (cells: CalendarHeatmapCell[], locale: string): MonthLabel[] => {
  const monthFormatter = new Intl.DateTimeFormat(locale, { month: 'short' });

  const candidates: MonthLabel[] = [];
  let lastMonth = -1;
  for (const [index, cell] of cells.entries()) {
    if (!cell.inRange) continue;
    const month = cell.date.getMonth();
    if (month === lastMonth) continue;

    lastMonth = month;
    candidates.push({ weekIndex: Math.floor(index / 7), label: monthFormatter.format(cell.date) });
  }

  return candidates.filter((candidate, index) => {
    const next = candidates[index + 1];

    return !next || next.weekIndex - candidate.weekIndex >= 3;
  });
};

type TodayKey = ReturnType<typeof getTodayKey> | null;

interface HeatmapOptions
  extends
    Pick<CalendarHeatmapProps, 'data' | 'endDate' | 'startDate' | 'thresholds'>,
    Required<Pick<CalendarHeatmapProps, 'months' | 'weekStartsOn' | 'levels' | 'locale'>> {
  todayKey: TodayKey;
}

const buildHeatmap = ({
  data,
  endDate,
  startDate,
  months,
  weekStartsOn,
  levels,
  thresholds,
  locale,
  todayKey,
}: HeatmapOptions) => {
  const weekdayLabels = buildWeekdayLabels(locale, weekStartsOn);

  const today = todayKey === null ? null : fromDayKey(todayKey);
  const rangeEnd = endDate ? toLocalDate(endDate) : today;
  if (!rangeEnd) return { cells: NO_CELLS, weekCount: 0, monthLabels: [], weekdayLabels };

  const rangeStart = startDate ? toLocalDate(startDate) : addDays(addMonths(rangeEnd, -months), 1);
  const values = sumValuesByDay(data);
  const { cells, weekCount } = buildCells({ rangeStart, rangeEnd, values, weekStartsOn, levels, thresholds });

  return { cells, weekCount, monthLabels: buildMonthLabels(cells, locale), weekdayLabels };
};

const useHeatmap = (options: Omit<HeatmapOptions, 'todayKey'>) => {
  const todayKey = React.useSyncExternalStore(subscribeNever, getTodayKey, getServerTodayKey);

  return { todayKey, ...buildHeatmap({ ...options, todayKey }) };
};

/** The cell an arrow, Home or End key moves to from `index`, or null for any other key. */
const nextCellIndex = (key: string, index: number, cells: CalendarHeatmapCell[], isRtl: boolean): number | null => {
  switch (key) {
    case 'ArrowUp':
      return index - 1;
    case 'ArrowDown':
      return index + 1;
    case 'ArrowLeft':
      return index + (isRtl ? 7 : -7);
    case 'ArrowRight':
      return index + (isRtl ? -7 : 7);
    case 'Home': {
      let target = index - (index % 7);
      while (target < index && !cells[target]?.inRange) target += 1;

      return target;
    }
    case 'End': {
      let target = index - (index % 7) + 6;
      while (target > index && !cells[target]?.inRange) target -= 1;

      return target;
    }
    default:
      return null;
  }
};

const tooltipAnchorStyle = (activeIndex: number | null, size: number, gap: number): React.CSSProperties => {
  if (activeIndex === null) return { top: 0, insetInlineStart: 0, width: 0, height: 0 };

  return {
    top: (activeIndex % 7) * (size + gap),
    insetInlineStart: Math.floor(activeIndex / 7) * (size + gap),
    width: size,
    height: size,
  };
};

const useDayText = (locale: string, tooltipFormatter: CalendarHeatmapProps['tooltipFormatter']) => {
  const dateFormat = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric' });
  const numberFormat = new Intl.NumberFormat(locale);
  const defaultFormatter = (date: Date, value: number) => `${dateFormat.format(date)}: ${numberFormat.format(value)}`;

  const formatLabel = (date: Date, value: number) => {
    const tooltip = tooltipFormatter?.(date, value);

    return typeof tooltip === 'string' ? tooltip : defaultFormatter(date, value);
  };

  return { formatLabel, formatTooltip: tooltipFormatter ?? defaultFormatter };
};

const useDayTooltip = (cells: CalendarHeatmapCell[]) => {
  // The last day stays active after the tooltip closes, so the exit animation keeps its text and position.
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const activeCell = activeIndex !== null && cells[activeIndex]?.inRange ? cells[activeIndex] : null;

  const showDay = (index: number) => {
    setActiveIndex(index);
    setIsOpen(true);
  };

  const hide = () => setIsOpen(false);

  // The gaps between cells keep the current day: closing there and reopening on the next cell drops the tooltip mid-move.
  const handleGridPointerOver = (event: React.PointerEvent<HTMLDivElement>) => {
    const cell = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-index]') : null;
    if (cell) showDay(Number(cell.dataset.index));
  };

  return { activeIndex, activeCell, isOpen: isOpen && activeCell !== null, showDay, hide, handleGridPointerOver };
};

const useRovingDay = (cells: CalendarHeatmapCell[], todayKey: TodayKey) => {
  const cellRefs = React.useRef(new Map<number, HTMLButtonElement | null>());
  const [focusedIndex, setFocusedIndex] = React.useState<number | null>(null);

  const todayIndex = cells.findIndex((cell) => cell.inRange && dayKey(cell.date) === todayKey);
  const defaultTabbableIndex = todayIndex === -1 ? cells.findLastIndex((cell) => cell.inRange) : todayIndex;
  const tabbableIndex = focusedIndex !== null && cells[focusedIndex]?.inRange ? focusedIndex : defaultTabbableIndex;

  const registerCell = (index: number, element: HTMLButtonElement | null) => {
    cellRefs.current.set(index, element);
  };

  const handleCellKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const isRtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const target = nextCellIndex(event.key, index, cells, isRtl);
    if (target === null) return;

    event.preventDefault();
    if (target < 0 || target >= cells.length || !cells[target].inRange) return;
    setFocusedIndex(target);
    cellRefs.current.get(target)?.focus();
  };

  return { tabbableIndex, setFocusedIndex, registerCell, handleCellKeyDown };
};

interface HeatmapMonthLabelsProps {
  labels: MonthLabel[];
  weekCount: number;
  size: number;
  gap: number;
  /** Leaves room for the weekday column, so the months line up with their weeks. */
  hasWeekdayGutter: boolean;
}

const HeatmapMonthLabels = ({ labels, weekCount, size, gap, hasWeekdayGutter }: HeatmapMonthLabelsProps) => {
  return (
    <div className="flex" style={{ gap }}>
      {hasWeekdayGutter && <div aria-hidden className="w-8 shrink-0" />}
      <div
        data-slot="calendar-heatmap-months"
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${weekCount}, ${size}px)`,
          columnGap: gap,
        }}
      >
        {labels.map((month) => (
          <span
            key={month.weekIndex}
            data-slot="calendar-heatmap-month-label"
            className="text-xs whitespace-nowrap text-muted-foreground uppercase"
            style={{ gridColumnStart: month.weekIndex + 1, gridRow: 1 }}
          >
            {month.label}
          </span>
        ))}
      </div>
    </div>
  );
};

interface HeatmapWeekdayLabelsProps {
  labels: WeekdayLabel[];
  size: number;
  gap: number;
}

const HeatmapWeekdayLabels = ({ labels, size, gap }: HeatmapWeekdayLabelsProps) => {
  return (
    <div
      data-slot="calendar-heatmap-weekdays"
      className="grid w-8 shrink-0"
      style={{
        gridTemplateRows: `repeat(7, ${size}px)`,
        rowGap: gap,
      }}
    >
      {labels.map((weekday, row) => (
        <span
          key={row}
          data-slot="calendar-heatmap-weekday-label"
          className={cn(
            'flex items-center text-[10px] leading-none text-muted-foreground',
            !weekday.isVisible && 'invisible',
          )}
        >
          {weekday.label}
        </span>
      ))}
    </div>
  );
};

interface HeatmapCellProps {
  cell: CalendarHeatmapCell;
  index: number;
  isTabbable: boolean;
  formatLabel: (date: Date, value: number) => string;
  resolveLevelClass: (level: number) => string;
  onSelectDay: CalendarHeatmapProps['onSelectDay'];
  onFocusDay: (index: number) => void;
  onBlurDay: () => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => void;
  onRegister: (index: number, element: HTMLButtonElement | null) => void;
}

const HeatmapCell = ({
  cell,
  index,
  isTabbable,
  formatLabel,
  resolveLevelClass,
  onSelectDay,
  onFocusDay,
  onBlurDay,
  onKeyDown,
  onRegister,
}: HeatmapCellProps) => {
  if (!cell.inRange) return <div data-slot="calendar-heatmap-cell" aria-hidden className="invisible" />;

  const label = formatLabel(cell.date, cell.value);
  const cellClassName = cn(
    'rounded-[2px]',
    resolveLevelClass(cell.level),
    onSelectDay &&
      'cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background',
  );
  if (!onSelectDay) {
    return (
      <div
        role="img"
        data-slot="calendar-heatmap-cell"
        data-level={cell.level}
        data-index={index}
        aria-label={label}
        className={cellClassName}
      />
    );
  }

  return (
    <button
      type="button"
      ref={(element) => onRegister(index, element)}
      data-slot="calendar-heatmap-cell"
      data-level={cell.level}
      data-index={index}
      aria-label={label}
      tabIndex={isTabbable ? 0 : -1}
      className={cellClassName}
      onFocus={() => onFocusDay(index)}
      onBlur={onBlurDay}
      onKeyDown={(event) => onKeyDown(event, index)}
      onClick={() => onSelectDay(cell.date, cell.value)}
    />
  );
};

interface HeatmapTooltipProps {
  isOpen: boolean;
  activeIndex: number | null;
  size: number;
  gap: number;
  onClose: () => void;
  children: React.ReactNode;
}

const HeatmapTooltip = ({ isOpen, activeIndex, size, gap, onClose, children }: HeatmapTooltipProps) => {
  return (
    <Tooltip open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <TooltipTrigger asChild>
        <span
          aria-hidden
          data-slot="calendar-heatmap-tooltip-anchor"
          className="pointer-events-none absolute"
          style={tooltipAnchorStyle(activeIndex, size, gap)}
        />
      </TooltipTrigger>
      <TooltipContent className="pointer-events-none">{children}</TooltipContent>
    </Tooltip>
  );
};

interface HeatmapGridProps extends Pick<CalendarHeatmapProps, 'tooltipFormatter' | 'onSelectDay'> {
  cells: CalendarHeatmapCell[];
  weekCount: number;
  size: number;
  gap: number;
  todayKey: TodayKey;
  locale: string;
  resolveLevelClass: (level: number) => string;
}

const HeatmapGrid = ({
  cells,
  weekCount,
  size,
  gap,
  todayKey,
  locale,
  resolveLevelClass,
  tooltipFormatter,
  onSelectDay,
}: HeatmapGridProps) => {
  const { formatLabel, formatTooltip } = useDayText(locale, tooltipFormatter);
  const tooltip = useDayTooltip(cells);
  const roving = useRovingDay(cells, todayKey);

  const handleFocusDay = (index: number) => {
    roving.setFocusedIndex(index);
    tooltip.showDay(index);
  };

  return (
    <div className="relative" onPointerOver={tooltip.handleGridPointerOver} onPointerLeave={tooltip.hide}>
      <div
        data-slot="calendar-heatmap-grid"
        className="grid grid-flow-col"
        style={{
          gridTemplateRows: `repeat(7, ${size}px)`,
          gridTemplateColumns: `repeat(${weekCount}, ${size}px)`,
          gap,
        }}
      >
        {cells.map((cell, index) => (
          <HeatmapCell
            key={cell.date.getTime()}
            cell={cell}
            index={index}
            isTabbable={index === roving.tabbableIndex}
            formatLabel={formatLabel}
            resolveLevelClass={resolveLevelClass}
            onSelectDay={onSelectDay}
            onFocusDay={handleFocusDay}
            onBlurDay={tooltip.hide}
            onKeyDown={roving.handleCellKeyDown}
            onRegister={roving.registerCell}
          />
        ))}
      </div>
      <HeatmapTooltip
        isOpen={tooltip.isOpen}
        activeIndex={tooltip.activeIndex}
        size={size}
        gap={gap}
        onClose={tooltip.hide}
      >
        {tooltip.activeCell && formatTooltip(tooltip.activeCell.date, tooltip.activeCell.value)}
      </HeatmapTooltip>
    </div>
  );
};

const CalendarHeatmap = ({
  data,
  endDate,
  startDate,
  months = 12,
  weekStartsOn = 0,
  levels = 5,
  thresholds,
  classForLevel,
  cellSize = 'md',
  gap = 3,
  locale = 'en-US',
  showMonthLabels = true,
  showWeekdayLabels = true,
  tooltipFormatter,
  onSelectDay,
  className,
  ...props
}: CalendarHeatmapProps) => {
  const size = resolveCellSize(cellSize);
  const heatmap = useHeatmap({ data, endDate, startDate, months, weekStartsOn, levels, thresholds, locale });

  return (
    <div data-slot="calendar-heatmap" className={cn('w-fit', className)} {...props}>
      <TooltipProvider delayDuration={0} skipDelayDuration={0} disableHoverableContent>
        <div className="flex flex-col" style={{ gap }}>
          {showMonthLabels && (
            <HeatmapMonthLabels
              labels={heatmap.monthLabels}
              weekCount={heatmap.weekCount}
              size={size}
              gap={gap}
              hasWeekdayGutter={showWeekdayLabels}
            />
          )}
          <div className="flex" style={{ gap }}>
            {showWeekdayLabels && <HeatmapWeekdayLabels labels={heatmap.weekdayLabels} size={size} gap={gap} />}
            <HeatmapGrid
              cells={heatmap.cells}
              weekCount={heatmap.weekCount}
              size={size}
              gap={gap}
              todayKey={heatmap.todayKey}
              locale={locale}
              resolveLevelClass={classForLevel ?? ((level: number) => defaultClassForLevel(level, levels))}
              tooltipFormatter={tooltipFormatter}
              onSelectDay={onSelectDay}
            />
          </div>
        </div>
      </TooltipProvider>
    </div>
  );
};

interface CalendarHeatmapLegendProps extends React.ComponentProps<'div'> {
  levels?: number;
  classForLevel?: (level: number) => string;
  cellSize?: CalendarHeatmapCellSize;
  gap?: number;
  lessLabel?: React.ReactNode;
  moreLabel?: React.ReactNode;
}

const CalendarHeatmapLegend = ({
  levels = 5,
  classForLevel,
  cellSize = 'md',
  gap = 3,
  lessLabel = 'Less',
  moreLabel = 'More',
  className,
  ...props
}: CalendarHeatmapLegendProps) => {
  const size = resolveCellSize(cellSize);
  const resolveLevelClass = classForLevel ?? ((level: number) => defaultClassForLevel(level, levels));

  return (
    <div
      data-slot="calendar-heatmap-legend"
      className={cn('flex w-fit items-center gap-1.5 text-[10px] text-muted-foreground', className)}
      {...props}
    >
      <span data-slot="calendar-heatmap-legend-label">{lessLabel}</span>
      <div className="flex" style={{ gap }}>
        {Array.from({ length: levels }, (_, level) => (
          <span
            key={level}
            data-slot="calendar-heatmap-legend-swatch"
            data-level={level}
            className={cn('rounded-[2px]', resolveLevelClass(level))}
            style={{ width: size, height: size }}
          />
        ))}
      </div>
      <span data-slot="calendar-heatmap-legend-label">{moreLabel}</span>
    </div>
  );
};

export { CalendarHeatmap, CalendarHeatmapLegend };
export type { CalendarHeatmapDatum };
