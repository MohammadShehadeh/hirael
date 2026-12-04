'use client';

import * as React from 'react';
import { ChevronDown, ChevronUp, FileCode } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import * as CodeBlockPrimitive from '@/registry/hirael/bases/radix/ui/code-block';
import { useHighlightedCode } from '@/registry/hirael/hooks/use-highlighted-code';

interface CodeBlockContextValue {
  code: string;
  language?: string;
  filename?: string;
  highlight: boolean;
  showLineNumbers: boolean;
  highlightLines: number[];
  addedLines: number[];
  removedLines: number[];
  wrap: boolean;
  maxHeight?: number;
  copyable: boolean;
}

const NO_LINES: number[] = [];
// The highlighter leaves a language it doesn't list as plain text.
const PLAIN_TEXT = 'text';

const CodeBlockContext = React.createContext<CodeBlockContextValue | null>(null);

const useCodeBlock = () => {
  const context = React.useContext(CodeBlockContext);
  if (!context) {
    throw new Error('useCodeBlock must be used within a <CodeBlock />');
  }

  return context;
};

const CodeBlockHeader = ({ children, ...props }: React.ComponentProps<typeof CodeBlockPrimitive.CodeBlockHeader>) => {
  const { code, language, filename, copyable } = useCodeBlock();

  return (
    <CodeBlockPrimitive.CodeBlockHeader {...props}>
      {children ?? (
        <>
          {filename && (
            <CodeBlockPrimitive.CodeBlockTitle>
              <FileCode />
              {filename}
            </CodeBlockPrimitive.CodeBlockTitle>
          )}
          {language && (
            <Badge data-slot="code-block-language" variant="outline">
              {language}
            </Badge>
          )}
          {copyable && (
            <CodeBlockPrimitive.CodeBlockActions>
              <CodeBlockPrimitive.CodeBlockCopyButton value={code} />
            </CodeBlockPrimitive.CodeBlockActions>
          )}
        </>
      )}
    </CodeBlockPrimitive.CodeBlockHeader>
  );
};

type LineVariant = React.ComponentProps<typeof CodeBlockPrimitive.CodeBlockLine>['variant'];

const lineVariantOf = (lineNumber: number, marks: CodeBlockContextValue): LineVariant => {
  if (marks.addedLines.includes(lineNumber)) return 'added';
  if (marks.removedLines.includes(lineNumber)) return 'removed';
  if (marks.highlightLines.includes(lineNumber)) return 'highlighted';

  return 'default';
};

export interface CodeBlockContentProps extends Omit<
  React.ComponentProps<typeof CodeBlockPrimitive.CodeBlockContent>,
  'children' | 'wrap' | 'lineNumbers'
> {
  showMoreLabel?: React.ReactNode;
  showLessLabel?: React.ReactNode;
}

const CodeBlockContent = ({
  showMoreLabel = 'Show more',
  showLessLabel = 'Show less',
  className,
  style,
  ...props
}: CodeBlockContentProps) => {
  const context = useCodeBlock();
  const { code, language, highlight, showLineNumbers, wrap, maxHeight } = context;
  const lines = useHighlightedCode(code, highlight && language ? language : PLAIN_TEXT);
  const [expanded, setExpanded] = React.useState(false);
  const [overflowing, setOverflowing] = React.useState(false);
  const preRef = React.useRef<HTMLPreElement>(null);

  const collapsible = maxHeight != null;
  const collapsed = collapsible && !expanded;

  React.useEffect(() => {
    if (maxHeight == null) return;
    const pre = preRef.current;
    if (!pre) return;
    const update = () => setOverflowing(pre.scrollHeight > maxHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(pre);

    return () => observer.disconnect();
  }, [maxHeight, code, wrap]);

  return (
    <>
      <CodeBlockPrimitive.CodeBlockContent
        ref={preRef}
        wrap={wrap}
        lineNumbers={showLineNumbers}
        data-collapsed={collapsed || undefined}
        className={cn(collapsed && 'overflow-y-hidden', className)}
        style={collapsed ? { maxHeight, ...style } : style}
        {...props}
      >
        {lines.map((line, index) => (
          <CodeBlockPrimitive.CodeBlockLine key={index} variant={lineVariantOf(index + 1, context)}>
            {line}
          </CodeBlockPrimitive.CodeBlockLine>
        ))}
      </CodeBlockPrimitive.CodeBlockContent>
      {collapsible && (overflowing || expanded) && (
        <CodeBlockPrimitive.CodeBlockFooter className="justify-center">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? showLessLabel : showMoreLabel}
            {expanded ? <ChevronUp /> : <ChevronDown />}
          </Button>
        </CodeBlockPrimitive.CodeBlockFooter>
      )}
    </>
  );
};

export interface CodeBlockProps extends React.ComponentProps<typeof CodeBlockPrimitive.CodeBlock> {
  /** Raw code to display. A string child is accepted as an alternative. */
  code?: string;
  /** A language or alias listed in `lib/highlighter.tsx`. Anything else renders as plain text. */
  language?: string;
  filename?: string;
  /** Color the code once the language's grammar has loaded. */
  highlight?: boolean;
  showLineNumbers?: boolean;
  /** Line numbers to mark, counted from 1. */
  highlightLines?: number[];
  /** Line numbers shown as added in a diff, counted from 1. */
  addedLines?: number[];
  /** Line numbers shown as removed in a diff, counted from 1. */
  removedLines?: number[];
  wrap?: boolean;
  /** Height in pixels to clip the code at, with a control to show the rest. */
  maxHeight?: number;
  copyable?: boolean;
  /** Label of the expand control when `maxHeight` clips the code. */
  showMoreLabel?: React.ReactNode;
  showLessLabel?: React.ReactNode;
}

const CodeBlock = ({
  code,
  language,
  filename,
  highlight = true,
  showLineNumbers = true,
  highlightLines = NO_LINES,
  addedLines = NO_LINES,
  removedLines = NO_LINES,
  wrap = false,
  maxHeight,
  copyable = true,
  showMoreLabel,
  showLessLabel,
  children,
  ...props
}: CodeBlockProps) => {
  const rawCode = (code ?? (typeof children === 'string' ? children : '')).replace(/\n$/, '');
  const hasCustomChildren = children != null && typeof children !== 'string';
  const hasHeader = Boolean(filename || language);

  const contextValue: CodeBlockContextValue = {
    code: rawCode,
    language,
    filename,
    highlight,
    showLineNumbers,
    highlightLines,
    addedLines,
    removedLines,
    wrap,
    maxHeight,
    copyable,
  };

  return (
    <CodeBlockContext.Provider value={contextValue}>
      <CodeBlockPrimitive.CodeBlock {...props}>
        {hasCustomChildren ? (
          children
        ) : (
          <>
            {hasHeader && <CodeBlockHeader />}
            {!hasHeader && copyable && (
              <CodeBlockPrimitive.CodeBlockActions>
                <CodeBlockPrimitive.CodeBlockCopyButton value={rawCode} />
              </CodeBlockPrimitive.CodeBlockActions>
            )}
            <CodeBlockContent showMoreLabel={showMoreLabel} showLessLabel={showLessLabel} />
          </>
        )}
      </CodeBlockPrimitive.CodeBlock>
    </CodeBlockContext.Provider>
  );
};

export { CodeBlock, CodeBlockHeader, CodeBlockContent };
