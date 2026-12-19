import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { SHOT_THEMES, needsOgShot, ogShotPath } from '@/lib/og-shots';
import { REGISTRY } from '@/registry/hirael/registry-meta';

describe('og shots', () => {
  it.each(SHOT_THEMES)('should have a %s screenshot for every block and template', (theme) => {
    const missing = REGISTRY.filter(needsOgShot)
      .filter((entry) => !existsSync(ogShotPath(entry.name, theme)))
      .map((entry) => entry.name);

    expect(missing, 'Run `pnpm build && pnpm og:shots --items=<names>` and commit the images').toEqual([]);
  });
});
