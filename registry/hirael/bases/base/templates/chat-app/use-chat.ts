'use client';

import * as React from 'react';

import {
  CONVERSATIONS,
  REPLIES,
  type ChatAttachment,
  type ChatMessage,
  type Conversation,
  type Feedback,
  type Reply,
} from './data';

const THINK_MS = 1400;
const TICK_MS = 30;
const CHARS_PER_TICK = 6;
const TITLE_LENGTH = 40;

type ConversationUpdate = (conversation: Conversation) => Conversation;
type MessagePatch = Partial<ChatMessage>;

const updateConversation = (list: Conversation[], id: string, update: ConversationUpdate) =>
  list.map((conversation) => (conversation.id === id ? update(conversation) : conversation));

const patchLastMessage = (conversation: Conversation, patch: MessagePatch): Conversation => ({
  ...conversation,
  messages: conversation.messages.map((message, index, all) =>
    index === all.length - 1 ? { ...message, ...patch } : message,
  ),
});

/** Stands in for a streaming API: think for a moment, then write the reply a few characters at a time. */
const useSimulatedReplies = (onPatch: (conversationId: string, patch: MessagePatch) => void) => {
  const timersRef = React.useRef<number[]>([]);
  const sentRef = React.useRef(0);

  const stop = () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  };

  React.useEffect(() => stop, []);

  const start = (conversationId: string) => {
    const reply = REPLIES[sentRef.current % REPLIES.length];
    sentRef.current += 1;

    const write = (written: number) => {
      const next = Math.min(reply.content.length, written + CHARS_PER_TICK);
      const isDone = next >= reply.content.length;
      onPatch(conversationId, { content: reply.content.slice(0, next), status: isDone ? 'done' : 'streaming' });
      if (!isDone) timersRef.current.push(window.setTimeout(() => write(next), TICK_MS));
    };
    timersRef.current.push(window.setTimeout(() => write(0), THINK_MS));

    return reply;
  };

  return { start, stop };
};

/** The conversation list: which one is open, plus new, rename, pin and delete. */
export const useConversations = () => {
  const [conversations, setConversations] = React.useState<Conversation[]>(CONVERSATIONS);
  const [activeId, setActiveId] = React.useState(CONVERSATIONS[0].id);
  const createdRef = React.useRef(0);
  const active = conversations.find((conversation) => conversation.id === activeId) ?? conversations[0];

  const create = () => {
    createdRef.current += 1;
    const conversation: Conversation = {
      id: `new-${createdRef.current}`,
      title: 'New chat',
      group: 'today',
      messages: [],
    };
    setConversations((current) => [conversation, ...current]);
    setActiveId(conversation.id);
  };

  const rename = (id: string, title: string) =>
    setConversations((current) => updateConversation(current, id, (conversation) => ({ ...conversation, title })));

  const togglePin = (id: string) =>
    setConversations((current) =>
      updateConversation(current, id, (conversation) => ({ ...conversation, isPinned: !conversation.isPinned })),
    );

  const remove = (id: string) => {
    const remaining = conversations.filter((conversation) => conversation.id !== id);
    if (remaining.length === 0) return;

    setConversations(remaining);
    if (id === activeId) setActiveId(remaining[0].id);
  };

  const rate = (messageId: string, feedback: Feedback) =>
    setConversations((current) =>
      updateConversation(current, active.id, (conversation) => ({
        ...conversation,
        messages: conversation.messages.map((message) =>
          message.id === messageId
            ? { ...message, feedback: message.feedback === feedback ? undefined : feedback }
            : message,
        ),
      })),
    );

  return { conversations, setConversations, active, setActiveId, create, rename, togglePin, remove, rate };
};

type ConversationList = ReturnType<typeof useConversations>;

/** An assistant message that has started thinking, carrying the reply's reasoning, tool call and sources. */
const pendingReply = (id: string, { reasoning, thoughtFor, toolCall, sources }: Reply): ChatMessage => ({
  id,
  role: 'assistant',
  content: '',
  status: 'thinking',
  reasoning,
  thoughtFor,
  toolCall,
  sources,
});

/** Sending, stopping and regenerating replies in the open conversation. */
export const useMessages = ({ active, setConversations }: ConversationList) => {
  const sentRef = React.useRef(0);
  const last = active.messages.at(-1);
  const isBusy = last?.role === 'assistant' && last.status !== 'done';

  const handlePatch = (conversationId: string, patch: MessagePatch) =>
    setConversations((current) =>
      updateConversation(current, conversationId, (conversation) => patchLastMessage(conversation, patch)),
    );

  const replies = useSimulatedReplies(handlePatch);

  const startReply = (conversationId: string) => {
    sentRef.current += 1;

    return pendingReply(`message-${sentRef.current}`, replies.start(conversationId));
  };

  const send = (text: string, attachments: ChatAttachment[]) => {
    const assistant = startReply(active.id);
    const user: ChatMessage = {
      id: `${assistant.id}-prompt`,
      role: 'user',
      content: text,
      status: 'done',
      attachments,
    };
    setConversations((current) =>
      updateConversation(current, active.id, (conversation) => ({
        ...conversation,
        title: conversation.messages.length === 0 ? text.slice(0, TITLE_LENGTH) : conversation.title,
        group: 'today',
        messages: [...conversation.messages, user, assistant],
      })),
    );
  };

  const stop = () => {
    replies.stop();
    handlePatch(active.id, { status: 'done' });
  };

  const regenerate = () => {
    const assistant = startReply(active.id);
    setConversations((current) =>
      updateConversation(current, active.id, (conversation) => ({
        ...conversation,
        messages: [...conversation.messages.slice(0, -1), assistant],
      })),
    );
  };

  return { isBusy, send, stop, regenerate };
};
