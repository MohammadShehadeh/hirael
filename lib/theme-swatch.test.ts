import { describe, expect, it } from 'vitest';

import { themeSwatch, type SwatchKind } from '@/lib/theme-swatch';
import { BASE_COLORS } from '@/registry/base-colors';
import { THEMES, THEME_BY_NAME } from '@/registry/themes';

const MODES = ['light', 'dark'] as const;
const KINDS: SwatchKind[] = ['base', 'theme', 'chart'];

const neutral = THEME_BY_NAME.neutral;

describe('themeSwatch', () => {
  it.each(MODES)('should give every theme a concrete %s color for each picker', (mode) => {
    for (const kind of KINDS) {
      for (const theme of kind === 'base' ? BASE_COLORS : THEMES) {
        const swatch = themeSwatch(theme, kind, mode);
        expect(swatch).toMatch(/oklch\(/);
        expect(swatch).not.toMatch(/undefined|var\(/);
      }
    }
  });

  it('should follow the mode, so a gray theme is dark in light mode and light in dark mode', () => {
    expect(themeSwatch(neutral, 'theme', 'light')).toBe(neutral.cssVars.light.primary);
    expect(themeSwatch(neutral, 'theme', 'dark')).toBe(neutral.cssVars.dark.primary);
  });

  it('should show the whole chart ramp rather than its palest step', () => {
    const swatch = themeSwatch(neutral, 'chart', 'dark');
    for (const step of [1, 2, 3, 4, 5]) expect(swatch).toContain(neutral.cssVars.dark[`chart-${step}`]);
  });
});
