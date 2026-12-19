'use client';

import * as React from 'react';
import { ArrowUp, Mic, Paperclip, Square, X } from 'lucide-react';

import { FileCard } from '@/registry/hirael/bases/radix/components/file-card';
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorTrigger,
} from '@/registry/hirael/bases/radix/components/model-selector';
import {
  formatDuration,
  VoiceRecorder,
  VoiceRecorderBar,
  VoiceRecorderMessage,
  VoiceRecorderTime,
  VoiceRecorderTrigger,
  VoiceRecorderWaveform,
  type VoiceRecording,
} from '@/registry/hirael/bases/radix/components/voice-recorder';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

import { MODELS, type ChatAttachment } from './data';

const MAX_ATTACHMENTS = 5;

interface AttachmentListProps {
  attachments: ChatAttachment[];
  onRemove: (id: string) => void;
}

const AttachmentList = ({ attachments, onRemove }: AttachmentListProps) => (
  <ul aria-label="Attachments" className="flex flex-wrap gap-2 px-1 pt-1">
    {attachments.map((attachment) => (
      <li key={attachment.id}>
        <FileCard
          name={attachment.name}
          size={attachment.size}
          type={attachment.type}
          actions={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${attachment.name}`}
              onClick={() => onRemove(attachment.id)}
            >
              <X />
            </Button>
          }
        />
      </li>
    ))}
  </ul>
);

interface VoiceNoteProps {
  onRecorded: (recording: VoiceRecording) => void;
  onCancel: () => void;
}

const VoiceNote = ({ onRecorded, onCancel }: VoiceNoteProps) => (
  <VoiceRecorder maxDuration={60_000} onRecordingComplete={onRecorded}>
    <VoiceRecorderBar>
      <VoiceRecorderTrigger startLabel="Start voice note" stopLabel="Finish voice note" />
      <VoiceRecorderWaveform />
      <VoiceRecorderTime />
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Cancel voice note" onClick={onCancel}>
        <X />
      </Button>
    </VoiceRecorderBar>
    <VoiceRecorderMessage />
  </VoiceRecorder>
);

/** Attached files and voice notes waiting to be sent with the next message. */
const useAttachments = () => {
  const [attachments, setAttachments] = React.useState<ChatAttachment[]>([]);
  const addedRef = React.useRef(0);

  const add = (files: Pick<ChatAttachment, 'name' | 'size' | 'type'>[]) =>
    setAttachments((current) =>
      [
        ...current,
        ...files.map((file) => {
          addedRef.current += 1;

          return { ...file, id: `attachment-${addedRef.current}` };
        }),
      ].slice(0, MAX_ATTACHMENTS),
    );

  const remove = (id: string) => setAttachments((current) => current.filter((item) => item.id !== id));

  return { attachments, add, remove, clear: () => setAttachments([]) };
};

interface AttachButtonProps {
  onFiles: (files: Pick<ChatAttachment, 'name' | 'size' | 'type'>[]) => void;
}

const AttachButton = ({ onFiles }: AttachButtonProps) => {
  const inputRef = React.useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? [], ({ name, size, type }) => ({ name, size, type })));
          event.target.value = '';
        }}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Attach files"
        onClick={() => inputRef.current?.click()}
      >
        <Paperclip />
      </Button>
    </>
  );
};

interface SendButtonProps {
  isBusy: boolean;
  isEmpty: boolean;
  onStop: () => void;
}

const SendButton = ({ isBusy, isEmpty, onStop }: SendButtonProps) => {
  if (isBusy) {
    return (
      <Button type="button" size="icon-sm" aria-label="Stop" onClick={onStop}>
        <Square className="fill-current" />
      </Button>
    );
  }

  return (
    <Button type="submit" size="icon-sm" aria-label="Send" disabled={isEmpty}>
      <ArrowUp />
    </Button>
  );
};

interface MessageFieldProps {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
}

// Enter sends and Shift+Enter adds a line; an IME still composing a character keeps Enter for itself.
const MessageField = ({ value, onValueChange, onSubmit }: MessageFieldProps) => (
  <textarea
    rows={2}
    value={value}
    onChange={(event) => onValueChange(event.target.value)}
    onKeyDown={(event) => {
      if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
      event.preventDefault();
      onSubmit();
    }}
    placeholder="Ask anything"
    aria-label="Message"
    className="[field-sizing:content] max-h-48 min-h-12 w-full resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted-foreground"
  />
);

interface ComposerProps {
  model: string;
  onModelChange: (model: string) => void;
  isBusy: boolean;
  onSend: (text: string, attachments: ChatAttachment[]) => void;
  onStop: () => void;
}

export const Composer = ({ model, onModelChange, isBusy, onSend, onStop }: ComposerProps) => {
  const [text, setText] = React.useState('');
  const [isRecording, setIsRecording] = React.useState(false);
  const files = useAttachments();
  const isEmpty = !text.trim() && files.attachments.length === 0;

  const handleSend = () => {
    if (isEmpty || isBusy) return;

    onSend(text.trim(), files.attachments);
    setText('');
    files.clear();
  };

  const handleRecorded = (recording: VoiceRecording) => {
    const name = `Voice note, ${formatDuration(recording.duration)}.webm`;
    files.add([{ name, size: recording.blob.size, type: 'audio/webm' }]);
    setIsRecording(false);
  };

  return (
    <form
      data-slot="chat-app-composer"
      onSubmit={(event) => {
        event.preventDefault();
        handleSend();
      }}
      className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-2 text-card-foreground shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50"
    >
      {files.attachments.length > 0 && <AttachmentList attachments={files.attachments} onRemove={files.remove} />}
      {isRecording && <VoiceNote onRecorded={handleRecorded} onCancel={() => setIsRecording(false)} />}
      <MessageField value={text} onValueChange={setText} onSubmit={handleSend} />
      <div className="flex items-center gap-1">
        <AttachButton onFiles={files.add} />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Record a voice note"
          aria-pressed={isRecording}
          onClick={() => setIsRecording(!isRecording)}
        >
          <Mic />
        </Button>
        <ModelSelector models={MODELS} value={model} onValueChange={onModelChange}>
          <ModelSelectorTrigger />
          <ModelSelectorContent />
        </ModelSelector>
        <div className="ms-auto">
          <SendButton isBusy={isBusy} isEmpty={isEmpty} onStop={onStop} />
        </div>
      </div>
    </form>
  );
};
