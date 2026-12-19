import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/event-calendar';
import * as radix from '@/registry/hirael/bases/radix/components/event-calendar';

const registry = { radix, base };

const EVENTS = [
  { id: 'a', title: 'Design review', start: new Date(2027, 0, 12, 11), end: new Date(2027, 0, 12, 12) },
  { id: 'b', title: 'Standup', start: new Date(2027, 0, 13, 9), end: new Date(2027, 0, 13, 9, 15) },
];

describe.each(Object.entries(registry))(
  'EventCalendar (%s)',
  (
    _,
    {
      EventCalendar,
      EventCalendarGrid,
      EventCalendarHeader,
      EventCalendarNav,
      EventCalendarTitle,
      EventCalendarViewToggle,
      moveEvent,
    },
  ) => {
    const ui = (props: Partial<React.ComponentProps<typeof EventCalendar>> = {}) => (
      <EventCalendar defaultEvents={EVENTS} defaultDate={new Date(2027, 0, 12)} {...props}>
        <EventCalendarHeader>
          <EventCalendarTitle />
          <EventCalendarNav />
          <EventCalendarViewToggle />
        </EventCalendarHeader>
        <EventCalendarGrid />
      </EventCalendar>
    );

    it('should keep the time of day and length when moving an event to another day', () => {
      const moved = moveEvent(EVENTS[0], new Date(2027, 0, 20), 30);
      expect(moved.start).toEqual(new Date(2027, 0, 20, 11, 30));
      expect(moved.end).toEqual(new Date(2027, 0, 20, 12, 30));
    });

    it('should show the month and its events', () => {
      render(ui());
      expect(screen.getByRole('heading', { name: 'January 2027' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Design review/ })).toBeInTheDocument();
    });

    it('should step to the next month', async () => {
      const user = userEvent.setup();
      render(ui());
      await user.click(screen.getByRole('button', { name: 'Next' }));
      expect(screen.getByRole('heading', { name: 'February 2027' })).toBeInTheDocument();
    });

    it('should switch to the week view with hours', async () => {
      const user = userEvent.setup();
      const { container } = render(ui());
      await user.click(screen.getByRole('radio', { name: 'Week' }));
      expect(container.querySelector('[data-slot="event-calendar-week"]')).toBeInTheDocument();
      expect(screen.getByText('9 AM')).toBeInTheDocument();
    });

    it('should report the clicked event', async () => {
      const user = userEvent.setup();
      const onEventClick = vi.fn();
      render(ui({ onEventClick }));
      await user.click(screen.getByRole('button', { name: /Standup/ }));
      expect(onEventClick).toHaveBeenCalledWith(expect.objectContaining({ id: 'b' }));
    });
  },
);
