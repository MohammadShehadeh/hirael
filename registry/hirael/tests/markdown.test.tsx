import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/markdown';
import * as radix from '@/registry/hirael/bases/radix/components/markdown';

const registry = { radix, base };

describe.each(Object.entries(registry))('Markdown (%s)', (_, { Markdown, repairMarkdown }) => {
  it('should close a code block the stream left open', () => {
    expect(repairMarkdown('Run this:\n```ts\nconst a = 1;')).toBe('Run this:\n```ts\nconst a = 1;\n```');
  });

  it('should close unfinished bold and inline code', () => {
    expect(repairMarkdown('This is **important')).toBe('This is **important**');
    expect(repairMarkdown('Call `fetch')).toBe('Call `fetch`');
  });

  it('should show the text of a link whose address is still arriving', () => {
    expect(repairMarkdown('See [the guide](https://exa')).toBe('See the guide');
  });

  it('should leave finished Markdown alone', () => {
    const done = '**Bold**, `code` and [a link](https://example.com).\n\n```\nx\n```';
    expect(repairMarkdown(done)).toBe(done);
  });

  it('should render headings, tables and task lists', () => {
    render(<Markdown>{'## Plan\n\n| A | B |\n| - | - |\n| 1 | 2 |\n\n- [x] Done'}</Markdown>);
    expect(screen.getByRole('heading', { name: 'Plan' })).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('should give a code block its language and a copy button', () => {
    render(<Markdown>{'```ts\nconst a = 1;\n```'}</Markdown>);
    expect(screen.getByText('ts')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeInTheDocument();
  });

  it('should mark itself busy while streaming', () => {
    const { container } = render(<Markdown streaming>{'Hello **wor'}</Markdown>);
    expect(container.firstChild).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('strong')).toHaveTextContent('wor');
  });
});
