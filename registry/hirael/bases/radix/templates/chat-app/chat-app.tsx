'use client';

import * as React from 'react';
import { MoreHorizontal, Pencil, Pin, PinOff, Plus, Share, Sparkles, Trash2 } from 'lucide-react';

import { ConfirmProvider, useConfirm } from '@/registry/hirael/bases/radix/components/confirm';
import { CopyButton } from '@/registry/hirael/bases/radix/components/copy-button';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/registry/hirael/bases/radix/ui/dialog';
import { useDirection } from '@/registry/hirael/bases/radix/ui/direction';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/hirael/bases/radix/ui/dropdown-menu';
import { Input } from '@/registry/hirael/bases/radix/ui/input';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/registry/hirael/bases/radix/ui/sidebar';

import { Composer } from './composer';
import { GROUP_LABELS, GROUP_ORDER, SUGGESTIONS, type ChatAttachment, type Conversation, type Feedback } from './data';
import { Message } from './message';
import { useConversations, useMessages } from './use-chat';

interface ConversationActions {
  onSelect: (id: string) => void;
  onRename: (conversation: Conversation) => void;
  onTogglePin: (id: string) => void;
  onDelete: (conversation: Conversation) => void;
}

interface ConversationItemProps extends ConversationActions {
  conversation: Conversation;
  isActive: boolean;
}

const ConversationItem = ({ conversation, isActive, ...actions }: ConversationItemProps) => (
  <SidebarMenuItem>
    <SidebarMenuButton
      isActive={isActive}
      aria-current={isActive ? 'page' : undefined}
      onClick={() => actions.onSelect(conversation.id)}
    >
      <span>{conversation.title}</span>
    </SidebarMenuButton>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuAction showOnHover aria-label={`Options for ${conversation.title}`}>
          <MoreHorizontal />
        </SidebarMenuAction>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        <DropdownMenuItem onSelect={() => actions.onTogglePin(conversation.id)}>
          {conversation.isPinned ? <PinOff /> : <Pin />}
          {conversation.isPinned ? 'Unpin' : 'Pin'}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => actions.onRename(conversation)}>
          <Pencil />
          Rename
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => actions.onDelete(conversation)}>
          <Trash2 />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </SidebarMenuItem>
);

interface ConversationGroupProps extends ConversationActions {
  label: string;
  conversations: Conversation[];
  activeId: string;
}

const ConversationGroup = ({ label, conversations, activeId, ...actions }: ConversationGroupProps) => {
  if (conversations.length === 0) return null;

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {conversations.map((conversation) => (
            <ConversationItem
              key={conversation.id}
              conversation={conversation}
              isActive={conversation.id === activeId}
              {...actions}
            />
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
};

interface RenameDialogProps {
  conversation: Conversation | null;
  onClose: () => void;
  onRename: (id: string, title: string) => void;
}

const RenameDialog = ({ conversation, onClose, onRename }: RenameDialogProps) => (
  <Dialog open={conversation !== null} onOpenChange={(isOpen) => !isOpen && onClose()}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Rename chat</DialogTitle>
        <DialogDescription>Give it a name you’ll find later.</DialogDescription>
      </DialogHeader>
      {conversation && (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const title = new FormData(event.currentTarget).get('title');
            if (typeof title === 'string' && title.trim()) onRename(conversation.id, title.trim());
            onClose();
          }}
        >
          <Input name="title" aria-label="Chat name" defaultValue={conversation.title} maxLength={60} autoFocus />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      )}
    </DialogContent>
  </Dialog>
);

interface ShareDialogProps {
  conversation: Conversation;
}

const ShareDialog = ({ conversation }: ShareDialogProps) => {
  const link = `https://hirael.com/share/${conversation.id}`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="ghost" size="sm" disabled={conversation.messages.length === 0}>
          <Share />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share “{conversation.title}”</DialogTitle>
          <DialogDescription>
            Anyone with the link can read this chat. Messages you send later stay private.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <Input readOnly value={link} aria-label="Share link" />
          <CopyButton value={link} label="Copy link" />
        </div>
      </DialogContent>
    </Dialog>
  );
};

interface EmptyChatProps {
  onPick: (prompt: string) => void;
}

const EmptyChat = ({ onPick }: EmptyChatProps) => (
  <div className="flex flex-col items-center gap-6 pt-[10vh] text-center">
    <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
      <Sparkles aria-hidden className="size-5" />
    </span>
    <h2 className="text-2xl font-semibold tracking-tight text-balance">What are you working on?</h2>
    <ul className="grid w-full gap-2 sm:grid-cols-2">
      {SUGGESTIONS.map((suggestion) => (
        <li key={suggestion.title}>
          <button
            type="button"
            onClick={() => onPick(suggestion.prompt)}
            className="flex h-full w-full flex-col gap-0.5 rounded-xl border border-border px-4 py-3 text-start transition-colors outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="text-sm font-medium">{suggestion.title}</span>
            <span className="text-sm text-muted-foreground">{suggestion.prompt}</span>
          </button>
        </li>
      ))}
    </ul>
  </div>
);

interface ChatSidebarProps extends ConversationActions {
  conversations: Conversation[];
  activeId: string;
  onNewChat: () => void;
}

const ChatSidebar = ({ conversations, activeId, onNewChat, ...actions }: ChatSidebarProps) => {
  const [query, setQuery] = React.useState('');
  // Sidebar's `side` is physical, so an RTL page pins it to the right.
  const side = useDirection() === 'rtl' ? 'right' : 'left';
  const needle = query.trim().toLowerCase();
  const listed = conversations.filter((conversation) => !needle || conversation.title.toLowerCase().includes(needle));
  const pinned = listed.filter((conversation) => conversation.isPinned);

  return (
    <Sidebar side={side}>
      <SidebarHeader>
        <span className="flex items-center gap-2 px-2 py-1 text-sm font-semibold">
          <Sparkles aria-hidden className="size-4" />
          Hirael Chat
        </span>
        <Button type="button" variant="outline" onClick={onNewChat}>
          <Plus />
          New chat
        </Button>
        <SidebarInput
          aria-label="Search chats"
          placeholder="Search chats"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </SidebarHeader>
      <SidebarContent>
        {listed.length === 0 && <p className="px-4 py-6 text-center text-sm text-muted-foreground">No chats found</p>}
        <ConversationGroup label="Pinned" conversations={pinned} activeId={activeId} {...actions} />
        {GROUP_ORDER.map((group) => (
          <ConversationGroup
            key={group}
            label={GROUP_LABELS[group]}
            conversations={listed.filter((conversation) => conversation.group === group && !conversation.isPinned)}
            activeId={activeId}
            {...actions}
          />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <div className="flex items-center gap-2 p-2 text-sm">
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold"
          >
            MS
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-medium">Mohammad Shehadeh</span>
            <span className="truncate text-xs text-muted-foreground">Pro plan</span>
          </span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

interface ChatThreadProps {
  conversation: Conversation;
  onPick: (prompt: string) => void;
  onRegenerate: () => void;
  onRate: (messageId: string, feedback: Feedback) => void;
}

const ChatThread = ({ conversation, onPick, onRegenerate, onRate }: ChatThreadProps) => {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const scroller = scrollRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [conversation.messages]);

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8">
        {conversation.messages.length === 0 && <EmptyChat onPick={onPick} />}
        {conversation.messages.map((message, index) => (
          <Message
            key={message.id}
            message={message}
            isLast={index === conversation.messages.length - 1}
            onRegenerate={onRegenerate}
            onRate={onRate}
          />
        ))}
      </div>
    </div>
  );
};

const ChatWorkspace = () => {
  const confirm = useConfirm();
  const list = useConversations();
  const messages = useMessages(list);
  const [model, setModel] = React.useState('claude-sonnet-5-5');
  const [renaming, setRenaming] = React.useState<Conversation | null>(null);
  const { active } = list;

  const handleSelect = (id: string) => {
    if (messages.isBusy) messages.stop();
    list.setActiveId(id);
  };

  const handleDelete = async (conversation: Conversation) => {
    const isConfirmed = await confirm({
      tone: 'destructive',
      title: `Delete “${conversation.title}”?`,
      description: 'The chat and its messages are removed for good.',
      confirmText: 'Delete',
    });
    if (isConfirmed) list.remove(conversation.id);
  };

  const handleSend = (text: string, attachments: ChatAttachment[] = []) => messages.send(text, attachments);

  return (
    <SidebarProvider data-slot="chat-app" className="h-svh min-h-[36rem]">
      <ChatSidebar
        conversations={list.conversations}
        activeId={active.id}
        onNewChat={list.create}
        onSelect={handleSelect}
        onRename={setRenaming}
        onTogglePin={list.togglePin}
        onDelete={(conversation) => void handleDelete(conversation)}
      />
      <SidebarInset className="min-w-0">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
          <SidebarTrigger />
          <h1 className="min-w-0 flex-1 truncate text-sm font-medium">{active.title}</h1>
          <ShareDialog conversation={active} />
        </header>
        <ChatThread conversation={active} onPick={handleSend} onRegenerate={messages.regenerate} onRate={list.rate} />
        <div className="mx-auto w-full max-w-3xl px-4 pb-4">
          <Composer
            model={model}
            onModelChange={setModel}
            isBusy={messages.isBusy}
            onSend={handleSend}
            onStop={messages.stop}
          />
          <p className="pt-2 text-center text-xs text-muted-foreground">
            Answers can be wrong. Check anything important.
          </p>
        </div>
      </SidebarInset>
      <RenameDialog conversation={renaming} onClose={() => setRenaming(null)} onRename={list.rename} />
    </SidebarProvider>
  );
};

const ChatApp = () => (
  <ConfirmProvider>
    <ChatWorkspace />
  </ConfirmProvider>
);

export default ChatApp;
