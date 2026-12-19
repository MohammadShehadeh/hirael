'use client';

import * as React from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { cn } from '@/lib/utils';
import { CopyButton } from '@/registry/hirael/bases/radix/components/copy-button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/registry/hirael/bases/radix/ui/table';

const count = (text: string, token: string) => text.split(token).length - 1;

/**
 * Closes syntax a stream has opened but not finished yet, so a half-written code block or bold run renders as
 * one instead of spilling raw markers into the text. Safe on complete Markdown: it changes nothing there.
 */
export const repairMarkdown = (text: string) => {
  let repaired = text;
  if (count(repaired, '```') % 2 === 1) return `${repaired}\n\`\`\``;
  const outsideFences = repaired.replace(/```[\s\S]*?```/g, '');
  if (count(outsideFences, '`') % 2 === 1) repaired += '`';
  if (count(outsideFences, '**') % 2 === 1) repaired += '**';
  // A link cut off mid-URL would show as raw brackets until the closing parenthesis arrives.
  repaired = repaired.replace(/\[([^\]]*)\]\([^)]*$/, '$1');

  return repaired;
};

interface CodeBlockProps {
  className?: string;
  children?: React.ReactNode;
}

const CodeBlock = ({ className, children }: CodeBlockProps) => {
  const language = /language-([\w-]+)/.exec(className ?? '')?.[1];
  const code = String(children ?? '').replace(/\n$/, '');

  return (
    <figure
      data-slot="markdown-code-block"
      className="my-4 overflow-hidden rounded-lg border border-border bg-muted/40 first:mt-0 last:mb-0"
    >
      <figcaption className="flex items-center justify-between gap-2 border-b border-border py-1 ps-3 pe-1 text-xs text-muted-foreground">
        <span>{language ?? 'text'}</span>
        <CopyButton value={code} size="sm" aria-label="Copy code" />
      </figcaption>
      <pre dir="ltr" className="overflow-x-auto p-3 font-mono text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
    </figure>
  );
};

const COMPONENTS: Components = {
  h1: ({ node: _node, className, ...props }) => (
    <h1 className={cn('mt-6 mb-3 text-xl font-semibold tracking-tight first:mt-0', className)} {...props} />
  ),
  h2: ({ node: _node, className, ...props }) => (
    <h2 className={cn('mt-6 mb-2 text-lg font-semibold tracking-tight first:mt-0', className)} {...props} />
  ),
  h3: ({ node: _node, className, ...props }) => (
    <h3 className={cn('mt-5 mb-2 text-base font-semibold first:mt-0', className)} {...props} />
  ),
  h4: ({ node: _node, className, ...props }) => (
    <h4 className={cn('mt-4 mb-2 text-sm font-semibold first:mt-0', className)} {...props} />
  ),
  p: ({ node: _node, className, ...props }) => (
    <p className={cn('my-3 leading-relaxed first:mt-0 last:mb-0', className)} {...props} />
  ),
  a: ({ node: _node, className, href, ...props }) => (
    <a
      href={href}
      target={href?.startsWith('#') ? undefined : '_blank'}
      rel="noreferrer"
      className={cn('font-medium underline underline-offset-4 hover:text-primary', className)}
      {...props}
    />
  ),
  ul: ({ node: _node, className, ...props }) => (
    <ul
      className={cn(
        'my-3 list-disc space-y-1 ps-5 marker:text-muted-foreground first:mt-0 last:mb-0 has-[input]:list-none has-[input]:ps-0',
        className,
      )}
      {...props}
    />
  ),
  ol: ({ node: _node, className, ...props }) => (
    <ol
      className={cn('my-3 list-decimal space-y-1 ps-5 marker:text-muted-foreground first:mt-0 last:mb-0', className)}
      {...props}
    />
  ),
  li: ({ node: _node, className, ...props }) => (
    <li className={cn('leading-relaxed [&>input]:me-2 [&>input]:align-middle', className)} {...props} />
  ),
  blockquote: ({ node: _node, className, ...props }) => (
    <blockquote
      className={cn('my-3 border-s-2 border-border ps-4 text-muted-foreground first:mt-0 last:mb-0', className)}
      {...props}
    />
  ),
  hr: ({ node: _node, className, ...props }) => <hr className={cn('my-6 border-border', className)} {...props} />,
  pre: ({ children }) => <>{children}</>,
  code: ({ node: _node, className, children, ...props }) => {
    const isBlock = /language-/.test(className ?? '') || String(children ?? '').includes('\n');
    if (isBlock) return <CodeBlock className={className}>{children}</CodeBlock>;

    return (
      <code
        className={cn('rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground', className)}
        {...props}
      >
        {children}
      </code>
    );
  },
  table: ({ node: _node, ...props }) => (
    <div className="my-4 overflow-hidden rounded-lg border border-border first:mt-0 last:mb-0">
      <Table {...props} />
    </div>
  ),
  thead: ({ node: _node, ...props }) => <TableHeader {...props} />,
  tbody: ({ node: _node, ...props }) => <TableBody {...props} />,
  tr: ({ node: _node, ...props }) => <TableRow {...props} />,
  th: ({ node: _node, className, ...props }) => <TableHead className={cn('text-start', className)} {...props} />,
  td: ({ node: _node, ...props }) => <TableCell {...props} />,
  img: ({ node: _node, className, alt, ...props }) => (
    // eslint-disable-next-line @next/next/no-img-element -- Markdown images come from anywhere, not a known loader
    <img alt={alt ?? ''} className={cn('my-4 max-w-full rounded-lg border border-border', className)} {...props} />
  ),
};

export interface MarkdownProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  /** The Markdown source. GitHub extras work: tables, task lists, strikethrough and bare links. */
  children: string;
  /** Text is still arriving: unfinished syntax is closed for display and a caret follows the last block. */
  streaming?: boolean;
  /** Overrides for single elements, merged over the built-in ones. */
  components?: Components;
}

const Markdown = ({ children, streaming = false, components, className, ...props }: MarkdownProps) => {
  return (
    <div
      data-slot="markdown"
      data-streaming={streaming || undefined}
      aria-busy={streaming || undefined}
      className={cn(
        'text-sm [overflow-wrap:anywhere] text-foreground',
        streaming &&
          "[&>*:last-child]:after:ms-0.5 [&>*:last-child]:after:inline-block [&>*:last-child]:after:h-[1.1em] [&>*:last-child]:after:w-1.5 [&>*:last-child]:after:animate-pulse [&>*:last-child]:after:rounded-[1px] [&>*:last-child]:after:bg-foreground [&>*:last-child]:after:align-text-bottom [&>*:last-child]:after:content-[''] motion-reduce:[&>*:last-child]:after:animate-none",
        className,
      )}
      {...props}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ ...COMPONENTS, ...components }}>
        {streaming ? repairMarkdown(children) : children}
      </ReactMarkdown>
    </div>
  );
};

export { Markdown };
