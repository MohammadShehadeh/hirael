'use client';

import * as React from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  addDays,
  addMinutes,
  addMonths,
  addWeeks,
  differenceInMinutes,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { cn } from '@/lib/utils';
import { SegmentedControl, SegmentedControlItem } from '@/registry/hirael/bases/radix/components/segmented-control';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

export type EventCalendarView = 'month' | 'week';

export type EventCalendarColor = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5';

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  color?: EventCalendarColor;
}

type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const SNAP_MINUTES = 15;
const HOUR_HEIGHT = 48;
const MONTH_VISIBLE_EVENTS = 3;

const COLOR_CLASS: Record<EventCalendarColor, string> = {
  'chart-1': 'border-chart-1 bg-chart-1/15',
  'chart-2': 'border-chart-2 bg-chart-2/15',
  'chart-3': 'border-chart-3 bg-chart-3/15',
  'chart-4': 'border-chart-4 bg-chart-4/15',
  'chart-5': 'border-chart-5 bg-chart-5/15',
};

const dayKey = (date: Date) => format(date, 'yyyy-MM-dd');

const parseDayKey = (key: string) => {
  const [year, month, day] = key.split('-').map(Number);

  return new Date(year, month - 1, day);
};

/** Moves an event to another day, keeping its time of day and length, then shifts it by `minutes`. */
export const moveEvent = (event: CalendarEvent, day: Date, minutes = 0): CalendarEvent => {
  const offset = differenceInMinutes(event.start, startOfDay(event.start));
  const start = addMinutes(startOfDay(day), offset + minutes);

  return { ...event, start, end: addMinutes(start, differenceInMinutes(event.end, event.start)) };
};

const snap = (minutes: number) => Math.round(minutes / SNAP_MINUTES) * SNAP_MINUTES;

const sortByStart = (events: CalendarEvent[]) => events.toSorted((a, b) => a.start.getTime() - b.start.getTime());

interface EventCalendarContextValue {
  events: CalendarEvent[];
  view: EventCalendarView;
  setView: (view: EventCalendarView) => void;
  date: Date;
  setDate: (date: Date) => void;
  weekStartsOn: WeekStart;
  startHour: number;
  endHour: number;
  onEventClick?: (event: CalendarEvent) => void;
  onSlotClick?: (start: Date) => void;
}

const EventCalendarContext = React.createContext<EventCalendarContextValue | null>(null);

const useEventCalendar = () => {
  const ctx = React.useContext(EventCalendarContext);
  if (!ctx) throw new Error('EventCalendar parts must be used inside <EventCalendar>');

  return ctx;
};

export interface EventCalendarProps extends React.ComponentProps<'div'> {
  events?: CalendarEvent[];
  defaultEvents?: CalendarEvent[];
  /** Fires with the whole list after an event is dragged to a new day or time. */
  onEventsChange?: (events: CalendarEvent[]) => void;
  view?: EventCalendarView;
  defaultView?: EventCalendarView;
  onViewChange?: (view: EventCalendarView) => void;
  /** Any day inside the month or week on screen. */
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  /** 0 is Sunday. */
  weekStartsOn?: WeekStart;
  /** First and last hour the week view shows. */
  startHour?: number;
  endHour?: number;
  onEventClick?: (event: CalendarEvent) => void;
  /** An empty day in month view, or an empty half hour in week view, was clicked. */
  onSlotClick?: (start: Date) => void;
}

const EventCalendar = ({
  events: eventsProp,
  defaultEvents = [],
  onEventsChange,
  view: viewProp,
  defaultView = 'month',
  onViewChange,
  date: dateProp,
  defaultDate,
  onDateChange,
  weekStartsOn = 0,
  startHour = 7,
  endHour = 20,
  onEventClick,
  onSlotClick,
  className,
  children,
  ...props
}: EventCalendarProps) => {
  const [events, setEvents] = useControllableState({
    prop: eventsProp,
    defaultProp: defaultEvents,
    onChange: onEventsChange,
  });
  const [view, setView] = useControllableState({ prop: viewProp, defaultProp: defaultView, onChange: onViewChange });
  const [initialDate] = React.useState(() => defaultDate ?? new Date());
  const [date, setDate] = useControllableState({ prop: dateProp, defaultProp: initialDate, onChange: onDateChange });
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor),
  );

  const handleDragEnd = ({ active, over, delta }: DragEndEvent) => {
    if (!over) return;
    const event = events.find((item) => item.id === active.id);
    if (!event) return;
    const day = parseDayKey(String(over.id));
    const minutes = view === 'week' ? snap((delta.y / HOUR_HEIGHT) * 60) : 0;
    const moved = moveEvent(event, day, minutes);
    if (moved.start.getTime() === event.start.getTime()) return;
    setEvents(events.map((item) => (item.id === event.id ? moved : item)));
  };

  return (
    <EventCalendarContext.Provider
      value={{ events, view, setView, date, setDate, weekStartsOn, startHour, endHour, onEventClick, onSlotClick }}
    >
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div
          data-slot="event-calendar"
          data-view={view}
          className={cn('flex flex-col overflow-hidden rounded-lg border border-border bg-card text-sm', className)}
          {...props}
        >
          {children}
        </div>
      </DndContext>
    </EventCalendarContext.Provider>
  );
};

const EventCalendarHeader = ({ className, ...props }: React.ComponentProps<'div'>) => {
  return (
    <div
      data-slot="event-calendar-header"
      className={cn('flex flex-wrap items-center gap-2 border-b border-border px-3 py-2.5', className)}
      {...props}
    />
  );
};

export interface EventCalendarTitleProps extends React.ComponentProps<'h2'> {
  /** date-fns pattern; defaults to the month and year. */
  pattern?: string;
}

const EventCalendarTitle = ({ pattern = 'MMMM yyyy', className, ...props }: EventCalendarTitleProps) => {
  const { date } = useEventCalendar();

  return (
    <h2
      data-slot="event-calendar-title"
      aria-live="polite"
      className={cn('text-base font-semibold tracking-tight', className)}
      {...props}
    >
      {format(date, pattern)}
    </h2>
  );
};

export interface EventCalendarNavProps extends React.ComponentProps<'div'> {
  todayLabel?: string;
  previousLabel?: string;
  nextLabel?: string;
}

const EventCalendarNav = ({
  todayLabel = 'Today',
  previousLabel = 'Previous',
  nextLabel = 'Next',
  className,
  ...props
}: EventCalendarNavProps) => {
  const { view, date, setDate } = useEventCalendar();
  const handleStep = (amount: number) => setDate(view === 'month' ? addMonths(date, amount) : addWeeks(date, amount));

  return (
    <div data-slot="event-calendar-nav" className={cn('flex items-center gap-1', className)} {...props}>
      <Button type="button" variant="outline" size="sm" onClick={() => setDate(new Date())}>
        {todayLabel}
      </Button>
      <Button type="button" variant="ghost" size="icon-sm" aria-label={previousLabel} onClick={() => handleStep(-1)}>
        <ChevronLeft className="rtl:rotate-180" />
      </Button>
      <Button type="button" variant="ghost" size="icon-sm" aria-label={nextLabel} onClick={() => handleStep(1)}>
        <ChevronRight className="rtl:rotate-180" />
      </Button>
    </div>
  );
};

export interface EventCalendarViewToggleProps extends Omit<
  React.ComponentProps<typeof SegmentedControl>,
  'value' | 'defaultValue' | 'onValueChange'
> {
  monthLabel?: string;
  weekLabel?: string;
}

const EventCalendarViewToggle = ({
  monthLabel = 'Month',
  weekLabel = 'Week',
  className,
  ...props
}: EventCalendarViewToggleProps) => {
  const { view, setView } = useEventCalendar();

  return (
    <SegmentedControl
      data-slot="event-calendar-view-toggle"
      aria-label="Calendar view"
      size="sm"
      value={view}
      onValueChange={(next) => {
        if (next === 'month' || next === 'week') setView(next);
      }}
      className={cn('ms-auto', className)}
      {...props}
    >
      <SegmentedControlItem value="month">{monthLabel}</SegmentedControlItem>
      <SegmentedControlItem value="week">{weekLabel}</SegmentedControlItem>
    </SegmentedControl>
  );
};

interface EventChipProps {
  event: CalendarEvent;
  className?: string;
  style?: React.CSSProperties;
  showTime?: boolean;
}

const EventChip = ({ event, className, style, showTime = true }: EventChipProps) => {
  const { onEventClick } = useEventCalendar();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: event.id });

  return (
    <button
      ref={setNodeRef}
      type="button"
      data-slot="event-calendar-event"
      data-dragging={isDragging || undefined}
      onClick={(clickEvent) => {
        clickEvent.stopPropagation();
        onEventClick?.(event);
      }}
      style={{
        ...style,
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
      }}
      className={cn(
        'flex w-full min-w-0 cursor-grab flex-col items-start overflow-hidden rounded-sm border-s-2 px-1.5 py-0.5 text-start text-xs text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
        COLOR_CLASS[event.color ?? 'chart-1'],
        isDragging && 'z-20 cursor-grabbing shadow-md',
        className,
      )}
      {...listeners}
      {...attributes}
    >
      <span className="w-full truncate font-medium">{event.title}</span>
      {showTime && (
        <span className="w-full truncate text-muted-foreground tabular-nums">{format(event.start, 'h:mm a')}</span>
      )}
    </button>
  );
};

interface MonthDayProps {
  day: Date;
  events: CalendarEvent[];
  outside: boolean;
  moreLabel: (count: number) => string;
}

const MonthDay = ({ day, events, outside, moreLabel }: MonthDayProps) => {
  const { onSlotClick, setDate, setView } = useEventCalendar();
  const { setNodeRef, isOver } = useDroppable({ id: dayKey(day) });
  const hidden = events.length - MONTH_VISIBLE_EVENTS;

  return (
    <div
      ref={setNodeRef}
      data-slot="event-calendar-day"
      data-outside={outside || undefined}
      data-today={isToday(day) || undefined}
      onClick={() => onSlotClick?.(day)}
      className={cn(
        'flex min-h-24 min-w-0 flex-col gap-1 border-e border-b border-border p-1 transition-colors [&:nth-child(7n)]:border-e-0',
        outside && 'bg-muted/30',
        isOver && 'bg-accent',
      )}
    >
      <span
        className={cn(
          'flex size-6 items-center justify-center self-end rounded-full text-xs tabular-nums',
          outside ? 'text-muted-foreground/60' : 'text-muted-foreground',
          isToday(day) && 'bg-primary font-medium text-primary-foreground',
        )}
      >
        {format(day, 'd')}
      </span>
      {events.slice(0, MONTH_VISIBLE_EVENTS).map((event) => (
        <EventChip key={event.id} event={event} showTime={false} />
      ))}
      {hidden > 0 && (
        <button
          type="button"
          onClick={(clickEvent) => {
            clickEvent.stopPropagation();
            setDate(day);
            setView('week');
          }}
          className="self-start rounded-sm px-1.5 text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {moreLabel(hidden)}
        </button>
      )}
    </div>
  );
};

interface MonthViewProps {
  moreLabel: (count: number) => string;
}

const MonthView = ({ moreLabel }: MonthViewProps) => {
  const { date, events, weekStartsOn } = useEventCalendar();
  const first = startOfWeek(startOfMonth(date), { weekStartsOn });
  const last = endOfWeek(endOfMonth(date), { weekStartsOn });
  const days: Date[] = [];
  for (let day = first; day <= last; day = addDays(day, 1)) days.push(day);
  const sorted = sortByStart(events);

  return (
    <div data-slot="event-calendar-month" className="flex flex-col">
      <div className="grid grid-cols-7 border-b border-border">
        {days.slice(0, 7).map((day) => (
          <span key={day.getDay()} className="px-2 py-1.5 text-end text-xs text-muted-foreground uppercase">
            {format(day, 'EEE')}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day) => (
          <MonthDay
            key={dayKey(day)}
            day={day}
            outside={!isSameMonth(day, date)}
            events={sorted.filter((event) => isSameDay(event.start, day))}
            moreLabel={moreLabel}
          />
        ))}
      </div>
    </div>
  );
};

interface WeekColumnProps {
  day: Date;
  events: CalendarEvent[];
}

const WeekColumn = ({ day, events }: WeekColumnProps) => {
  const { startHour, endHour, onSlotClick } = useEventCalendar();
  const { setNodeRef, isOver } = useDroppable({ id: dayKey(day) });
  const halfHours = (endHour - startHour) * 2;

  return (
    <div
      ref={setNodeRef}
      data-slot="event-calendar-column"
      className={cn('relative border-e border-border last:border-e-0', isOver && 'bg-accent/50')}
    >
      {Array.from({ length: halfHours }, (_, index) => (
        <button
          key={index}
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={() => onSlotClick?.(addMinutes(startOfDay(day), startHour * 60 + index * 30))}
          className={cn('block w-full hover:bg-accent/60', index % 2 === 1 && 'border-b border-border/60')}
          style={{ height: HOUR_HEIGHT / 2 }}
        />
      ))}
      {events.map((event) => {
        const top = ((differenceInMinutes(event.start, startOfDay(day)) - startHour * 60) / 60) * HOUR_HEIGHT;
        const height = Math.max((differenceInMinutes(event.end, event.start) / 60) * HOUR_HEIGHT, 20);

        return (
          <EventChip
            key={event.id}
            event={event}
            showTime={height >= 36}
            className="absolute inset-x-0.5 w-auto"
            style={{ top, height }}
          />
        );
      })}
    </div>
  );
};

const WeekView = () => {
  const { date, events, weekStartsOn, startHour, endHour } = useEventCalendar();
  const first = startOfWeek(date, { weekStartsOn });
  const days = Array.from({ length: 7 }, (_, index) => addDays(first, index));
  const sorted = sortByStart(events);

  return (
    <div data-slot="event-calendar-week" className="flex max-h-[32rem] flex-col overflow-auto">
      <div className="sticky top-0 z-10 grid grid-cols-[3.5rem_repeat(7,minmax(5rem,1fr))] border-b border-border bg-card">
        <span />
        {days.map((day) => (
          <span key={dayKey(day)} className="flex flex-col items-center gap-0.5 py-1.5">
            <span className="text-xs text-muted-foreground uppercase">{format(day, 'EEE')}</span>
            <span
              className={cn(
                'flex size-7 items-center justify-center rounded-full text-sm tabular-nums',
                isToday(day) && 'bg-primary font-medium text-primary-foreground',
              )}
            >
              {format(day, 'd')}
            </span>
          </span>
        ))}
      </div>
      <div className="grid grid-cols-[3.5rem_repeat(7,minmax(5rem,1fr))]">
        <div className="border-e border-border">
          {Array.from({ length: endHour - startHour }, (_, index) => (
            <span
              key={index}
              className="block pe-2 text-end text-xs text-muted-foreground tabular-nums"
              style={{ height: HOUR_HEIGHT }}
            >
              {format(addMinutes(startOfDay(date), (startHour + index) * 60), 'h a')}
            </span>
          ))}
        </div>
        {days.map((day) => (
          <WeekColumn key={dayKey(day)} day={day} events={sorted.filter((event) => isSameDay(event.start, day))} />
        ))}
      </div>
    </div>
  );
};

export interface EventCalendarGridProps extends React.ComponentProps<'div'> {
  /** Text of the link that opens a day whose events don't all fit in its cell. */
  moreLabel?: (count: number) => string;
}

const defaultMoreLabel = (count: number) => `${count} more`;

const EventCalendarGrid = ({ moreLabel = defaultMoreLabel, className, ...props }: EventCalendarGridProps) => {
  const { view } = useEventCalendar();

  return (
    <div data-slot="event-calendar-grid" className={cn('min-w-0 overflow-x-auto', className)} {...props}>
      {view === 'month' ? <MonthView moreLabel={moreLabel} /> : <WeekView />}
    </div>
  );
};

export {
  EventCalendar,
  EventCalendarGrid,
  EventCalendarHeader,
  EventCalendarNav,
  EventCalendarTitle,
  EventCalendarViewToggle,
};
