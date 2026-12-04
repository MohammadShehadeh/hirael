'use client';

import * as React from 'react';

import { cn } from '@/lib/utils';
import { composeRefs } from '@/registry/hirael/lib/compose-refs';
import { useHighlightedCode } from '@/registry/hirael/hooks/use-highlighted-code';

// The textarea sits over the highlighted <pre>, so both must render the same
// font or the selection drifts. Preflight gives <pre> its own mono stack.
const layerClass =
  'absolute inset-0 whitespace-pre p-3 [font:inherit] [font-feature-settings:inherit] [font-variation-settings:inherit] [tab-size:inherit] [text-rendering:inherit]';

interface YamlEditorProps extends Omit<React.ComponentProps<'div'>, 'onChange' | 'defaultValue'> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  readOnly?: boolean;
  disabled?: boolean;
  /** Visible rows before the editor scrolls. */
  rows?: number;
  textareaProps?: React.ComponentProps<'textarea'>;
}

const YamlEditor = ({
  value,
  defaultValue = '',
  onValueChange,
  readOnly,
  disabled,
  rows = 12,
  className,
  textareaProps,
  'aria-invalid': ariaInvalid,
  ...props
}: YamlEditorProps) => {
  const [internal, setInternal] = React.useState(defaultValue);
  const isControlled = value !== undefined;
  const text = isControlled ? value : internal;

  const preRef = React.useRef<HTMLPreElement>(null);
  const gutterRef = React.useRef<HTMLDivElement>(null);
  const caretRafRef = React.useRef(0);
  // Escape hands Tab back to the browser so keyboard users can leave the editor.
  const tabReleasedRef = React.useRef(false);

  React.useEffect(() => () => cancelAnimationFrame(caretRafRef.current), []);

  // Classic scrollbars shrink only the textarea, so it could scroll one scrollbar further than the
  // highlight and gutter. Padding them by the scrollbar size keeps all three on the same scroll range.
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const [scrollbar, setScrollbar] = React.useState({ width: 0, height: 0 });
  React.useEffect(() => {
    const el = textareaRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      const width = el.offsetWidth - el.clientWidth;
      const height = el.offsetHeight - el.clientHeight;
      setScrollbar((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const lineCount = text.split('\n').length;
  // Plain lines until the YAML grammar has loaded.
  const highlighted = useHighlightedCode(text, 'yaml');
  // The hook drops a trailing newline, but the textarea still draws that empty line.
  const highlightedLines = text.endsWith('\n') ? [...highlighted, ''] : highlighted;

  const syncScroll = (event: React.UIEvent<HTMLTextAreaElement>) => {
    const el = event.currentTarget;
    if (preRef.current) {
      preRef.current.scrollTop = el.scrollTop;
      preRef.current.scrollLeft = el.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = el.scrollTop;
  };

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const next = event.target.value;
    if (!isControlled) setInternal(next);
    onValueChange?.(next);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Escape') {
      tabReleasedRef.current = true;

      return;
    }
    if (event.key !== 'Tab') {
      tabReleasedRef.current = false;

      return;
    }
    if (readOnly || disabled || tabReleasedRef.current) return;
    event.preventDefault();
    const el = event.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = text.slice(0, start) + '  ' + text.slice(end);
    if (!isControlled) setInternal(next);
    onValueChange?.(next);
    caretRafRef.current = requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = start + 2;
    });
  };

  return (
    <div
      data-slot="yaml-editor"
      data-disabled={disabled || undefined}
      dir="ltr"
      className={cn(
        'flex overflow-hidden rounded-lg border border-border bg-card font-mono text-xs leading-5 transition-[color,box-shadow]',
        'focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50',
        'has-[textarea[aria-invalid=true]]:border-destructive has-[textarea[aria-invalid=true]]:ring-destructive/20 dark:has-[textarea[aria-invalid=true]]:ring-destructive/40',
        disabled && 'cursor-not-allowed opacity-50',
        className,
      )}
      style={{ height: `calc(${rows} * 1.25rem + 1.5rem)` }}
      {...props}
    >
      <div
        ref={gutterRef}
        data-slot="yaml-editor-gutter"
        aria-hidden
        className="shrink-0 overflow-hidden border-e border-border bg-muted/40 py-3 text-end text-muted-foreground select-none"
        style={{ paddingBottom: `calc(0.75rem + ${scrollbar.height}px)` }}
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i} className="px-2.5">
            {i + 1}
          </div>
        ))}
      </div>

      <div className="relative min-w-0 flex-1">
        <pre
          ref={preRef}
          data-slot="yaml-editor-highlight"
          aria-hidden
          className={cn(layerClass, 'pointer-events-none overflow-hidden text-foreground')}
          style={{
            paddingRight: `calc(0.75rem + ${scrollbar.width}px)`,
            paddingBottom: `calc(0.75rem + ${scrollbar.height}px)`,
          }}
        >
          {highlightedLines.map((line, i) => (
            <span key={i} data-slot="yaml-editor-line" className="block min-h-[1.25rem] w-max min-w-full">
              {line}
            </span>
          ))}
        </pre>
        <textarea
          data-slot="yaml-editor-input"
          aria-label="YAML editor"
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          readOnly={readOnly}
          disabled={disabled}
          aria-invalid={ariaInvalid}
          value={text}
          className={cn(
            layerClass,
            'resize-none overflow-auto bg-transparent text-transparent caret-foreground outline-none selection:text-transparent disabled:cursor-not-allowed',
          )}
          {...textareaProps}
          ref={composeRefs(textareaRef, textareaProps?.ref)}
          // After the spread so consumer handlers compose with, not replace, the editor's own.
          onChange={(event) => {
            handleChange(event);
            textareaProps?.onChange?.(event);
          }}
          onScroll={(event) => {
            syncScroll(event);
            textareaProps?.onScroll?.(event);
          }}
          onKeyDown={(event) => {
            textareaProps?.onKeyDown?.(event);
            if (event.defaultPrevented) return;
            handleKeyDown(event);
          }}
          onFocus={(event) => {
            tabReleasedRef.current = false;
            textareaProps?.onFocus?.(event);
          }}
        />
      </div>
    </div>
  );
};

export { YamlEditor };
