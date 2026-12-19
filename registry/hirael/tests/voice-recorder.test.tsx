import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/voice-recorder';
import * as radix from '@/registry/hirael/bases/radix/components/voice-recorder';

const registry = { radix, base };

afterEach(() => {
  vi.unstubAllGlobals();
});

describe.each(Object.entries(registry))(
  'VoiceRecorder (%s)',
  (
    _,
    { VoiceRecorder, VoiceRecorderBar, VoiceRecorderMessage, VoiceRecorderTrigger, downsampleLevels, formatDuration },
  ) => {
    const ui = () => (
      <VoiceRecorder>
        <VoiceRecorderBar>
          <VoiceRecorderTrigger />
        </VoiceRecorderBar>
        <VoiceRecorderMessage />
      </VoiceRecorder>
    );

    it('should keep the peak of each column when squeezing levels', () => {
      expect(downsampleLevels([0.1, 0.9, 0.2, 0.4], 2)).toEqual([0.9, 0.4]);
      expect(downsampleLevels([0.5], 3)).toEqual([0.5, 0, 0]);
    });

    it('should format durations as minutes and seconds', () => {
      expect(formatDuration(65_400)).toBe('1:05');
    });

    it('should explain when the browser cannot record', async () => {
      const user = userEvent.setup();
      vi.stubGlobal('MediaRecorder', undefined);
      render(ui());
      await user.click(screen.getByRole('button', { name: 'Start recording' }));
      expect(screen.getByRole('alert')).toHaveTextContent('can’t record audio');
    });

    it('should explain when microphone access is blocked', async () => {
      const user = userEvent.setup();
      vi.stubGlobal('MediaRecorder', class {});
      vi.stubGlobal('navigator', {
        mediaDevices: { getUserMedia: () => Promise.reject(new DOMException('blocked', 'NotAllowedError')) },
      });
      render(ui());
      await user.click(screen.getByRole('button', { name: 'Start recording' }));
      expect(await screen.findByRole('alert')).toHaveTextContent('Microphone access was blocked');
    });
  },
);
