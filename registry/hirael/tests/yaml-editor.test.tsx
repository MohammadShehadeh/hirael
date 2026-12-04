import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/yaml-editor';
import * as radix from '@/registry/hirael/bases/radix/components/yaml-editor';

const registry = {
  radix,
  base,
};

describe.each(Object.entries(registry))('YamlEditor (%s)', (_, { YamlEditor }) => {
  const linesOf = (container: HTMLElement) => [...container.querySelectorAll('[data-slot="yaml-editor-line"]')];

  it('should keep one row per line, including empty and unfinished ones', () => {
    const { container } = render(<YamlEditor value={'a: 1\n\n  - "open\nb:'} />);

    expect(linesOf(container).map((line) => line.textContent)).toEqual(['a: 1', '', '  - "open', 'b:']);
    expect(container.querySelector('[data-slot="yaml-editor-gutter"]')?.children).toHaveLength(4);
  });

  it('should number and draw the empty line a trailing newline opens', () => {
    const { container } = render(<YamlEditor value={'a: 1\n'} />);

    expect(container.querySelector('[data-slot="yaml-editor-gutter"]')?.children).toHaveLength(2);
    expect(linesOf(container).map((line) => line.textContent)).toEqual(['a: 1', '']);
  });

  it('should color the text once the grammar has loaded, without changing it', async () => {
    const { container } = render(<YamlEditor value={'region: eu-west-1 # primary\nreplicas: 3'} />);

    // Loads Shiki's grammar and themes, which takes longer than the default wait on a cold run.
    await expect
      .poll(() => linesOf(container)[0].querySelectorAll('span[style]').length, { timeout: 10_000 })
      .toBeGreaterThan(1);
    expect(linesOf(container).map((line) => line.textContent)).toEqual(['region: eu-west-1 # primary', 'replicas: 3']);
  });

  it('should indent with Tab and hand Tab back after Escape', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(<YamlEditor defaultValue="" onValueChange={onValueChange} />);
    const input = screen.getByRole('textbox', { name: 'YAML editor' });

    await user.click(input);
    await user.keyboard('{Tab}');
    expect(onValueChange).toHaveBeenLastCalledWith('  ');

    await user.keyboard('{Escape}{Tab}');
    expect(input).not.toHaveFocus();
  });
});
