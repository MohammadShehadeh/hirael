import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/code-block';
import * as radix from '@/registry/hirael/bases/radix/components/code-block';

const registry = {
  radix,
  base,
};

const SNIPPET = `const total = 1;
const next = total + 1;
export { next };`;

const lineAt = (container: HTMLElement, lineNumber: number) =>
  container.querySelectorAll('[data-slot="code-block-line"]')[lineNumber - 1];

describe.each(Object.entries(registry))('CodeBlock (%s)', (_, { CodeBlock, CodeBlockContent }) => {
  it('should render one line per line of code and ignore a trailing newline', () => {
    const { container } = render(<CodeBlock code={`${SNIPPET}\n`} />);

    expect(container.querySelectorAll('[data-slot="code-block-line"]')).toHaveLength(3);
    expect(lineAt(container, 2)).toHaveTextContent('const next = total + 1;');
  });

  it('should mark lines by number, with a diff mark winning over a highlight', () => {
    const { container } = render(
      <CodeBlock code={SNIPPET} highlightLines={[1, 2]} addedLines={[2]} removedLines={[3]} />,
    );

    expect(lineAt(container, 1)).toHaveAttribute('data-variant', 'highlighted');
    expect(lineAt(container, 2)).toHaveAttribute('data-variant', 'added');
    expect(lineAt(container, 3)).toHaveAttribute('data-variant', 'removed');
  });

  it('should color the code once the grammar has loaded', async () => {
    const { container } = render(<CodeBlock code={SNIPPET} language="ts" />);

    // Loads Shiki's grammar and themes, which takes longer than the default wait on a cold run.
    await expect
      .poll(() => lineAt(container, 1).querySelectorAll('span[style]').length, { timeout: 10_000 })
      .toBeGreaterThan(1);
    expect(lineAt(container, 1)).toHaveTextContent('const total = 1;');
  });

  it('should leave an unlisted language and highlight={false} as plain text', async () => {
    const { container } = render(
      <>
        <CodeBlock code={SNIPPET} language="brainfuck" />
        <CodeBlock code={SNIPPET} language="ts" highlight={false} />
      </>,
    );

    // Long enough for a grammar to have loaded if one were requested.
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(container.querySelector('[data-slot="code-block-line"] span[style]')).toBeNull();
    expect(container.querySelectorAll('[data-slot="code-block-line"]')).toHaveLength(6);
  });

  it('should show the filename, the language and a copy button in the header', () => {
    const { container } = render(<CodeBlock code={SNIPPET} filename="lib/total.ts" language="ts" />);
    const header = container.querySelector('[data-slot="code-block-header"]');

    expect(header).toHaveTextContent('lib/total.ts');
    expect(header?.querySelector('[data-slot="code-block-language"]')).toHaveTextContent('ts');
    expect(header?.querySelector('[data-slot="code-block-copy-button"]')).not.toBeNull();
  });

  it('should float the copy button when there is no header, and drop it when not copyable', () => {
    const { container, rerender } = render(<CodeBlock>pnpm add zod</CodeBlock>);

    expect(container.querySelector('[data-slot="code-block-header"]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();

    rerender(<CodeBlock copyable={false}>pnpm add zod</CodeBlock>);
    expect(screen.queryByRole('button', { name: 'Copy' })).toBeNull();
  });

  it('should number lines by default and stop when showLineNumbers is off', () => {
    const { container, rerender } = render(<CodeBlock code={SNIPPET} />);
    expect(container.querySelector('[data-slot="code-block-content"]')).toHaveAttribute('data-numbered');

    rerender(<CodeBlock code={SNIPPET} showLineNumbers={false} />);
    expect(container.querySelector('[data-slot="code-block-content"]')).not.toHaveAttribute('data-numbered');
  });

  describe('maxHeight', () => {
    const stubOverflow = (scrollHeight: number) => {
      // jsdom lays nothing out, so the clipped height is supplied.
      const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollHeight');
      Object.defineProperty(HTMLElement.prototype, 'scrollHeight', { configurable: true, get: () => scrollHeight });
      globalThis.ResizeObserver ??= class {
        observe() {}
        unobserve() {}
        disconnect() {}
      };

      return () => {
        if (original) Object.defineProperty(HTMLElement.prototype, 'scrollHeight', original);
      };
    };

    it('should clip taller code and toggle it with the expand control', async () => {
      const restore = stubOverflow(400);
      const user = userEvent.setup();
      const { container } = render(<CodeBlock code={SNIPPET} maxHeight={120} />);
      const content = container.querySelector('[data-slot="code-block-content"]');

      expect(content).toHaveAttribute('data-collapsed');
      expect(content).toHaveStyle({ maxHeight: '120px' });

      await user.click(screen.getByRole('button', { name: 'Show more' }));
      expect(content).not.toHaveAttribute('data-collapsed');
      expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute('aria-expanded', 'true');

      restore();
    });

    it('should offer no expand control when the code already fits', () => {
      const restore = stubOverflow(80);
      render(<CodeBlock code={SNIPPET} maxHeight={120} />);

      expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull();

      restore();
    });
  });

  it('should hand the code to custom children through the parts', () => {
    const { container } = render(
      <CodeBlock code={SNIPPET} addedLines={[1]}>
        <CodeBlockContent />
      </CodeBlock>,
    );

    expect(container.querySelector('[data-slot="code-block-header"]')).toBeNull();
    expect(lineAt(container, 1)).toHaveAttribute('data-variant', 'added');
  });
});
