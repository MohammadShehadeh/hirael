'use client';

import * as React from 'react';

import {
  DataGrid,
  DataGridAddRow,
  DataGridSelectionSummary,
  DataGridTable,
  DataGridToolbar,
  type DataGridColumn,
  type DataGridRow,
} from '@/registry/hirael/bases/radix/components/data-grid';
import {
  EventCalendar,
  EventCalendarGrid,
  EventCalendarHeader,
  EventCalendarNav,
  EventCalendarTitle,
  EventCalendarViewToggle,
  type CalendarEvent,
} from '@/registry/hirael/bases/radix/components/event-calendar';
import { Rating } from '@/registry/hirael/bases/radix/components/rating';

import type { PreviewName } from './data';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const STAGES = ['Lead', 'Proposal', 'Won'];

const COLUMNS: DataGridColumn[] = [
  { key: 'account', header: 'Account', width: 160 },
  { key: 'stage', header: 'Stage', type: 'select', options: STAGES, width: 120 },
  { key: 'seats', header: 'Seats', type: 'number', width: 90 },
  { key: 'value', header: 'Value', type: 'number', width: 110, format: (value) => money.format(value) },
  { key: 'renewal', header: 'Auto renew', type: 'checkbox', width: 110 },
];

const ROWS: DataGridRow[] = [
  { account: 'Northwind', stage: 'Won', seats: 40, value: 19200, renewal: true },
  { account: 'Acme', stage: 'Proposal', seats: 12, value: 5760, renewal: false },
  { account: 'Fabrikam', stage: 'Lead', seats: 85, value: 40800, renewal: false },
];

const DataGridPreview = () => {
  const [rows, setRows] = React.useState(ROWS);

  return (
    <DataGrid columns={COLUMNS} rows={rows} onRowsChange={setRows}>
      <DataGridTable label="Deals" />
      <DataGridToolbar>
        <DataGridAddRow />
        <DataGridSelectionSummary />
      </DataGridToolbar>
    </DataGrid>
  );
};

const at = (day: number, hour: number, minute = 0) => new Date(2027, 0, day, hour, minute);

const EVENTS: CalendarEvent[] = [
  { id: 'review', title: 'Design review', start: at(12, 11), end: at(12, 12), color: 'chart-1' },
  { id: 'launch', title: 'Launch prep', start: at(14, 10), end: at(14, 12, 30), color: 'chart-4' },
  { id: 'retro', title: 'Sprint retro', start: at(15, 15), end: at(15, 16), color: 'chart-2' },
  { id: 'planning', title: 'Quarter planning', start: at(20, 10), end: at(20, 12), color: 'chart-3' },
];

const formatMore = (count: number) => `${count} more`;

const EventCalendarPreview = () => {
  const [events, setEvents] = React.useState(EVENTS);

  return (
    <EventCalendar events={events} onEventsChange={setEvents} defaultDate={at(12, 9)}>
      <EventCalendarHeader>
        <EventCalendarTitle />
        <EventCalendarNav />
        <EventCalendarViewToggle />
      </EventCalendarHeader>
      <EventCalendarGrid moreLabel={formatMore} />
    </EventCalendar>
  );
};

const RatingPreview = () => {
  const [score, setScore] = React.useState(3.5);

  return (
    <div className="flex flex-col items-center gap-2">
      <Rating value={score} onValueChange={setScore} step={0.5} size="lg" aria-label="Your rating" />
      <p className="text-sm text-muted-foreground tabular-nums">{score} of 5</p>
    </div>
  );
};

const PREVIEWS: Record<PreviewName, React.ComponentType> = {
  'data-grid': DataGridPreview,
  'event-calendar': EventCalendarPreview,
  rating: RatingPreview,
};

interface DocPreviewProps {
  name: PreviewName;
}

export const DocPreview = ({ name }: DocPreviewProps) => {
  const Preview = PREVIEWS[name];

  return (
    <div className="flex min-h-48 items-center-safe justify-center-safe overflow-x-auto rounded-xl border border-border bg-background p-6">
      <div className="w-full">
        <Preview />
      </div>
    </div>
  );
};
