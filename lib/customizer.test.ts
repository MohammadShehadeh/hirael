import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

import { DEFAULT_CONFIG, buildCustomizerCss, normalizeConfig, resolveTokens } from '@/lib/customizer';
import { THEME_BY_NAME } from '@/registry/themes';

// lib/fonts calls next/font, which only runs under Next's compiler. The config falls back to the default font.
vi.mock('@/lib/fonts', () => ({ FONTS: [], FONT_BY_NAME: {} }));

const GLOBALS_CSS = fs.readFileSync(path.join(process.cwd(), 'app/globals.css'), 'utf8');

const cssBlock = (selector: string) => {
  const start = GLOBALS_CSS.indexOf(`\n${selector} {`);

  return GLOBALS_CSS.slice(start, GLOBALS_CSS.indexOf('\n}', start));
};

const cssVar = (block: string, name: string) => block.match(new RegExp(`--${name}: ([^;]+);`))?.[1];

describe('customizer', () => {
  it.each(['light', 'dark'] as const)(
    'should keep app/globals.css equal to the default base color in %s mode',
    (mode) => {
      const block = cssBlock(mode === 'light' ? ':root' : '.dark');
      for (const [name, value] of Object.entries(THEME_BY_NAME[DEFAULT_CONFIG.baseColor].cssVars[mode])) {
        expect({ name, value: cssVar(block, name) }).toEqual({ name, value });
      }
    },
  );

  it('should add no CSS for the default config', () => {
    const tokens = resolveTokens(DEFAULT_CONFIG);
    expect(buildCustomizerCss(tokens, false)).toBe('');
    expect(buildCustomizerCss(tokens, true)).toBe('');
  });

  it('should still override the theme on top of the default base color', () => {
    const tokens = resolveTokens({ ...DEFAULT_CONFIG, theme: 'blue', chartColor: 'blue' });
    expect(tokens.dark.primary).toBe(THEME_BY_NAME.blue.cssVars.dark.primary);
    expect(tokens.dark.background).toBeUndefined();
  });

  it('should fall back to the defaults for a saved preset that no longer exists', () => {
    const saved = JSON.parse('{"baseColor":"hirael","theme":"hirael","chartColor":"hirael"}');
    expect(normalizeConfig(saved)).toEqual(DEFAULT_CONFIG);
  });
});
