'use client';

import { RotateCcw, ThumbsDown, ThumbsUp } from 'lucide-react';

import { cn } from '@/lib/utils';
import { CopyButton } from '@/registry/hirael/bases/radix/components/copy-button';
import { FileCard } from '@/registry/hirael/bases/radix/components/file-card';
import { Markdown } from '@/registry/hirael/bases/radix/components/markdown';
import { Reasoning, ReasoningContent, ReasoningTrigger } from '@/registry/hirael/bases/radix/components/reasoning';
import { Sources } from '@/registry/hirael/bases/radix/components/sources';
import { TextShimmer } from '@/registry/hirael/bases/radix/components/text-shimmer';
import { ToolCall } from '@/registry/hirael/bases/radix/components/tool-call';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

import type { ChatMessage, Feedback } from './data';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-2 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

interface UserMessageProps {
  message: ChatMessage;
}

const UserMessage = ({ message }: UserMessageProps) => (
  <div data-slot="chat-app-message" data-role="user" className={cn(ENTER, 'flex flex-col items-end gap-2')}>
    {message.attachments && message.attachments.length > 0 && (
      <div className="flex max-w-[85%] flex-wrap justify-end gap-2">
        {message.attachments.map((attachment) => (
          <FileCard key={attachment.id} name={attachment.name} size={attachment.size} type={attachment.type} />
        ))}
      </div>
    )}
    {message.content && (
      <p className="max-w-[85%] rounded-2xl bg-muted px-4 py-2.5 text-sm whitespace-pre-wrap">{message.content}</p>
    )}
  </div>
);

interface MessageActionsProps {
  message: ChatMessage;
  isLast: boolean;
  onRegenerate: () => void;
  onRate: (messageId: string, feedback: Feedback) => void;
}

const MessageActions = ({ message, isLast, onRegenerate, onRate }: MessageActionsProps) => (
  <div
    className={cn(
      'flex items-center gap-1 transition-opacity',
      !isLast && 'opacity-0 group-focus-within/message:opacity-100 group-hover/message:opacity-100',
    )}
  >
    <CopyButton value={message.content} label="Copy answer" />
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label="Good answer"
      aria-pressed={message.feedback === 'up'}
      onClick={() => onRate(message.id, 'up')}
    >
      <ThumbsUp className={cn(message.feedback === 'up' && 'fill-current')} />
    </Button>
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label="Bad answer"
      aria-pressed={message.feedback === 'down'}
      onClick={() => onRate(message.id, 'down')}
    >
      <ThumbsDown className={cn(message.feedback === 'down' && 'fill-current')} />
    </Button>
    {isLast && (
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Regenerate" onClick={onRegenerate}>
        <RotateCcw />
      </Button>
    )}
    {message.feedback && <span className="ms-1 text-xs text-muted-foreground">Thanks for the feedback</span>}
  </div>
);

const AssistantMessage = (props: MessageActionsProps) => {
  const { message } = props;
  const isThinking = message.status === 'thinking';
  const isDone = message.status === 'done';

  return (
    <div data-slot="chat-app-message" data-role="assistant" className={cn(ENTER, 'group/message flex flex-col gap-3')}>
      {message.reasoning !== undefined && (
        <Reasoning streaming={isThinking} duration={isThinking ? undefined : message.thoughtFor}>
          <ReasoningTrigger />
          <ReasoningContent>{message.reasoning}</ReasoningContent>
        </Reasoning>
      )}
      {message.toolCall && !isThinking && (
        <ToolCall
          name={message.toolCall.name}
          status="done"
          input={message.toolCall.input}
          output={message.toolCall.output}
          durationMs={message.toolCall.durationMs}
        />
      )}
      {isThinking && message.reasoning === undefined && (
        <span className="text-sm">
          <TextShimmer>Thinking</TextShimmer>
        </span>
      )}
      {message.content && <Markdown streaming={message.status === 'streaming'}>{message.content}</Markdown>}
      {isDone && message.sources && message.sources.length > 0 && <Sources sources={message.sources} />}
      {isDone && message.content && <MessageActions {...props} />}
    </div>
  );
};

export const Message = (props: MessageActionsProps) => {
  if (props.message.role === 'user') return <UserMessage message={props.message} />;

  return <AssistantMessage {...props} />;
};
