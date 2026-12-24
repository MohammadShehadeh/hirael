'use client';

import * as React from 'react';
import {
  Archive,
  ChevronLeft,
  Inbox,
  Search,
  Send,
  SendHorizonal,
  Settings,
  Star,
  Trash2,
  Undo2,
  type LucideIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/registry/hirael/bases/radix/ui/empty';
import { useDirection } from '@/registry/hirael/bases/radix/ui/direction';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/hirael/bases/radix/ui/input-group';
import { Separator } from '@/registry/hirael/bases/radix/ui/separator';
import { Tabs, TabsList, TabsTrigger } from '@/registry/hirael/bases/radix/ui/tabs';
import { Textarea } from '@/registry/hirael/bases/radix/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/hirael/bases/radix/ui/tooltip';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-2 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in slide-in-from-bottom-1 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

/** Times are stored as "Today, 9:41" and shown as two spans, no separator glyph. */
interface StampProps {
  time: string;
  className?: string;
}

const Stamp = ({ time, className }: StampProps) => {
  return (
    <span className={cn('flex gap-1.5 tabular-nums', className)}>
      {time.split(', ').map((part) => (
        <span key={part}>{part}</span>
      ))}
    </span>
  );
};

interface Message {
  id: string;
  from: string;
  initials: string;
  time: string;
  body: string;
}

interface Conversation {
  id: string;
  sender: string;
  initials: string;
  email: string;
  subject: string;
  preview: string;
  time: string;
  unread?: boolean;
  thread: readonly Message[];
}

const CONVERSATIONS: readonly Conversation[] = [
  {
    id: 'design-review',
    sender: 'Jane Doe',
    initials: 'JD',
    email: 'jane@hirael.com',
    subject: 'Design review: pricing page',
    preview: 'Left comments on the tier cards, the middle one still',
    time: '9:41',
    unread: true,
    thread: [
      {
        id: 'design-review-1',
        from: 'Jane Doe',
        initials: 'JD',
        time: 'Today, 9:41',
        body: "Left comments on the tier cards. The middle one still reads as selected even when it isn't. Can we tone the border down a step?",
      },
      {
        id: 'design-review-2',
        from: 'Jane Doe',
        initials: 'JD',
        time: 'Today, 9:44',
        body: "Also flagged the annual toggle. It works, it just doesn't look like it does anything until you spot the price change.",
      },
    ],
  },
  {
    id: 'invoice-april',
    sender: 'Hirael Billing',
    initials: 'HB',
    email: 'billing@hirael.com',
    subject: 'Invoice #2204 is ready',
    preview: 'Your April invoice for $1,188.00 is attached and due',
    time: '8:17',
    unread: true,
    thread: [
      {
        id: 'invoice-april-1',
        from: 'Hirael Billing',
        initials: 'HB',
        time: 'Today, 8:17',
        body: 'Your April invoice for $1,188.00 is attached and due on May 14. No action needed if auto-pay is enabled.',
      },
    ],
  },
  {
    id: 'launch-checklist',
    sender: 'Richard Roe',
    initials: 'RR',
    email: 'richard@hirael.com',
    subject: 'Launch checklist: two items left',
    preview: 'Status page and the rollback runbook. Everything else',
    time: 'Yesterday',
    thread: [
      {
        id: 'launch-checklist-1',
        from: 'Richard Roe',
        initials: 'RR',
        time: 'Yesterday, 17:02',
        body: 'Status page and the rollback runbook. Everything else on the checklist is green; staging soak finished clean overnight.',
      },
      {
        id: 'launch-checklist-2',
        from: 'You',
        initials: 'YO',
        time: 'Yesterday, 17:20',
        body: "Runbook draft is in the shared folder. I'll take the status page tomorrow morning.",
      },
    ],
  },
  {
    id: 'support-export',
    sender: 'Mary Major',
    initials: 'MM',
    email: 'mary@hirael.com',
    subject: 'Re: CSV export drops timezone',
    preview: 'Confirmed on our side; exports created after the fix',
    time: 'Yesterday',
    thread: [
      {
        id: 'support-export-1',
        from: 'Mary Major',
        initials: 'MM',
        time: 'Yesterday, 14:33',
        body: 'Confirmed on our side; exports created after the fix carry the offset correctly. Thanks for turning that around quickly.',
      },
    ],
  },
  {
    id: 'onboarding-feedback',
    sender: 'Joe Bloggs',
    initials: 'JB',
    email: 'joe@hirael.com',
    subject: 'Onboarding feedback from the pilot team',
    preview: 'Three of five finished setup without docs. The two who',
    time: 'Mon',
    unread: true,
    thread: [
      {
        id: 'onboarding-feedback-1',
        from: 'Joe Bloggs',
        initials: 'JB',
        time: 'Monday, 11:08',
        body: 'Three of five finished setup without docs. The two who stalled both hit the same step: connecting the first data source.',
      },
    ],
  },
  {
    id: 'offsite-dates',
    sender: 'Erika Mustermann',
    initials: 'EM',
    email: 'erika@hirael.com',
    subject: 'Offsite dates: last call',
    preview: 'Locking the venue Friday. If the second week of June',
    time: 'Mon',
    thread: [
      {
        id: 'offsite-dates-1',
        from: 'Erika Mustermann',
        initials: 'EM',
        time: 'Monday, 9:30',
        body: "Locking the venue Friday. If the second week of June doesn't work for anyone, speak now.",
      },
    ],
  },
  {
    id: 'security-rotation',
    sender: 'Security bot',
    initials: 'SB',
    email: 'noreply@hirael.com',
    subject: 'API key rotation completed',
    preview: 'Production keys rotated on schedule. 2 services picked',
    time: 'Sun',
    thread: [
      {
        id: 'security-rotation-1',
        from: 'Security bot',
        initials: 'SB',
        time: 'Sunday, 03:00',
        body: 'Production keys rotated on schedule. 2 services picked up the new credentials automatically; none required manual restarts.',
      },
    ],
  },
];

interface RailItem {
  icon: LucideIcon;
  label: string;
  current?: boolean;
}

const RAIL: RailItem[] = [
  { icon: Inbox, label: 'Inbox', current: true },
  { icon: Send, label: 'Sent' },
  { icon: Archive, label: 'Archive' },
  { icon: Trash2, label: 'Trash' },
];

interface Removal {
  id: string;
  kind: 'archived' | 'deleted';
}

interface BrandMarkProps {
  className?: string;
}

const BrandMark = ({ className }: BrandMarkProps) => {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M2.3 12h2.4v10.95h6.2V14.6h4.6v8.35h6.2V12h-2.4V1.05h-6.2V9.4H8.5V1.05H2.3Z" />
    </svg>
  );
};

const INBOX_FILTER_VALUES = ['all', 'unread'] as const;

type InboxFilter = (typeof INBOX_FILTER_VALUES)[number];

const isInboxFilter = (value: unknown): value is InboxFilter => INBOX_FILTER_VALUES.some((option) => option === value);

type MobilePane = 'list' | 'thread';

const LIST_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End'];

const listKeyTarget = (key: string, current: number, last: number) => {
  if (key === 'Home') return 0;
  if (key === 'End') return last;
  if (current < 0) return 0;

  return key === 'ArrowDown' ? Math.min(last, current + 1) : Math.max(0, current - 1);
};

const searchConversations = (conversations: readonly Conversation[], query: string) => {
  const needle = query.trim().toLowerCase();
  if (!needle) return conversations;

  return conversations.filter(
    (conversation) =>
      conversation.sender.toLowerCase().includes(needle) || conversation.subject.toLowerCase().includes(needle),
  );
};

const useInbox = () => {
  const [readIds, setReadIds] = React.useState<readonly string[]>([CONVERSATIONS[0].id]);
  const [starredIds, setStarredIds] = React.useState<readonly string[]>(['launch-checklist']);
  const [removedIds, setRemovedIds] = React.useState<readonly string[]>([]);
  const [lastRemoval, setLastRemoval] = React.useState<Removal | null>(null);
  const [query, setQuery] = React.useState('');
  const [filter, setFilter] = React.useState<InboxFilter>('all');

  const isUnread = (conversation: Conversation) => !!conversation.unread && !readIds.includes(conversation.id);
  const conversations = CONVERSATIONS.filter((conversation) => !removedIds.includes(conversation.id));
  const visibleConversations = searchConversations(
    filter === 'unread' ? conversations.filter(isUnread) : conversations,
    query,
  );

  const markRead = (id: string) => {
    setReadIds((previous) => (previous.includes(id) ? previous : [...previous, id]));
  };

  const toggleStar = (id: string) => {
    setStarredIds((previous) =>
      previous.includes(id) ? previous.filter((starredId) => starredId !== id) : [...previous, id],
    );
  };

  const remove = (id: string, kind: Removal['kind']) => {
    setRemovedIds((previous) => [...previous, id]);
    setLastRemoval({ id, kind });
  };

  const restoreLastRemoval = () => {
    if (!lastRemoval) return;

    setRemovedIds((previous) => previous.filter((id) => id !== lastRemoval.id));
    setLastRemoval(null);
  };

  return {
    conversations,
    visibleConversations,
    unreadCount: conversations.filter(isUnread).length,
    starredIds,
    lastRemoval,
    query,
    filter,
    isUnread,
    setQuery,
    setFilter,
    markRead,
    toggleStar,
    remove,
    restoreLastRemoval,
  };
};

const useReplies = () => {
  const [sentReplies, setSentReplies] = React.useState<Record<string, Message[]>>({});
  const [draft, setDraft] = React.useState('');

  const send = (conversationId: string) => {
    const body = draft.trim();
    if (!body) return;

    const existing = sentReplies[conversationId] ?? [];
    setSentReplies((previous) => ({
      ...previous,
      [conversationId]: [
        ...existing,
        {
          id: `${conversationId}-reply-${existing.length + 1}`,
          from: 'You',
          initials: 'YO',
          time: 'Just now',
          body,
        },
      ],
    }));
    setDraft('');
  };

  return { sentReplies, draft, setDraft, send };
};

// Opening and removing a conversation also clear the draft and change what the inbox holds, so the reader takes
// the parts of both that it reads and calls.
type ReaderInbox = Pick<
  ReturnType<typeof useInbox>,
  'conversations' | 'visibleConversations' | 'starredIds' | 'lastRemoval' | 'markRead' | 'remove' | 'restoreLastRemoval'
>;
type ReaderReplies = Pick<ReturnType<typeof useReplies>, 'sentReplies' | 'setDraft'>;

const useReader = (inbox: ReaderInbox, replies: ReaderReplies) => {
  const [selectedId, setSelectedId] = React.useState<string | null>(CONVERSATIONS[0].id);
  const [mobilePane, setMobilePane] = React.useState<MobilePane>('list');
  const selectedConversation = inbox.conversations.find((conversation) => conversation.id === selectedId) ?? null;

  const select = (id: string) => {
    setSelectedId(id);
    replies.setDraft('');
    inbox.markRead(id);
  };

  const removeSelected = (kind: Removal['kind']) => {
    if (!selectedConversation) return;

    const index = inbox.visibleConversations.findIndex((conversation) => conversation.id === selectedConversation.id);
    const neighbour = inbox.visibleConversations[index + 1] ?? inbox.visibleConversations[index - 1] ?? null;

    inbox.remove(selectedConversation.id, kind);
    setSelectedId(neighbour?.id ?? null);
    replies.setDraft('');
    if (!neighbour) setMobilePane('list');
  };

  const undoRemoval = () => {
    if (!inbox.lastRemoval) return;

    setSelectedId(inbox.lastRemoval.id);
    inbox.restoreLastRemoval();
  };

  return {
    selectedConversation,
    selectedId,
    thread: selectedConversation
      ? [...selectedConversation.thread, ...(replies.sentReplies[selectedConversation.id] ?? [])]
      : [],
    isStarred: selectedConversation ? inbox.starredIds.includes(selectedConversation.id) : false,
    mobilePane,
    setMobilePane,
    select,
    removeSelected,
    undoRemoval,
  };
};

interface MailboxRailProps {
  unreadCount: number;
}

const MailboxRail = ({ unreadCount }: MailboxRailProps) => {
  const tooltipSide = useDirection() === 'rtl' ? 'left' : 'right';

  return (
    <aside
      aria-label="Mailboxes"
      className="flex w-14 shrink-0 flex-col items-center gap-1 border-e border-border py-3"
    >
      <span
        role="img"
        aria-label="Hirael"
        className="mb-2 flex size-8 items-center justify-center rounded-sm text-foreground"
      >
        <BrandMark className="size-5" />
      </span>
      {RAIL.map((item) => (
        <Tooltip key={item.label}>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant={item.current ? 'secondary' : 'ghost'}
              size="icon"
              aria-label={item.current && unreadCount > 0 ? `${item.label}, ${unreadCount} unread` : item.label}
              aria-current={item.current ? 'page' : undefined}
              className="relative"
            >
              <item.icon className="size-4" aria-hidden />
              {item.current && unreadCount > 0 && (
                <span aria-hidden className="absolute end-1.5 top-1.5 size-1.5 rounded-full bg-foreground" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side={tooltipSide}>{item.label}</TooltipContent>
        </Tooltip>
      ))}
      <div className="mt-auto flex flex-col items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button type="button" variant="ghost" size="icon" aria-label="Settings">
              <Settings className="size-4" aria-hidden />
            </Button>
          </TooltipTrigger>
          <TooltipContent side={tooltipSide}>Settings</TooltipContent>
        </Tooltip>
        <span className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-card text-[11px] font-medium">
          MS
        </span>
      </div>
    </aside>
  );
};

interface InboxToolbarProps {
  query: string;
  filter: InboxFilter;
  visibleCount: number;
  totalCount: number;
  onQueryChange: (query: string) => void;
  onFilterChange: (filter: InboxFilter) => void;
}

const InboxToolbar = ({
  query,
  filter,
  visibleCount,
  totalCount,
  onQueryChange,
  onFilterChange,
}: InboxToolbarProps) => {
  return (
    <div className="flex flex-col gap-2.5 px-4 pb-3">
      <InputGroup className="h-8">
        <InputGroupAddon align="inline-start">
          <Search className="size-3.5" aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && query) {
              event.preventDefault();
              onQueryChange('');
            }
          }}
          placeholder="Search mail…"
          aria-label="Search mail"
        />
      </InputGroup>
      <div className="flex items-center justify-between gap-2">
        <Tabs
          value={filter}
          onValueChange={(value) => {
            if (isInboxFilter(value)) onFilterChange(value);
          }}
          className="w-fit"
        >
          <TabsList className="h-7">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread">Unread</TabsTrigger>
          </TabsList>
        </Tabs>
        <span dir="ltr" aria-live="polite" className="text-xs text-muted-foreground uppercase tabular-nums">
          {visibleCount} of {totalCount}
        </span>
      </div>
    </div>
  );
};

interface RemovalNoticeProps {
  kind: Removal['kind'];
  onUndo: () => void;
}

const RemovalNotice = ({ kind, onUndo }: RemovalNoticeProps) => {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-2">
      <span className="truncate text-xs text-muted-foreground uppercase">conversation {kind}</span>
      <Button variant="ghost" size="xs" className="shrink-0" onClick={onUndo}>
        <Undo2 className="size-3 rtl:-scale-x-100" aria-hidden />
        Undo
      </Button>
    </div>
  );
};

interface NoConversationsProps {
  query: string;
  filter: InboxFilter;
  onClearSearch: () => void;
}

const NoConversations = ({ query, filter, onClearSearch }: NoConversationsProps) => {
  const term = query.trim();
  const emptyViewText = filter === 'unread' ? 'Everything here has been read.' : 'Nothing left in this view.';

  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Inbox />
        </EmptyMedia>
        <EmptyTitle>{term ? 'No conversations match' : 'Inbox zero'}</EmptyTitle>
        <EmptyDescription>{term ? `Nothing matches “${term}”.` : emptyViewText}</EmptyDescription>
      </EmptyHeader>
      {term && (
        <EmptyContent>
          <Button variant="outline" size="sm" onClick={onClearSearch}>
            Clear search
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
};

interface ConversationRowProps {
  conversation: Pick<Conversation, 'sender' | 'subject' | 'preview' | 'time'>;
  isActive: boolean;
  isUnread: boolean;
  onOpen: () => void;
  ref: React.Ref<HTMLLIElement>;
}

const ConversationRow = ({ conversation, isActive, isUnread, onOpen, ref }: ConversationRowProps) => {
  return (
    <li
      ref={ref}
      role="option"
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;

        event.preventDefault();
        onOpen();
      }}
      className={cn(
        'flex cursor-pointer flex-col gap-0.5 border-b border-border px-4 py-3 text-start transition-colors outline-none',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
        isActive ? 'bg-accent/70' : 'hover:bg-accent/40',
      )}
    >
      <span className="flex items-center gap-2">
        {isUnread && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-foreground" />}
        <span className={cn('truncate text-sm', isUnread ? 'font-semibold' : 'font-medium')}>
          {conversation.sender}
          {isUnread && <span className="sr-only"> (unread)</span>}
        </span>
        <Stamp time={conversation.time} className="ms-auto shrink-0 text-xs text-muted-foreground uppercase" />
      </span>
      <span className="truncate text-xs text-foreground">{conversation.subject}</span>
      <span className="truncate text-xs text-muted-foreground">{conversation.preview}…</span>
    </li>
  );
};

interface ConversationOptionsProps {
  conversations: readonly Conversation[];
  selectedId: string | null;
  isUnread: (conversation: Conversation) => boolean;
  onSelect: (id: string) => void;
  onShowThread: () => void;
}

const ConversationOptions = ({
  conversations,
  selectedId,
  isUnread,
  onSelect,
  onShowThread,
}: ConversationOptionsProps) => {
  const optionRefs = React.useRef(new Map<string, HTMLLIElement>());

  const handleKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    if (!LIST_KEYS.includes(event.key) || conversations.length === 0) return;

    const current = conversations.findIndex((conversation) => conversation.id === selectedId);
    const last = conversations.length - 1;
    const next = listKeyTarget(event.key, current, last);
    const target = conversations[next];

    event.preventDefault();
    onSelect(target.id);
    optionRefs.current.get(target.id)?.focus();
  };

  return (
    <ul
      role="listbox"
      aria-label="Conversations"
      aria-orientation="vertical"
      onKeyDown={handleKeyDown}
      className="flex-1 overflow-y-auto"
    >
      {conversations.map((conversation) => (
        <ConversationRow
          key={conversation.id}
          ref={(node) => {
            if (node) optionRefs.current.set(conversation.id, node);
            else optionRefs.current.delete(conversation.id);
          }}
          conversation={conversation}
          isActive={conversation.id === selectedId}
          isUnread={isUnread(conversation)}
          onOpen={() => {
            onSelect(conversation.id);
            onShowThread();
          }}
        />
      ))}
    </ul>
  );
};

interface ConversationListProps {
  /** What the search and the filter leave of the inbox. */
  conversations: readonly Conversation[];
  /** How many conversations the inbox holds before the search and the filter. */
  totalCount: number;
  unreadCount: number;
  selectedId: string | null;
  query: string;
  filter: InboxFilter;
  /** Set while the last removal can still be undone. */
  lastRemovalKind?: Removal['kind'];
  /** Small screens show one pane at a time. */
  isHiddenOnMobile: boolean;
  isUnread: (conversation: Conversation) => boolean;
  onQueryChange: (query: string) => void;
  onFilterChange: (filter: InboxFilter) => void;
  onSelect: (id: string) => void;
  onShowThread: () => void;
  onUndoRemoval: () => void;
}

const ConversationList = ({
  conversations,
  totalCount,
  unreadCount,
  selectedId,
  query,
  filter,
  lastRemovalKind,
  isHiddenOnMobile,
  isUnread,
  onQueryChange,
  onFilterChange,
  onSelect,
  onShowThread,
  onUndoRemoval,
}: ConversationListProps) => {
  return (
    <section
      aria-label="Conversations"
      data-slot="app-shell-list"
      className={cn(
        ENTER,
        'min-w-0 flex-1 flex-col border-e border-border md:flex md:w-80 md:flex-none',
        isHiddenOnMobile ? 'hidden' : 'flex',
      )}
    >
      <div className="flex h-14 shrink-0 items-center justify-between gap-2 px-4">
        <h1 className="text-sm font-medium tracking-[-0.01em]">Inbox</h1>
        <Badge variant="outline">{unreadCount} unread</Badge>
      </div>
      <InboxToolbar
        query={query}
        filter={filter}
        visibleCount={conversations.length}
        totalCount={totalCount}
        onQueryChange={onQueryChange}
        onFilterChange={onFilterChange}
      />
      <Separator />

      {lastRemovalKind && <RemovalNotice kind={lastRemovalKind} onUndo={onUndoRemoval} />}

      {conversations.length === 0 ? (
        <NoConversations query={query} filter={filter} onClearSearch={() => onQueryChange('')} />
      ) : (
        <ConversationOptions
          conversations={conversations}
          selectedId={selectedId}
          isUnread={isUnread}
          onSelect={onSelect}
          onShowThread={onShowThread}
        />
      )}
    </section>
  );
};

interface ThreadToolbarProps {
  subject: string;
  isStarred: boolean;
  onBack: () => void;
  onToggleStar: () => void;
  onRemove: (kind: Removal['kind']) => void;
}

const ThreadToolbar = ({ subject, isStarred, onBack, onToggleStar, onRemove }: ThreadToolbarProps) => {
  return (
    <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 md:hidden"
          onClick={onBack}
          aria-label="Back to conversations"
        >
          <ChevronLeft className="rtl:rotate-180" aria-hidden />
        </Button>
        <h2 className="truncate text-sm font-medium tracking-[-0.01em]">{subject}</h2>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={onToggleStar}
          aria-pressed={isStarred}
          aria-label={isStarred ? 'Unstar conversation' : 'Star conversation'}
        >
          <Star className={cn('size-4', isStarred && 'fill-current')} aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={() => onRemove('archived')}
          aria-label="Archive conversation"
        >
          <Archive className="size-4" aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          onClick={() => onRemove('deleted')}
          aria-label="Delete conversation"
        >
          <Trash2 aria-hidden />
        </Button>
      </div>
    </div>
  );
};

interface ThreadSenderProps {
  conversation: Pick<Conversation, 'initials' | 'sender' | 'email'>;
}

const ThreadSender = ({ conversation }: ThreadSenderProps) => {
  return (
    <div className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-6">
      <span
        aria-hidden
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium"
      >
        {conversation.initials}
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium">{conversation.sender}</span>
        <span className="flex min-w-0 gap-1.5 text-xs text-muted-foreground">
          <span className="truncate">{conversation.email}</span>
          <span className="text-border">|</span>
          <span className="shrink-0">to you</span>
        </span>
      </div>
    </div>
  );
};

interface MessageBubbleProps {
  message: Pick<Message, 'from' | 'initials' | 'time' | 'body'>;
}

const MessageBubble = ({ message }: MessageBubbleProps) => {
  return (
    <article
      className={cn(
        'flex max-w-xl flex-col gap-2 rounded-md border border-border p-4',
        message.from === 'You' ? 'self-end bg-accent/50' : 'bg-card/40',
      )}
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className="inline-flex size-6 items-center justify-center rounded-full bg-muted text-[10px] font-medium"
        >
          {message.initials}
        </span>
        <span className="text-xs font-medium">{message.from}</span>
        <Stamp time={message.time} className="ms-auto text-xs text-muted-foreground uppercase" />
      </div>
      <p className="text-sm text-muted-foreground">{message.body}</p>
    </article>
  );
};

interface ReplyComposerProps {
  recipient: string;
  draft: string;
  onDraftChange: (draft: string) => void;
  onSend: () => void;
}

const ReplyComposer = ({ recipient, draft, onDraftChange, onSend }: ReplyComposerProps) => {
  return (
    <div className="flex flex-col gap-2 border-t border-border p-4 sm:px-6">
      <Textarea
        value={draft}
        onChange={(event) => onDraftChange(event.target.value)}
        onKeyDown={(event) => {
          // Enter writes a new line in a mail composer; ⌘/Ctrl sends.
          if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            onSend();
          }
        }}
        placeholder={`Reply to ${recipient}…`}
        aria-label={`Reply to ${recipient}`}
        aria-keyshortcuts="Meta+Enter Control+Enter"
        className="min-h-20 resize-none"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground uppercase">⌘ + enter to send</span>
        <Button size="sm" onClick={onSend} disabled={!draft.trim()}>
          Send
          <SendHorizonal className="size-3.5 rtl:rotate-180" aria-hidden />
        </Button>
      </div>
    </div>
  );
};

interface NothingSelectedProps {
  /** Set while the last removal can still be undone. */
  lastRemovalKind?: Removal['kind'];
  onUndo: () => void;
}

const NothingSelected = ({ lastRemovalKind, onUndo }: NothingSelectedProps) => {
  return (
    <Empty className={cn(SWAP, 'flex-1')}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Inbox />
        </EmptyMedia>
        <EmptyTitle>Nothing selected</EmptyTitle>
        <EmptyDescription>Pick a conversation from the list to read it here.</EmptyDescription>
      </EmptyHeader>
      {lastRemovalKind && (
        <EmptyContent>
          <Button variant="outline" size="sm" onClick={onUndo}>
            <Undo2 className="size-3.5 rtl:-scale-x-100" aria-hidden />
            Undo {lastRemovalKind === 'archived' ? 'archive' : 'delete'}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
};

interface ReadingPaneProps {
  conversation: Pick<Conversation, 'id' | 'sender' | 'initials' | 'email' | 'subject'> | null;
  /** The conversation's own messages followed by the replies sent here. */
  thread: readonly Message[];
  isStarred: boolean;
  draft: string;
  /** Set while the last removal can still be undone. */
  lastRemovalKind?: Removal['kind'];
  /** Small screens show one pane at a time. */
  isHiddenOnMobile: boolean;
  onBack: () => void;
  onToggleStar: (id: string) => void;
  onRemove: (kind: Removal['kind']) => void;
  onDraftChange: (draft: string) => void;
  onSendReply: (conversationId: string) => void;
  onUndoRemoval: () => void;
}

const ReadingPane = ({
  conversation,
  thread,
  isStarred,
  draft,
  lastRemovalKind,
  isHiddenOnMobile,
  onBack,
  onToggleStar,
  onRemove,
  onDraftChange,
  onSendReply,
  onUndoRemoval,
}: ReadingPaneProps) => {
  return (
    <section
      aria-label="Conversation"
      data-slot="app-shell-reading-pane"
      className={cn(ENTER, 'min-w-0 flex-1 flex-col delay-80 md:flex', isHiddenOnMobile ? 'hidden' : 'flex')}
    >
      {conversation ? (
        <div key={conversation.id} className={cn(SWAP, 'flex min-h-0 flex-1 flex-col')}>
          <ThreadToolbar
            subject={conversation.subject}
            isStarred={isStarred}
            onBack={onBack}
            onToggleStar={() => onToggleStar(conversation.id)}
            onRemove={onRemove}
          />

          <ThreadSender conversation={conversation} />

          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-5 sm:px-6">
            {thread.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
          </div>

          <ReplyComposer
            recipient={conversation.sender}
            draft={draft}
            onDraftChange={onDraftChange}
            onSend={() => onSendReply(conversation.id)}
          />
        </div>
      ) : (
        <NothingSelected lastRemovalKind={lastRemovalKind} onUndo={onUndoRemoval} />
      )}
    </section>
  );
};

const AppShell03 = () => {
  const inbox = useInbox();
  const replies = useReplies();
  const reader = useReader(inbox, replies);

  return (
    <div data-slot="app-shell" className="flex min-h-[640px] bg-background">
      <MailboxRail unreadCount={inbox.unreadCount} />

      <ConversationList
        conversations={inbox.visibleConversations}
        totalCount={inbox.conversations.length}
        unreadCount={inbox.unreadCount}
        selectedId={reader.selectedId}
        query={inbox.query}
        filter={inbox.filter}
        lastRemovalKind={inbox.lastRemoval?.kind}
        isHiddenOnMobile={reader.mobilePane === 'thread'}
        isUnread={inbox.isUnread}
        onQueryChange={inbox.setQuery}
        onFilterChange={inbox.setFilter}
        onSelect={reader.select}
        onShowThread={() => reader.setMobilePane('thread')}
        onUndoRemoval={reader.undoRemoval}
      />

      <ReadingPane
        conversation={reader.selectedConversation}
        thread={reader.thread}
        isStarred={reader.isStarred}
        draft={replies.draft}
        lastRemovalKind={inbox.lastRemoval?.kind}
        isHiddenOnMobile={reader.mobilePane === 'list'}
        onBack={() => reader.setMobilePane('list')}
        onToggleStar={inbox.toggleStar}
        onRemove={reader.removeSelected}
        onDraftChange={replies.setDraft}
        onSendReply={replies.send}
        onUndoRemoval={reader.undoRemoval}
      />
    </div>
  );
};

export default AppShell03;
