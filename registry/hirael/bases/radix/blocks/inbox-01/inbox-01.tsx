'use client';

import * as React from 'react';
import { Archive, ArrowLeft, File, Inbox, Reply, Search, Send, Star, Trash2 } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/registry/hirael/bases/radix/ui/avatar';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/hirael/bases/radix/ui/input-group';
import { Textarea } from '@/registry/hirael/bases/radix/ui/textarea';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in slide-in-from-bottom-2 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

type Folder = 'inbox' | 'starred' | 'sent' | 'archive';

interface Mail {
  id: string;
  from: string;
  email: string;
  subject: string;
  body: string;
  received: string;
  folder: 'inbox' | 'sent' | 'archive';
  isUnread: boolean;
  isStarred: boolean;
}

const MAILS: Mail[] = [
  {
    id: 'm1',
    from: 'Jane Doe',
    email: 'jane@northwind.example',
    subject: 'Invoice INV-2027-0042 paid',
    body: 'Hi Mohammad,\n\nThe transfer went out this morning, so you should see it by tomorrow. Thanks for turning the audit around so quickly.\n\nCould you send over the slides from the workshop as well? A few people missed it.\n\nJane',
    received: '09:24',
    folder: 'inbox',
    isUnread: true,
    isStarred: false,
  },
  {
    id: 'm2',
    from: 'John Doe',
    email: 'john@acme.example',
    subject: 'Data grid in production',
    body: 'Shipped the data grid to our admin panel yesterday. Copy and paste from spreadsheets works exactly how the ops team wanted.\n\nOne question: is there a way to freeze the first column when scrolling sideways?\n\nJohn',
    received: '08:51',
    folder: 'inbox',
    isUnread: true,
    isStarred: true,
  },
  {
    id: 'm3',
    from: 'Richard Roe',
    email: 'richard@globex.example',
    subject: 'Workshop dates for February',
    body: 'Hello,\n\nWe would like to book the half-day workshop for our design team. Any Tuesday or Thursday in February works for us.\n\nBest,\nRichard',
    received: 'Yesterday',
    folder: 'inbox',
    isUnread: false,
    isStarred: false,
  },
  {
    id: 'm4',
    from: 'GitHub',
    email: 'noreply@github.example',
    subject: 'Pull request merged: event calendar week view',
    body: 'Your pull request was merged into main. 14 files changed, 3 checks passed.',
    received: 'Yesterday',
    folder: 'inbox',
    isUnread: false,
    isStarred: false,
  },
  {
    id: 'm5',
    from: 'Jane Doe',
    email: 'jane@northwind.example',
    subject: 'Kickoff notes',
    body: 'Attaching the notes from our kickoff. The main goals are a single token set and fewer one-off components.',
    received: 'Jan 8',
    folder: 'inbox',
    isUnread: false,
    isStarred: true,
  },
  {
    id: 'm6',
    from: 'Mohammad Shehadeh',
    email: 'hello@hirael.com',
    subject: 'Re: Proposal for Q1',
    body: 'Hi Richard,\n\nAttached is the proposal for the first quarter. Happy to walk through it on a call.\n\nMohammad',
    received: 'Jan 6',
    folder: 'sent',
    isUnread: false,
    isStarred: false,
  },
  {
    id: 'm7',
    from: 'John Doe',
    email: 'john@acme.example',
    subject: 'Old contract',
    body: 'Signed copy attached for your records.',
    received: 'Dec 18',
    folder: 'archive',
    isUnread: false,
    isStarred: false,
  },
];

interface FolderLink {
  id: Folder;
  label: string;
  icon: typeof Inbox;
}

const FOLDERS: FolderLink[] = [
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'starred', label: 'Starred', icon: Star },
  { id: 'sent', label: 'Sent', icon: Send },
  { id: 'archive', label: 'Archive', icon: File },
];

const TOAST_MS = 5000;

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);

const inFolder = (mail: Mail, folder: Folder) => (folder === 'starred' ? mail.isStarred : mail.folder === folder);

const matchesQuery = (mail: Mail, needle: string) =>
  !needle || `${mail.from} ${mail.subject} ${mail.body}`.toLowerCase().includes(needle);

interface Toast {
  message: string;
  /** The mail list before the action, restored by Undo. */
  undo?: Mail[];
}

/** A short-lived status message that clears itself. */
const useToast = () => {
  const [toast, setToast] = React.useState<Toast | null>(null);

  React.useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), TOAST_MS);

    return () => window.clearTimeout(timer);
  }, [toast]);

  return [toast, setToast] as const;
};

interface FolderNavProps {
  mails: Mail[];
  folder: Folder;
  onFolderChange: (folder: Folder) => void;
}

const FolderNav = ({ mails, folder, onFolderChange }: FolderNavProps) => (
  <nav aria-label="Folders" className="hidden flex-col gap-1 border-e border-border p-3 md:flex">
    <span className="px-2 pt-1 pb-3 text-sm font-semibold">Mail</span>
    {FOLDERS.map(({ id, label, icon: Icon }) => {
      const unreadCount = mails.filter((mail) => inFolder(mail, id) && mail.isUnread).length;

      return (
        <button
          key={id}
          type="button"
          aria-current={folder === id ? 'page' : undefined}
          onClick={() => onFolderChange(id)}
          className={cn(
            'flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
            folder === id ? 'bg-muted font-medium' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
          )}
        >
          <Icon aria-hidden className="size-4" />
          <span className="flex-1 text-start">{label}</span>
          {unreadCount > 0 && <span className="text-xs tabular-nums">{unreadCount}</span>}
        </button>
      );
    })}
  </nav>
);

interface MailRowProps {
  mail: Mail;
  isOpen: boolean;
  onOpen: (id: string) => void;
}

const MailRow = ({ mail, isOpen, onOpen }: MailRowProps) => (
  <li className="border-b border-border">
    <button
      type="button"
      aria-current={isOpen ? 'true' : undefined}
      onClick={() => onOpen(mail.id)}
      className={cn(
        'flex w-full flex-col gap-1 px-4 py-3 text-start transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted/50',
        isOpen && 'bg-muted/70 hover:bg-muted/70',
      )}
    >
      <span className="flex items-center gap-2">
        {mail.isUnread && <span aria-label="Unread" className="size-2 shrink-0 rounded-full bg-primary" />}
        <span className={cn('flex-1 truncate text-sm', mail.isUnread && 'font-semibold')}>{mail.from}</span>
        {mail.isStarred && <Star aria-label="Starred" className="size-3.5 shrink-0 fill-current text-warning" />}
        <span className="shrink-0 text-xs text-muted-foreground">{mail.received}</span>
      </span>
      <span className={cn('truncate text-sm', mail.isUnread ? 'font-medium' : 'text-muted-foreground')}>
        {mail.subject}
      </span>
      <span className="line-clamp-1 text-xs text-muted-foreground">{mail.body.replace(/\n+/g, ' ')}</span>
    </button>
  </li>
);

interface MailListProps extends FolderNavProps {
  query: string;
  openId: string | null;
  isHiddenOnMobile: boolean;
  onQueryChange: (query: string) => void;
  onOpen: (id: string) => void;
}

const MailList = (props: MailListProps) => {
  const needle = props.query.trim().toLowerCase();
  const visible = props.mails.filter((mail) => inFolder(mail, props.folder) && matchesQuery(mail, needle));

  return (
    <div className={cn('flex min-h-0 flex-col border-border md:border-e', props.isHiddenOnMobile && 'max-md:hidden')}>
      <div className="flex flex-col gap-3 border-b border-border p-3">
        <div className="flex gap-1 md:hidden">
          {FOLDERS.map(({ id, label }) => (
            <Button
              key={id}
              type="button"
              size="sm"
              variant={props.folder === id ? 'secondary' : 'ghost'}
              onClick={() => props.onFolderChange(id)}
            >
              {label}
            </Button>
          ))}
        </div>
        <InputGroup>
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Search mail"
            placeholder="Search"
            value={props.query}
            onChange={(event) => props.onQueryChange(event.target.value)}
          />
        </InputGroup>
      </div>
      <ul aria-label="Conversations" className="min-h-0 flex-1 overflow-y-auto">
        {visible.length === 0 && (
          <li className="px-6 py-16 text-center text-sm text-muted-foreground">
            {needle ? 'No mail matches your search.' : 'Nothing here.'}
          </li>
        )}
        {visible.map((mail) => (
          <MailRow key={mail.id} mail={mail} isOpen={props.openId === mail.id} onOpen={props.onOpen} />
        ))}
      </ul>
    </div>
  );
};

interface ReplyFormProps {
  to: string;
  onSend: () => void;
}

const ReplyForm = ({ to, onSend }: ReplyFormProps) => {
  const [reply, setReply] = React.useState('');

  const handleSend = () => {
    if (!reply.trim()) return;

    setReply('');
    onSend();
  };

  return (
    <form
      className="flex flex-col gap-2 border-t border-border p-3"
      onSubmit={(event) => {
        event.preventDefault();
        handleSend();
      }}
    >
      <Textarea
        aria-label={`Reply to ${to}`}
        placeholder={`Reply to ${to}`}
        value={reply}
        onChange={(event) => setReply(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) handleSend();
        }}
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">Ctrl Enter to send</span>
        <Button type="submit" size="sm" disabled={!reply.trim()}>
          <Reply className="rtl:-scale-x-100" />
          Send
        </Button>
      </div>
    </form>
  );
};

interface MailToolbarProps {
  mail: Mail;
  onBack: () => void;
  onStarToggle: (mail: Mail) => void;
  onArchive: (mail: Mail) => void;
  onDelete: (mail: Mail) => void;
}

const MailToolbar = ({ mail, onBack, onStarToggle, onArchive, onDelete }: MailToolbarProps) => (
  <div className="flex items-center gap-1 border-b border-border p-2">
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label="Back to list"
      className="md:hidden"
      onClick={onBack}
    >
      <ArrowLeft className="rtl:rotate-180" />
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={mail.isStarred ? 'Unstar' : 'Star'}
      aria-pressed={mail.isStarred}
      onClick={() => onStarToggle(mail)}
    >
      <Star className={cn(mail.isStarred && 'fill-current text-warning')} />
    </Button>
    {mail.folder !== 'archive' && (
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Archive" onClick={() => onArchive(mail)}>
        <Archive />
      </Button>
    )}
    <Button type="button" variant="ghost" size="icon-sm" aria-label="Delete" onClick={() => onDelete(mail)}>
      <Trash2 />
    </Button>
  </div>
);

interface MailReaderProps extends Omit<MailToolbarProps, 'mail'> {
  mail: Mail | null;
  onReplySent: (mail: Mail) => void;
}

const MailReader = ({ mail, onReplySent, ...actions }: MailReaderProps) => {
  if (!mail) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center p-6 text-sm text-muted-foreground max-md:hidden">
        Pick a conversation to read it.
      </div>
    );
  }

  return (
    <article key={mail.id} aria-label={mail.subject} className={cn(SWAP, 'flex min-h-0 flex-col')}>
      <MailToolbar mail={mail} {...actions} />
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-6">
        <div className="flex items-start gap-3">
          <Avatar>
            <AvatarFallback>{initials(mail.from)}</AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-1 flex-col">
            <h3 className="text-base font-semibold text-balance">{mail.subject}</h3>
            <span className="truncate text-sm text-muted-foreground">
              {mail.from} &lt;{mail.email}&gt;
            </span>
          </div>
          <span className="shrink-0 text-xs text-muted-foreground">{mail.received}</span>
        </div>
        <p className="text-sm leading-relaxed whitespace-pre-line">{mail.body}</p>
      </div>
      {mail.folder !== 'sent' && <ReplyForm to={mail.from} onSend={() => onReplySent(mail)} />}
    </article>
  );
};

interface ToastBarProps {
  toast: Toast;
  onUndo: (mails: Mail[]) => void;
}

const ToastBar = ({ toast, onUndo }: ToastBarProps) => (
  <div
    role="status"
    className={cn(
      SWAP,
      'absolute start-1/2 bottom-4 flex -translate-x-1/2 items-center gap-3 rounded-lg bg-foreground px-4 py-2 text-sm text-background shadow-lg rtl:translate-x-1/2',
    )}
  >
    {toast.message}
    {toast.undo && (
      <button
        type="button"
        className="font-medium underline-offset-4 hover:underline"
        onClick={() => toast.undo && onUndo(toast.undo)}
      >
        Undo
      </button>
    )}
  </div>
);

/** The mail list with the actions that change it; archive and delete keep a snapshot for Undo. */
const useMailbox = () => {
  const [mails, setMails] = React.useState(MAILS);
  const [toast, setToast] = useToast();

  const patchMail = (id: string, patch: Partial<Mail>) =>
    setMails((current) => current.map((mail) => (mail.id === id ? { ...mail, ...patch } : mail)));

  const archive = (mail: Mail) => {
    setToast({ message: 'Conversation archived', undo: mails });
    patchMail(mail.id, { folder: 'archive' });
  };

  const remove = (mail: Mail) => {
    setToast({ message: 'Conversation deleted', undo: mails });
    setMails((current) => current.filter((item) => item.id !== mail.id));
  };

  const undo = (before: Mail[]) => {
    setMails(before);
    setToast(null);
  };

  return { mails, toast, setToast, patchMail, archive, remove, undo };
};

const Inbox01 = () => {
  const { mails, toast, setToast, patchMail, archive, remove, undo } = useMailbox();
  const [folder, setFolder] = React.useState<Folder>('inbox');
  const [query, setQuery] = React.useState('');
  const [openId, setOpenId] = React.useState<string | null>('m1');
  const openMail = mails.find((mail) => mail.id === openId && inFolder(mail, folder)) ?? null;

  const handleOpen = (id: string) => {
    setOpenId(id);
    patchMail(id, { isUnread: false });
  };

  const handleFolderChange = (next: Folder) => {
    setFolder(next);
    setOpenId(null);
  };

  return (
    <section data-slot="inbox" className="bg-background px-4 py-16 sm:px-6 md:py-24">
      <div
        data-slot="inbox-frame"
        className={cn(
          ENTER,
          'relative mx-auto grid h-[40rem] w-full max-w-6xl overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-xs md:grid-cols-[13rem_20rem_1fr]',
        )}
      >
        <FolderNav mails={mails} folder={folder} onFolderChange={handleFolderChange} />
        <MailList
          mails={mails}
          folder={folder}
          query={query}
          openId={openMail?.id ?? null}
          isHiddenOnMobile={openMail !== null}
          onFolderChange={handleFolderChange}
          onQueryChange={setQuery}
          onOpen={handleOpen}
        />
        <MailReader
          mail={openMail}
          onBack={() => setOpenId(null)}
          onStarToggle={(mail) => patchMail(mail.id, { isStarred: !mail.isStarred })}
          onArchive={(mail) => {
            archive(mail);
            setOpenId(null);
          }}
          onDelete={(mail) => {
            remove(mail);
            setOpenId(null);
          }}
          onReplySent={(mail) => setToast({ message: `Reply sent to ${mail.from}` })}
        />
        {toast && <ToastBar toast={toast} onUndo={undo} />}
      </div>
    </section>
  );
};

export default Inbox01;
