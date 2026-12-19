'use client';

import * as React from 'react';

import {
  EventCalendar,
  EventCalendarGrid,
  EventCalendarHeader,
  EventCalendarNav,
  EventCalendarTitle,
  EventCalendarViewToggle,
  type CalendarEvent,
} from '@/registry/hirael/bases/radix/components/event-calendar';

import { MEETINGS, SCHEDULE_START } from './data';

const when = new Intl.DateTimeFormat('en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit' });

const formatMore = (count: number) => `${count} more`;

export const Schedule = () => {
  const [events, setEvents] = React.useState<CalendarEvent[]>(() => MEETINGS.map((meeting) => ({ ...meeting })));
  const [picked, setPicked] = React.useState<CalendarEvent | null>(null);

  return (
    <div className="flex flex-col gap-3">
      <EventCalendar
        events={events}
        onEventsChange={setEvents}
        defaultDate={SCHEDULE_START}
        defaultView="week"
        startHour={8}
        endHour={18}
        onEventClick={setPicked}
      >
        <EventCalendarHeader>
          <EventCalendarTitle />
          <EventCalendarNav />
          <EventCalendarViewToggle />
        </EventCalendarHeader>
        <EventCalendarGrid moreLabel={formatMore} />
      </EventCalendar>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {picked
          ? `${picked.title}, ${when.format(picked.start)}`
          : 'Drag a meeting to move it. Click one to see when it is.'}
      </p>
    </div>
  );
};
