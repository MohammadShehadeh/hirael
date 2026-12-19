'use client';

import * as React from 'react';
import { Mic, Pause, Play, Square, Trash2 } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

export type VoiceRecorderStatus = 'idle' | 'requesting' | 'recording' | 'recorded' | 'denied' | 'unsupported';

export interface VoiceRecording {
  blob: Blob;
  url: string;
  /** Length in milliseconds. */
  duration: number;
}

const BARS = 40;
const SAMPLE_MS = 80;

/** Squeezes every level captured during a recording into `bars` columns, keeping each column's peak. */
export const downsampleLevels = (levels: number[], bars = BARS) => {
  if (levels.length <= bars) return [...levels, ...Array<number>(bars - levels.length).fill(0)];
  const size = levels.length / bars;

  return Array.from({ length: bars }, (_, index) =>
    Math.max(...levels.slice(Math.floor(index * size), Math.floor((index + 1) * size))),
  );
};

export const formatDuration = (milliseconds: number) => {
  const seconds = Math.floor(milliseconds / 1000);

  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

interface Session {
  stream: MediaStream;
  recorder: MediaRecorder;
  context: AudioContext;
  frame: number;
  startedAt: number;
}

const releaseSession = (session: Session) => {
  cancelAnimationFrame(session.frame);
  session.stream.getTracks().forEach((track) => track.stop());
  void session.context.close();
};

const isRecordingSupported = () =>
  typeof navigator !== 'undefined' &&
  Boolean(navigator.mediaDevices?.getUserMedia) &&
  typeof MediaRecorder !== 'undefined';

// Speech sits low on the RMS scale, so it's lifted to fill the bars.
const LEVEL_GAIN = 4;

const readLevel = (analyser: AnalyserNode, samples: Uint8Array<ArrayBuffer>) => {
  analyser.getByteTimeDomainData(samples);
  const sum = samples.reduce((total, sample) => total + ((sample - 128) / 128) ** 2, 0);

  return Math.min(1, Math.sqrt(sum / samples.length) * LEVEL_GAIN);
};

interface SessionHandlers {
  onLevel: (level: number, elapsed: number) => void;
  onStop: (blob: Blob, duration: number) => void;
}

/** Starts recording the stream and samples its level every `SAMPLE_MS` until the recorder stops. */
const openSession = (stream: MediaStream, { onLevel, onStop }: SessionHandlers): Session => {
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Uint8Array(analyser.fftSize);
  const recorder = new MediaRecorder(stream);
  const chunks: Blob[] = [];
  const session: Session = { stream, recorder, context, frame: 0, startedAt: performance.now() };

  recorder.ondataavailable = (event) => chunks.push(event.data);
  recorder.onstop = () =>
    onStop(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }), performance.now() - session.startedAt);

  let lastSample = 0;
  const tick = (now: number) => {
    if (now - lastSample >= SAMPLE_MS) {
      lastSample = now;
      onLevel(readLevel(analyser, samples), now - session.startedAt);
    }
    session.frame = requestAnimationFrame(tick);
  };
  session.frame = requestAnimationFrame(tick);
  recorder.start();

  return session;
};

const silentLevels = () => Array<number>(BARS).fill(0);

/** The live recording session, closed if the component unmounts mid-take. */
const useSession = () => {
  const sessionRef = React.useRef<Session | null>(null);

  React.useEffect(
    () => () => {
      if (sessionRef.current) closeSession(sessionRef.current);
    },
    [],
  );

  const stop = () => {
    const session = sessionRef.current;
    if (session && session.recorder.state !== 'inactive') session.recorder.stop();
  };

  return { sessionRef, stop };
};

interface UseVoiceRecorderOptions {
  /** Stops on its own after this many milliseconds. */
  maxDuration?: number;
  onRecordingComplete?: (recording: VoiceRecording) => void;
}

/** Microphone recording with live input levels, for building your own recorder UI. */
/** The microphone stream, or the status that explains why there isn't one. */
const requestMicrophone = async (): Promise<MediaStream | 'unsupported' | 'denied'> => {
  if (!isRecordingSupported()) return 'unsupported';

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);

  return stream ?? 'denied';
};

// Unmounting mid-recording must not fire onstop, which would set state on an unmounted component.
const closeSession = (session: Session) => {
  session.recorder.onstop = null;
  if (session.recorder.state !== 'inactive') session.recorder.stop();
  releaseSession(session);
};

/** Holds the last recording and revokes its object URL whenever it's replaced. */
const useRecording = () => {
  const [recording, setRecording] = React.useState<VoiceRecording | null>(null);

  const replaceRecording = (next: VoiceRecording | null) => {
    if (recording) URL.revokeObjectURL(recording.url);
    setRecording(next);
  };

  return [recording, replaceRecording] as const;
};

/** The live waveform while recording, settling into the whole take's shape when it ends. */
const useWaveform = () => {
  const [levels, setLevels] = React.useState(silentLevels);
  const [elapsed, setElapsed] = React.useState(0);
  const historyRef = React.useRef<number[]>([]);

  const record = (level: number, time: number) => {
    historyRef.current = [...historyRef.current, level];
    setLevels((current) => [...current.slice(1), level]);
    setElapsed(time);
  };

  const settle = (duration: number) => {
    setLevels(downsampleLevels(historyRef.current));
    setElapsed(duration);
  };

  const reset = () => {
    historyRef.current = [];
    setLevels(silentLevels());
    setElapsed(0);
  };

  return { levels, elapsed, record, settle, reset };
};

export const useVoiceRecorder = ({ maxDuration = 120_000, onRecordingComplete }: UseVoiceRecorderOptions = {}) => {
  const [status, setStatus] = React.useState<VoiceRecorderStatus>('idle');
  const [recording, replaceRecording] = useRecording();
  const waveform = useWaveform();
  const { sessionRef, stop } = useSession();
  const onCompleteRef = React.useRef(onRecordingComplete);

  React.useLayoutEffect(() => {
    onCompleteRef.current = onRecordingComplete;
  });

  const handleLevel = (level: number, time: number) => {
    waveform.record(level, time);
    if (time >= maxDuration) stop();
  };

  const handleStop = (blob: Blob, duration: number) => {
    if (sessionRef.current) releaseSession(sessionRef.current);
    sessionRef.current = null;

    const result = { blob, url: URL.createObjectURL(blob), duration };
    replaceRecording(result);
    waveform.settle(duration);
    setStatus('recorded');
    onCompleteRef.current?.(result);
  };

  const start = async () => {
    setStatus('requesting');
    const stream = await requestMicrophone();
    if (typeof stream === 'string') {
      setStatus(stream);

      return;
    }

    replaceRecording(null);
    waveform.reset();
    sessionRef.current = openSession(stream, { onLevel: handleLevel, onStop: handleStop });
    setStatus('recording');
  };

  const discard = () => {
    replaceRecording(null);
    waveform.reset();
    setStatus('idle');
  };

  return { status, levels: waveform.levels, elapsed: waveform.elapsed, recording, start, stop, discard };
};

type VoiceRecorderContextValue = ReturnType<typeof useVoiceRecorder>;

const VoiceRecorderContext = React.createContext<VoiceRecorderContextValue | null>(null);

const useVoiceRecorderContext = () => {
  const ctx = React.useContext(VoiceRecorderContext);
  if (!ctx) throw new Error('VoiceRecorder parts must be used inside <VoiceRecorder>');

  return ctx;
};

export interface VoiceRecorderProps extends React.ComponentProps<'div'>, UseVoiceRecorderOptions {}

const VoiceRecorder = ({ maxDuration, onRecordingComplete, className, ...props }: VoiceRecorderProps) => {
  const recorder = useVoiceRecorder({ maxDuration, onRecordingComplete });

  return (
    <VoiceRecorderContext.Provider value={recorder}>
      <div
        data-slot="voice-recorder"
        data-status={recorder.status}
        className={cn('flex flex-col gap-2', className)}
        {...props}
      />
    </VoiceRecorderContext.Provider>
  );
};

const VoiceRecorderBar = ({ className, ...props }: React.ComponentProps<'div'>) => {
  return (
    <div
      data-slot="voice-recorder-bar"
      className={cn(
        'flex items-center gap-3 rounded-full border border-border bg-card py-1.5 ps-1.5 pe-3 text-card-foreground',
        className,
      )}
      {...props}
    />
  );
};

export interface VoiceRecorderTriggerProps extends React.ComponentProps<typeof Button> {
  startLabel?: string;
  stopLabel?: string;
}

const VoiceRecorderTrigger = ({
  startLabel = 'Start recording',
  stopLabel = 'Stop recording',
  className,
  ...props
}: VoiceRecorderTriggerProps) => {
  const { status, start, stop } = useVoiceRecorderContext();
  const isRecording = status === 'recording';
  if (status === 'recorded') return null;

  return (
    <Button
      type="button"
      size="icon"
      variant={isRecording ? 'destructive' : 'default'}
      data-slot="voice-recorder-trigger"
      aria-label={isRecording ? stopLabel : startLabel}
      disabled={status === 'requesting'}
      onClick={isRecording ? stop : () => void start()}
      className={cn('shrink-0 rounded-full', className)}
      {...props}
    >
      {isRecording ? <Square className="fill-current" /> : <Mic />}
    </Button>
  );
};

export interface VoiceRecorderPlaybackProps extends React.ComponentProps<typeof Button> {
  playLabel?: string;
  pauseLabel?: string;
}

const VoiceRecorderPlayback = ({
  playLabel = 'Play recording',
  pauseLabel = 'Pause recording',
  className,
  ...props
}: VoiceRecorderPlaybackProps) => {
  const { recording } = useVoiceRecorderContext();
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  if (!recording) return null;

  return (
    <>
      <audio ref={audioRef} src={recording.url} onPause={() => setIsPlaying(false)} onPlay={() => setIsPlaying(true)} />
      <Button
        type="button"
        size="icon"
        variant="secondary"
        data-slot="voice-recorder-playback"
        aria-label={isPlaying ? pauseLabel : playLabel}
        onClick={() => (isPlaying ? audioRef.current?.pause() : void audioRef.current?.play())}
        className={cn('shrink-0 rounded-full', className)}
        {...props}
      >
        {isPlaying ? <Pause className="fill-current" /> : <Play className="fill-current" />}
      </Button>
    </>
  );
};

const WAVE_TONE: Record<VoiceRecorderStatus, string> = {
  idle: 'bg-muted-foreground/30',
  requesting: 'bg-muted-foreground/30',
  recording: 'bg-destructive',
  recorded: 'bg-foreground',
  denied: 'bg-muted-foreground/30',
  unsupported: 'bg-muted-foreground/30',
};

const VoiceRecorderWaveform = ({ className, ...props }: React.ComponentProps<'div'>) => {
  const { levels, status } = useVoiceRecorderContext();

  return (
    <div
      aria-hidden
      data-slot="voice-recorder-waveform"
      className={cn('flex h-8 min-w-0 flex-1 items-center gap-0.5', className)}
      {...props}
    >
      {levels.map((level, index) => (
        <span
          key={index}
          className={cn('w-full min-w-0.5 flex-1 rounded-full transition-[height] duration-75', WAVE_TONE[status])}
          style={{ height: `${Math.max(8, level * 100)}%` }}
        />
      ))}
    </div>
  );
};

const VoiceRecorderTime = ({ className, ...props }: React.ComponentProps<'span'>) => {
  const { elapsed } = useVoiceRecorderContext();

  return (
    <span
      data-slot="voice-recorder-time"
      className={cn('shrink-0 text-xs text-muted-foreground tabular-nums', className)}
      {...props}
    >
      {formatDuration(elapsed)}
    </span>
  );
};

const VoiceRecorderDiscard = ({
  children,
  className,
  'aria-label': ariaLabel = 'Discard recording',
  ...props
}: React.ComponentProps<typeof Button>) => {
  const { status, discard } = useVoiceRecorderContext();
  if (status !== 'recorded') return null;

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      data-slot="voice-recorder-discard"
      aria-label={ariaLabel}
      onClick={discard}
      className={cn('shrink-0', className)}
      {...props}
    >
      {children ?? <Trash2 />}
    </Button>
  );
};

export interface VoiceRecorderMessageProps extends React.ComponentProps<'p'> {
  deniedMessage?: string;
  unsupportedMessage?: string;
}

/** Explains why recording can't start; renders nothing otherwise. */
const VoiceRecorderMessage = ({
  deniedMessage = 'Microphone access was blocked. Allow it in the browser to record.',
  unsupportedMessage = 'This browser can’t record audio.',
  className,
  ...props
}: VoiceRecorderMessageProps) => {
  const { status } = useVoiceRecorderContext();
  if (status !== 'denied' && status !== 'unsupported') return null;

  return (
    <p data-slot="voice-recorder-message" role="alert" className={cn('text-xs text-destructive', className)} {...props}>
      {status === 'denied' ? deniedMessage : unsupportedMessage}
    </p>
  );
};

export {
  VoiceRecorder,
  VoiceRecorderBar,
  VoiceRecorderDiscard,
  VoiceRecorderMessage,
  VoiceRecorderPlayback,
  VoiceRecorderTime,
  VoiceRecorderTrigger,
  VoiceRecorderWaveform,
};
