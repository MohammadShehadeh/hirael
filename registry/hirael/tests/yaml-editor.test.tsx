import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/yaml-editor';
import * as radix from '@/registry/hirael/bases/radix/components/yaml-editor';

const registry = {
  radix,
  base,
};

describe.each(Object.entries(registry))('YamlEditor (%s)', (_, { YamlEditor }) => {
  const linesOf = (value: string) => {
    const { container } = render(<YamlEditor value={value} />);
    const highlight = container.querySelector('[data-slot="yaml-editor-highlight"]');

    return [...(highlight?.children ?? [])];
  };

  const classOf = (value: string, text: string) => {
    const spans = linesOf(value).flatMap((line) => [...line.querySelectorAll('span')]);

    return spans.find((span) => span.textContent === text)?.className;
  };

  it('should colour keys, strings, literals, punctuation and comments from theme tokens', () => {
    const value = 'name: "api" # service\nreplicas: 3\nenabled: true\nowner: ~\n- item';

    expect(classOf(value, 'name')).toContain('text-info');
    expect(classOf(value, ' "api"')).toContain('text-success');
    expect(classOf(value, ' # service')).toContain('text-muted-foreground');
    expect(classOf(value, ' 3')).toContain('text-warning');
    expect(classOf(value, ' true')).toContain('text-warning');
    expect(classOf(value, ' ~')).toContain('text-warning');
    expect(classOf(value, ':')).toContain('text-muted-foreground');
    expect(classOf(value, '- ')).toContain('text-muted-foreground');
  });

  it('should keep a plain value with hyphens, colons and digits as one scalar', () => {
    expect(classOf('region: eu-west-1', ' eu-west-1')).toContain('text-foreground');
    expect(classOf('image: nginx:1.25', ' nginx:1.25')).toContain('text-foreground');
  });

  it('should start a comment only at a # that follows whitespace', () => {
    const value = 'url: https://hirael.com/docs#install\nport: 80 #default';

    expect(classOf(value, ' https://hirael.com/docs#install')).toContain('text-foreground');
    expect(classOf(value, ' #default')).toContain('italic');
  });

  it('should keep one row per line, including empty and unfinished ones', () => {
    const value = 'a: 1\n\n  - "open\nb:';
    const { container } = render(<YamlEditor value={value} />);
    const lines = [...(container.querySelector('[data-slot="yaml-editor-highlight"]')?.children ?? [])];

    expect(lines.map((line) => line.textContent)).toEqual(['a: 1', '​', '  - "open', 'b:']);
    expect(container.querySelector('[data-slot="yaml-editor-gutter"]')?.children).toHaveLength(4);
  });
});
