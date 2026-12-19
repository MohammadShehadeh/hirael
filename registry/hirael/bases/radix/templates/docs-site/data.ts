export type CalloutTone = 'info' | 'warning' | 'success';

export interface DocCallout {
  variant: CalloutTone;
  title: string;
  body: string;
}

export interface PropRow {
  name: string;
  type: string;
  defaultValue?: string;
  description: string;
}

/** Live examples a component page can show above its text. */
export type PreviewName = 'data-grid' | 'event-calendar' | 'rating';

export interface Release {
  version: string;
  date: string;
  title: string;
  items: string[];
}

export interface DocPage {
  slug: string;
  title: string;
  description: string;
  group: string;
  updated: string;
  body: string;
  isNew?: boolean;
  callout?: DocCallout;
  /** Registry item name; shows install commands for each package manager. */
  install?: string;
  preview?: PreviewName;
  props?: PropRow[];
  releases?: Release[];
}

export const DOC_PAGES: readonly DocPage[] = [
  {
    slug: 'introduction',
    updated: 'Jan 12, 2027',
    title: 'Introduction',
    group: 'Getting started',
    description: 'What Hirael is and how it fits next to shadcn/ui.',
    body: `Hirael is a registry of components, blocks and templates that shadcn/ui doesn't ship. You install them with the shadcn CLI and own the code, the same way you own your \`ui/\` folder.

## How it works

Each item is a JSON file the CLI reads. It lists the source files, the shadcn primitives it builds on, and any npm packages it needs.

\`\`\`bash
npx shadcn add https://hirael.com/r/data-grid.json
\`\`\`

The CLI copies the files into your project and installs what's missing. Nothing is hidden in a package.

## What you get

- **Components** for things like data grids, event calendars and voice recorders.
- **Blocks** for whole sections: pricing, inboxes, invoices.
- **Templates** for full pages and small apps.

## Your theme, not ours

Every item uses your shadcn tokens: \`primary\`, \`muted\`, \`border\` and the rest. Change your theme and every item follows.`,
  },
  {
    slug: 'installation',
    updated: 'Jan 12, 2027',
    callout: {
      variant: 'info',
      title: 'Before you start',
      body: 'Run npx shadcn init first. Hirael items expect a components.json file and the shadcn theme variables.',
    },
    title: 'Installation',
    group: 'Getting started',
    description: 'Add your first item in under a minute.',
    body: `You need a project with shadcn/ui set up. If you don't have one yet, start there.

## Add an item

Run the CLI with the item's URL:

\`\`\`bash
npx shadcn add https://hirael.com/r/event-calendar.json
\`\`\`

## Pick a base

Items come in two versions. The default is built on Radix. For Base UI, add \`/base\` to the path:

\`\`\`bash
npx shadcn add https://hirael.com/r/base/event-calendar.json
\`\`\`

## Check it worked

Import the component and render it. If the styles look off, make sure your \`globals.css\` has the shadcn tokens.

| Problem | Fix |
| --- | --- |
| No colours | Add the shadcn theme variables |
| Wrong font | Set \`--font-sans\` in your theme |
| Flipped icons in Arabic | Set \`dir="rtl"\` on \`<html>\` |`,
  },
  {
    slug: 'theming',
    updated: 'Jan 8, 2027',
    title: 'Theming',
    group: 'Guides',
    description: 'How items pick up your colours, radius and fonts.',
    body: `Items only use shadcn's tokens, plus three status colours: \`success\`, \`warning\` and \`info\`.

## Status colours

If your theme doesn't define them yet, the CLI adds them for you:

\`\`\`css
:root {
  --success: oklch(0.6 0.15 150);
  --warning: oklch(0.75 0.15 75);
  --info: oklch(0.6 0.15 250);
}
\`\`\`

## Dark mode

Dark mode works the same way as shadcn: put the \`dark\` class on \`<html>\` and the \`.dark\` values apply.

## Radius

Corners follow \`--radius\`. Set it once and buttons, cards and inputs all match.`,
  },
  {
    slug: 'rtl',
    updated: 'Jan 8, 2027',
    callout: {
      variant: 'success',
      title: 'No config needed',
      body: 'Every item ships with logical properties, so setting the page direction is all it takes.',
    },
    title: 'Right-to-left',
    group: 'Guides',
    description: 'Arabic, Hebrew and Persian layouts without extra setup.',
    body: `Every item uses logical properties, so layouts flip when the page direction is right-to-left.

## Turn it on

Set the direction on the root element:

\`\`\`html
<html dir="rtl" lang="ar">
\`\`\`

## What flips

- Padding and margins, through \`ps-*\`, \`pe-*\`, \`ms-*\` and \`me-*\`.
- Arrow keys in grids and menus.
- Directional icons like chevrons and arrows.

## What doesn't

Things tied to the screen stay put. A sheet that slides in from the right still slides in from the right.`,
  },
  {
    slug: 'data-grid',
    updated: 'Jan 14, 2027',
    isNew: true,
    install: 'data-grid',
    preview: 'data-grid',
    props: [
      { name: 'columns', type: 'DataGridColumn[]', description: 'Key, header, type and width of each column.' },
      { name: 'rows', type: 'DataGridRow[]', description: 'Controlled rows. Pair with onRowsChange.' },
      {
        name: 'defaultRows',
        type: 'DataGridRow[]',
        defaultValue: '[]',
        description: 'Starting rows when uncontrolled.',
      },
      { name: 'onRowsChange', type: '(rows) => void', description: 'Fires after an edit, paste, clear or added row.' },
      { name: 'createRow', type: '() => DataGridRow', description: 'Builds the row that Add row appends.' },
    ],
    title: 'Data Grid',
    group: 'Components',
    description: 'A spreadsheet-style table you edit in place.',
    body: `The data grid edits records where they sit. It supports text, number, select and checkbox columns.

## Keyboard

| Key | Action |
| --- | --- |
| Arrow keys | Move between cells |
| Enter or F2 | Start editing |
| Escape | Cancel the edit |
| Shift and arrows | Select a range |
| Delete | Clear the selection |

## Copy and paste

Select a range and copy it. It pastes into Excel or Google Sheets as rows and columns, and pastes back the same way.`,
  },
  {
    slug: 'event-calendar',
    updated: 'Jan 14, 2027',
    isNew: true,
    install: 'event-calendar',
    preview: 'event-calendar',
    props: [
      { name: 'events', type: 'CalendarEvent[]', description: 'Controlled events. Pair with onEventsChange.' },
      { name: 'defaultView', type: "'month' | 'week'", defaultValue: "'month'", description: 'View shown first.' },
      { name: 'weekStartsOn', type: '0 to 6', defaultValue: '0', description: 'First day of the week, 0 is Sunday.' },
      { name: 'startHour', type: 'number', defaultValue: '0', description: 'First hour the week view shows.' },
      { name: 'onEventClick', type: '(event) => void', description: 'An event was clicked.' },
    ],
    title: 'Event Calendar',
    group: 'Components',
    description: 'Month and week views with events you can drag.',
    body: `Show events by month or by week, and move them by dragging.

## Views

- **Month** shows every day with up to three events, then a "more" link.
- **Week** shows hours, so an event's height matches its length.

## Dragging

Dragging keeps an event's length. In week view it snaps to 15 minutes.

\`\`\`tsx
<EventCalendar events={events} onEventsChange={setEvents}>
  <EventCalendarHeader />
  <EventCalendarGrid />
</EventCalendar>
\`\`\``,
  },
  {
    slug: 'rating',
    title: 'Rating',
    group: 'Components',
    updated: 'Dec 2, 2026',
    install: 'rating',
    preview: 'rating',
    description: 'Stars for giving or showing a score, in halves if you like.',
    props: [
      { name: 'value', type: 'number', description: 'Controlled score. Pair with onValueChange.' },
      { name: 'max', type: 'number', defaultValue: '5', description: 'How many stars to draw.' },
      { name: 'step', type: '1 | 0.5', defaultValue: '1', description: 'Allow half stars.' },
      {
        name: 'readOnly',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Show a score without letting people change it.',
      },
    ],
    body: `Use it to collect a score in a form, or to show an average next to a product.

## Keyboard

Arrow keys change the score by one step, Home and End jump to the ends. In right-to-left pages the arrows flip.

## Read-only

Pass \`readOnly\` to show an average. Half steps let 4.5 look like four and a half stars.`,
  },
  {
    slug: 'changelog',
    title: 'Changelog',
    group: 'Resources',
    updated: 'Jan 14, 2027',
    description: 'What changed, newest first.',
    body: 'Every release is listed here with the items it added or changed.',
    releases: [
      {
        version: '8.11',
        date: 'Jan 14, 2027',
        title: 'App templates and new components',
        items: ['Data grid, event calendar and flow canvas', 'SaaS, storefront, chat and docs templates'],
      },
      {
        version: '8.10',
        date: 'Dec 10, 2026',
        title: 'Black and white',
        items: ['The site theme follows shadcn neutral', 'Previews in light and dark'],
      },
      {
        version: '8.9',
        date: 'Nov 20, 2026',
        title: 'Booking and profile blocks',
        items: ['Booking, profile and benchmark blocks', 'Product photos without logos'],
      },
    ],
  },
];

export const GROUPS = [...new Set(DOC_PAGES.map((page) => page.group))];

export const INSTALLERS = ['pnpm dlx', 'npx', 'yarn dlx', 'bunx --bun'] as const;
export type Installer = (typeof INSTALLERS)[number];

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

export const headingsOf = (body: string) =>
  body
    .split('\n')
    .filter((line) => line.startsWith('## '))
    .map((line) => {
      const text = line.slice(3).trim();

      return { id: slugify(text), text };
    });
