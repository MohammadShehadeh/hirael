'use client';

import * as React from 'react';
import { format } from 'date-fns';

import { useT } from '@/lib/demo-locale';
import {
  EventCalendar,
  EventCalendarGrid,
  EventCalendarHeader,
  EventCalendarNav,
  EventCalendarTitle,
  EventCalendarViewToggle,
  type CalendarEvent,
} from '@/registry/hirael/bases/radix/components/event-calendar';

const at = (day: number, hour: number, minute = 0) => new Date(2027, 0, day, hour, minute);

type Translate = ReturnType<typeof useT>;

interface EventSpec extends Omit<CalendarEvent, 'title'> {
  en: string;
  ar: string;
}

const EVENT_SPECS: EventSpec[] = [
  { id: 'standup-11', en: 'Standup', ar: 'اجتماع يومي', start: at(11, 9), end: at(11, 9, 15), color: 'chart-2' },
  { id: 'standup-12', en: 'Standup', ar: 'اجتماع يومي', start: at(12, 9), end: at(12, 9, 15), color: 'chart-2' },
  { id: 'standup-13', en: 'Standup', ar: 'اجتماع يومي', start: at(13, 9), end: at(13, 9, 15), color: 'chart-2' },
  { id: 'review', en: 'Design review', ar: 'مراجعة التصميم', start: at(12, 11), end: at(12, 12), color: 'chart-1' },
  {
    id: 'one-on-one',
    en: '1:1 with Jane Doe',
    ar: 'لقاء فردي مع جين دو',
    start: at(13, 14),
    end: at(13, 14, 30),
    color: 'chart-3',
  },
  { id: 'launch', en: 'Launch prep', ar: 'التحضير للإطلاق', start: at(14, 10), end: at(14, 12, 30), color: 'chart-4' },
  { id: 'retro', en: 'Sprint retro', ar: 'مراجعة السبرنت', start: at(15, 15), end: at(15, 16), color: 'chart-5' },
  { id: 'planning', en: 'Quarter planning', ar: 'تخطيط الربع', start: at(20, 10), end: at(20, 12), color: 'chart-1' },
  {
    id: 'offsite',
    en: 'Team offsite',
    ar: 'لقاء الفريق خارج المكتب',
    start: at(27, 9),
    end: at(27, 17),
    color: 'chart-3',
  },
];

const startingEvents = (t: Translate): CalendarEvent[] =>
  EVENT_SPECS.map(({ en, ar, ...event }) => ({ ...event, title: t({ en, ar }) }));

const EventCalendarDemo = () => {
  const t = useT();
  const [events, setEvents] = React.useState<CalendarEvent[]>(() => startingEvents(t));
  const [last, setLast] = React.useState<string | null>(null);

  return (
    <div className="flex w-full max-w-4xl flex-col gap-3">
      <EventCalendar
        events={events}
        onEventsChange={setEvents}
        defaultDate={new Date(2027, 0, 12)}
        onEventClick={(event) => setLast(`${event.title}, ${format(event.start, 'EEE d MMM, h:mm a')}`)}
      >
        <EventCalendarHeader>
          <EventCalendarTitle />
          <EventCalendarNav
            todayLabel={t({ en: 'Today', ar: 'اليوم' })}
            previousLabel={t({ en: 'Previous', ar: 'السابق' })}
            nextLabel={t({ en: 'Next', ar: 'التالي' })}
          />
          <EventCalendarViewToggle
            monthLabel={t({ en: 'Month', ar: 'شهر' })}
            weekLabel={t({ en: 'Week', ar: 'أسبوع' })}
          />
        </EventCalendarHeader>
        <EventCalendarGrid moreLabel={(count) => t({ en: `${count} more`, ar: `${count} أخرى` })} />
      </EventCalendar>
      <p className="text-xs text-muted-foreground">
        {last ?? t({ en: 'Drag an event to move it. Click one to open it.', ar: 'اسحب حدثًا لنقله، وانقر عليه لفتحه.' })}
      </p>
    </div>
  );
};

export default EventCalendarDemo;
