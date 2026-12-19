'use client';

import * as React from 'react';

import { useT } from '@/lib/demo-locale';
import {
  VoiceRecorder,
  VoiceRecorderBar,
  VoiceRecorderDiscard,
  VoiceRecorderMessage,
  VoiceRecorderPlayback,
  VoiceRecorderTime,
  VoiceRecorderTrigger,
  VoiceRecorderWaveform,
  formatDuration,
} from '@/registry/hirael/bases/radix/components/voice-recorder';

const VoiceRecorderDemo = () => {
  const t = useT();
  const [saved, setSaved] = React.useState<number | null>(null);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <VoiceRecorder maxDuration={60_000} onRecordingComplete={(recording) => setSaved(recording.duration)}>
        <VoiceRecorderBar>
          <VoiceRecorderTrigger
            startLabel={t({ en: 'Start recording', ar: 'بدء التسجيل' })}
            stopLabel={t({ en: 'Stop recording', ar: 'إيقاف التسجيل' })}
          />
          <VoiceRecorderPlayback
            playLabel={t({ en: 'Play recording', ar: 'تشغيل التسجيل' })}
            pauseLabel={t({ en: 'Pause recording', ar: 'إيقاف التشغيل مؤقتًا' })}
          />
          <VoiceRecorderWaveform />
          <VoiceRecorderTime />
          <VoiceRecorderDiscard aria-label={t({ en: 'Discard recording', ar: 'حذف التسجيل' })} />
        </VoiceRecorderBar>
        <VoiceRecorderMessage
          deniedMessage={t({
            en: 'Microphone access was blocked. Allow it in the browser to record.',
            ar: 'تم حظر الوصول إلى الميكروفون. اسمح به في المتصفح للتسجيل.',
          })}
          unsupportedMessage={t({ en: 'This browser can’t record audio.', ar: 'هذا المتصفح لا يدعم تسجيل الصوت.' })}
        />
      </VoiceRecorder>
      <p className="text-xs text-muted-foreground">
        {saved === null
          ? t({ en: 'Up to a minute. Nothing leaves your browser.', ar: 'حتى دقيقة واحدة. لا يغادر شيء متصفحك.' })
          : t({
              en: `Recorded ${formatDuration(saved)}. Play it back or discard it.`,
              ar: `تم تسجيل ${formatDuration(saved)}. شغّله أو احذفه.`,
            })}
      </p>
    </div>
  );
};

export default VoiceRecorderDemo;
