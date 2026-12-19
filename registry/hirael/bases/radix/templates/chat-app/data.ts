import type { ModelOption } from '@/registry/hirael/bases/radix/components/model-selector';

export interface ChatSource {
  url: string;
  title: string;
  snippet?: string;
}

export interface ChatAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
}

export interface ChatToolCall {
  name: string;
  input: unknown;
  output: unknown;
  durationMs: number;
}

/** `thinking` before the first word arrives, `streaming` while words arrive, `done` after. */
export type MessageStatus = 'thinking' | 'streaming' | 'done';
export type Feedback = 'up' | 'down';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  status: MessageStatus;
  attachments?: ChatAttachment[];
  reasoning?: string;
  /** Seconds the model spent thinking. */
  thoughtFor?: number;
  toolCall?: ChatToolCall;
  sources?: ChatSource[];
  feedback?: Feedback;
}

export type ConversationGroup = 'today' | 'week' | 'older';

export interface Conversation {
  id: string;
  title: string;
  group: ConversationGroup;
  isPinned?: boolean;
  messages: ChatMessage[];
}

export const GROUP_LABELS: Record<ConversationGroup, string> = {
  today: 'Today',
  week: 'Previous 7 days',
  older: 'Older',
};

export const GROUP_ORDER: readonly ConversationGroup[] = ['today', 'week', 'older'];

export const MODELS: ModelOption[] = [
  {
    id: 'claude-opus-5-5',
    name: 'Claude Opus 5.5',
    provider: 'Anthropic',
    description: 'Hardest problems and long agent runs',
    capabilities: ['vision', 'tools', 'reasoning', 'files'],
    contextWindow: 1_000_000,
  },
  {
    id: 'claude-sonnet-5-5',
    name: 'Claude Sonnet 5.5',
    provider: 'Anthropic',
    description: 'Fast and capable for most work',
    capabilities: ['vision', 'tools', 'reasoning', 'files'],
    contextWindow: 1_000_000,
  },
  {
    id: 'claude-haiku-5-5',
    name: 'Claude Haiku 5.5',
    provider: 'Anthropic',
    description: 'Quick answers at low cost',
    capabilities: ['vision', 'tools'],
    contextWindow: 200_000,
  },
];

export interface Suggestion {
  title: string;
  prompt: string;
}

export const SUGGESTIONS: readonly Suggestion[] = [
  { title: 'Write release notes', prompt: 'Write a release note for a new data grid component' },
  { title: 'Compare libraries', prompt: 'Compare Radix and Base UI for a design system' },
  { title: 'Explain a concept', prompt: 'Explain CSS logical properties with an example' },
  { title: 'Plan a launch', prompt: 'Plan a one-week launch for a component library' },
];

export interface Reply {
  reasoning: string;
  thoughtFor: number;
  content: string;
  toolCall?: ChatToolCall;
  sources?: ChatSource[];
}

export const REPLIES: readonly Reply[] = [
  {
    reasoning:
      'They want something practical. Lead with the short answer, show a small code sample, then list the cases where it matters most.',
    thoughtFor: 3,
    toolCall: {
      name: 'search_docs',
      input: { query: 'css logical properties', limit: 2 },
      output: [
        { title: 'CSS logical properties and values', source: 'MDN' },
        { title: 'Padding', source: 'Tailwind CSS' },
      ],
      durationMs: 420,
    },
    content: `Logical properties describe layout by **reading direction** instead of physical sides, so one stylesheet works for left-to-right and right-to-left text.

| Physical | Logical |
| --- | --- |
| \`margin-left\` | \`margin-inline-start\` |
| \`padding-right\` | \`padding-inline-end\` |
| \`left\` | \`inset-inline-start\` |

\`\`\`css
.card {
  padding-inline: 1rem;
  border-inline-start: 2px solid var(--primary);
}
\`\`\`

In Tailwind the same idea is \`ps-4\`, \`pe-4\`, \`ms-auto\` and \`border-s\`. Use them for anything that should flip in Arabic or Hebrew, and keep physical sides for things tied to the screen, like a sheet that always slides in from the right.`,
    sources: [
      {
        url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values',
        title: 'CSS logical properties and values',
        snippet: 'Control layout through logical, rather than physical, direction and dimension mappings.',
      },
      {
        url: 'https://tailwindcss.com/docs/padding',
        title: 'Padding, Tailwind CSS',
        snippet: 'Use ps-* and pe-* to set padding-inline-start and padding-inline-end.',
      },
    ],
  },
  {
    reasoning:
      'Keep it short and scannable. Release notes are read by people skimming, so the first line has to say what changed.',
    thoughtFor: 2,
    content: `## Data grid

A spreadsheet-style table for editing records in place.

- **Edit where you look.** Type on any cell to start, Enter to save, Escape to cancel.
- **Copy and paste ranges** to and from Excel or Google Sheets.
- **Keyboard first.** Arrow keys move, Shift selects a range, Delete clears it.

Install it with:

\`\`\`bash
npx shadcn add https://hirael.com/r/data-grid.json
\`\`\`

It uses your theme's tokens, so it matches the rest of your app without changes.`,
  },
  {
    reasoning:
      'A comparison helps most as a table plus a recommendation. Both work with shadcn; the differences are in API shape and animation hooks.',
    thoughtFor: 4,
    toolCall: {
      name: 'fetch_page',
      input: { url: 'https://base-ui.com' },
      output: { title: 'Base UI', status: 200, words: 1840 },
      durationMs: 980,
    },
    content: `Both give you accessible, unstyled primitives. The day-to-day difference is the API.

| | Radix | Base UI |
| --- | --- | --- |
| Composition | \`asChild\` | \`render\` prop |
| State styling | \`data-[state=open]\` | \`data-open\` |
| Positioning | Content | Positioner and Popup |

**Pick Radix** if your team already knows it or you depend on its ecosystem. **Pick Base UI** for new work: it is actively developed by the same people and its render prop composes more predictably.

- [x] Both work with the shadcn CLI
- [x] Both support right-to-left
- [ ] Neither ships styles, which is the point`,
    sources: [
      { url: 'https://www.radix-ui.com/primitives', title: 'Radix Primitives' },
      { url: 'https://base-ui.com', title: 'Base UI' },
    ],
  },
  {
    reasoning:
      'A launch plan is a schedule. Give one line per day with a clear owner-free action, then the one metric to watch.',
    thoughtFor: 3,
    content: `Here is a week that front-loads the work people see first.

1. **Monday:** publish the docs site and the changelog entry.
2. **Tuesday:** post a short demo video of the three best components.
3. **Wednesday:** write a build log about one hard problem you solved.
4. **Thursday:** answer every question from the first three days, in public.
5. **Friday:** ship one fix from the feedback and say who asked for it.

Watch **installs per day**, not page views. A page view is curiosity; an install is someone choosing your code.`,
  },
];

export const CONVERSATIONS: Conversation[] = [
  {
    id: 'c1',
    title: 'CSS logical properties',
    group: 'today',
    isPinned: true,
    messages: [
      {
        id: 'c1-m1',
        role: 'user',
        content: 'Explain CSS logical properties with an example',
        status: 'done',
        attachments: [{ id: 'c1-a1', name: 'card-styles.css', size: 4_200, type: 'text/css' }],
      },
      { id: 'c1-m2', role: 'assistant', status: 'done', ...REPLIES[0] },
    ],
  },
  { id: 'c2', title: 'Launch plan for the kit', group: 'today', messages: [] },
  { id: 'c3', title: 'Invoice email wording', group: 'week', messages: [] },
  { id: 'c4', title: 'Token naming review', group: 'week', messages: [] },
  { id: 'c5', title: 'Arabic date formats', group: 'older', messages: [] },
  { id: 'c6', title: 'Pricing page copy', group: 'older', messages: [] },
];
