'use client';

import * as React from 'react';
import { diffLines, diffWordsWithSpace } from 'diff';
import { ChevronsUpDown } from 'lucide-react';

import { cn } from '@/lib/utils';
import { SegmentedControl, SegmentedControlItem } from '@/registry/hirael/bases/radix/components/segmented-control';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

export type DiffView = 'unified' | 'split';

type LineKind = 'context' | 'added' | 'removed';

interface Segment {
  text: string;
  changed: boolean;
}

interface DiffLine {
  kind: LineKind;
  oldNumber?: number;
  newNumber?: number;
  segments: Segment[];
}

interface SplitRow {
  left?: DiffLine;
  right?: DiffLine;
}

type Chunk = { type: 'lines'; lines: DiffLine[] } | { type: 'gap'; id: number; lines: DiffLine[] };

const splitLines = (value: string) => {
  const lines = value.split('\n');
  if (lines.at(-1) === '') lines.pop();

  return lines;
};

const plain = (text: string): Segment[] => [{ text, changed: false }];

// A removed line followed by an added one is the same line edited, so their changed words get marked.
const pairWords = (removed: DiffLine[], added: DiffLine[]) => {
  const pairs = Math.min(removed.length, added.length);
  for (let index = 0; index < pairs; index++) {
    const before = removed[index].segments[0].text;
    const after = added[index].segments[0].text;
    const parts = diffWordsWithSpace(before, after);
    removed[index].segments = parts
      .filter((part) => !part.added)
      .map((part) => ({ text: part.value, changed: Boolean(part.removed) }));
    added[index].segments = parts
      .filter((part) => !part.removed)
      .map((part) => ({ text: part.value, changed: Boolean(part.added) }));
  }
};

/** Every line of the comparison in order, numbered on the side or sides it exists on. */
export const computeDiffLines = (oldValue: string, newValue: string): DiffLine[] => {
  // Without a final newline the last line would differ from the same text followed by more lines.
  const withNewline = (value: string) => (value === '' || value.endsWith('\n') ? value : `${value}\n`);
  const lines: DiffLine[] = [];
  let oldNumber = 1;
  let newNumber = 1;
  let pendingRemoved: DiffLine[] = [];

  for (const change of diffLines(withNewline(oldValue), withNewline(newValue))) {
    const texts = splitLines(change.value);
    if (change.removed) {
      pendingRemoved = texts.map((text) => ({ kind: 'removed', oldNumber: oldNumber++, segments: plain(text) }));
      lines.push(...pendingRemoved);
      continue;
    }
    if (change.added) {
      const added = texts.map((text): DiffLine => ({ kind: 'added', newNumber: newNumber++, segments: plain(text) }));
      pairWords(pendingRemoved, added);
      lines.push(...added);
      pendingRemoved = [];
      continue;
    }
    pendingRemoved = [];
    for (const text of texts) {
      lines.push({ kind: 'context', oldNumber: oldNumber++, newNumber: newNumber++, segments: plain(text) });
    }
  }

  return lines;
};

/** Unchanged runs longer than twice the context fold into a gap, keeping `context` lines on each side. */
export const chunkDiffLines = (lines: DiffLine[], context: number): Chunk[] => {
  const chunks: Chunk[] = [];
  let gapId = 0;
  let index = 0;

  while (index < lines.length) {
    if (lines[index].kind !== 'context') {
      const start = index;
      while (index < lines.length && lines[index].kind !== 'context') index++;
      chunks.push({ type: 'lines', lines: lines.slice(start, index) });
      continue;
    }
    const start = index;
    while (index < lines.length && lines[index].kind === 'context') index++;
    const run = lines.slice(start, index);
    const keepBefore = start === 0 ? 0 : context;
    const keepAfter = index === lines.length ? 0 : context;
    if (run.length <= keepBefore + keepAfter + 1) {
      chunks.push({ type: 'lines', lines: run });
      continue;
    }
    if (keepBefore) chunks.push({ type: 'lines', lines: run.slice(0, keepBefore) });
    chunks.push({ type: 'gap', id: gapId++, lines: run.slice(keepBefore, run.length - keepAfter) });
    if (keepAfter) chunks.push({ type: 'lines', lines: run.slice(run.length - keepAfter) });
  }

  return chunks;
};

const splitRows = (lines: DiffLine[]): SplitRow[] => {
  const rows: SplitRow[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (line.kind === 'context') {
      rows.push({ left: line, right: line });
      index++;
      continue;
    }
    const removed: DiffLine[] = [];
    const added: DiffLine[] = [];
    while (lines[index]?.kind === 'removed') removed.push(lines[index++]);
    while (lines[index]?.kind === 'added') added.push(lines[index++]);
    for (let row = 0; row < Math.max(removed.length, added.length); row++) {
      rows.push({ left: removed[row], right: added[row] });
    }
  }

  return rows;
};

interface DiffViewerContextValue {
  lines: DiffLine[];
  view: DiffView;
  setView: (view: DiffView) => void;
  context: number;
}

const DiffViewerContext = React.createContext<DiffViewerContextValue | null>(null);

const useDiffViewer = () => {
  const ctx = React.useContext(DiffViewerContext);
  if (!ctx) throw new Error('DiffViewer parts must be used inside <DiffViewer>');

  return ctx;
};

export interface DiffViewerProps extends React.ComponentProps<'div'> {
  /** The text before the change. */
  oldValue: string;
  /** The text after the change. */
  newValue: string;
  /** Side by side or one column. */
  view?: DiffView;
  /** Starting view while uncontrolled. */
  defaultView?: DiffView;
  onViewChange?: (view: DiffView) => void;
  /** Unchanged lines kept around each change before the rest fold away. */
  context?: number;
}

const DiffViewer = ({
  oldValue,
  newValue,
  view: viewProp,
  defaultView = 'unified',
  onViewChange,
  context = 3,
  className,
  ...props
}: DiffViewerProps) => {
  const [view, setView] = useControllableState({ prop: viewProp, defaultProp: defaultView, onChange: onViewChange });
  const lines = computeDiffLines(oldValue, newValue);

  return (
    <DiffViewerContext.Provider value={{ lines, view, setView, context }}>
      <div
        data-slot="diff-viewer"
        data-view={view}
        className={cn('flex flex-col overflow-hidden rounded-lg border border-border bg-card text-sm', className)}
        {...props}
      />
    </DiffViewerContext.Provider>
  );
};

const DiffViewerHeader = ({ className, ...props }: React.ComponentProps<'div'>) => {
  return (
    <div
      data-slot="diff-viewer-header"
      className={cn('flex flex-wrap items-center gap-3 border-b border-border bg-muted/40 px-3 py-2', className)}
      {...props}
    />
  );
};

const DiffViewerTitle = ({ className, ...props }: React.ComponentProps<'span'>) => {
  return (
    <span
      data-slot="diff-viewer-title"
      className={cn('min-w-0 truncate font-mono text-xs text-foreground', className)}
      {...props}
    />
  );
};

const DiffViewerStats = ({ className, ...props }: React.ComponentProps<'span'>) => {
  const { lines } = useDiffViewer();
  const added = lines.filter((line) => line.kind === 'added').length;
  const removed = lines.filter((line) => line.kind === 'removed').length;

  return (
    <span
      data-slot="diff-viewer-stats"
      className={cn('flex items-center gap-2 font-mono text-xs tabular-nums', className)}
      {...props}
    >
      <span className="text-success">+{added}</span>
      <span className="text-destructive">-{removed}</span>
    </span>
  );
};

export interface DiffViewerViewToggleProps extends Omit<
  React.ComponentProps<typeof SegmentedControl>,
  'value' | 'defaultValue' | 'onValueChange'
> {
  unifiedLabel?: string;
  splitLabel?: string;
}

const DiffViewerViewToggle = ({
  unifiedLabel = 'Unified',
  splitLabel = 'Split',
  className,
  ...props
}: DiffViewerViewToggleProps) => {
  const { view, setView } = useDiffViewer();

  return (
    <SegmentedControl
      data-slot="diff-viewer-view-toggle"
      aria-label="Diff view"
      size="sm"
      value={view}
      onValueChange={(next) => {
        if (next === 'unified' || next === 'split') setView(next);
      }}
      className={cn('ms-auto', className)}
      {...props}
    >
      <SegmentedControlItem value="unified">{unifiedLabel}</SegmentedControlItem>
      <SegmentedControlItem value="split">{splitLabel}</SegmentedControlItem>
    </SegmentedControl>
  );
};

const ROW_TONE: Record<LineKind, string> = {
  context: '',
  added: 'bg-success/10',
  removed: 'bg-destructive/10',
};

const MARK_TONE: Record<LineKind, string> = {
  context: '',
  added: 'bg-success/25',
  removed: 'bg-destructive/25',
};

const SIGN: Record<LineKind, string> = { context: ' ', added: '+', removed: '-' };

interface LineCellsProps {
  line: DiffLine;
  tone?: string;
}

const LineMarker = ({ line, tone }: LineCellsProps) => {
  return (
    <td
      className={cn(
        'w-px ps-2 align-top select-none',
        tone,
        line.kind === 'added' && 'text-success',
        line.kind === 'removed' && 'text-destructive',
      )}
    >
      {SIGN[line.kind]}
    </td>
  );
};

const LineContent = ({ line, tone }: LineCellsProps) => {
  return (
    <td className={cn('px-2 align-top break-all whitespace-pre-wrap', tone)}>
      {line.segments.map((segment, index) =>
        segment.changed ? (
          <mark key={index} className={cn('rounded-xs text-inherit', MARK_TONE[line.kind])}>
            {segment.text}
          </mark>
        ) : (
          <React.Fragment key={index}>{segment.text}</React.Fragment>
        ),
      )}
    </td>
  );
};

interface LineNumberProps {
  value?: number;
  tone?: string;
}

const LineNumber = ({ value, tone }: LineNumberProps) => {
  return (
    <td
      className={cn(
        'w-px min-w-10 border-e border-border/60 px-2 text-end align-top text-muted-foreground/70 tabular-nums select-none',
        tone,
      )}
    >
      {value}
    </td>
  );
};

interface SplitSideProps {
  line?: DiffLine;
  number?: number;
}

const SplitSide = ({ line, number }: SplitSideProps) => {
  if (!line) return <td colSpan={3} className="bg-muted/30" />;
  const tone = ROW_TONE[line.kind];

  return (
    <>
      <LineNumber value={number} tone={tone} />
      <LineMarker line={line} tone={tone} />
      <LineContent line={line} tone={tone} />
    </>
  );
};

interface GapRowProps {
  count: number;
  columns: number;
  onExpand: () => void;
  label: (count: number) => string;
}

const GapRow = ({ count, columns, onExpand, label }: GapRowProps) => {
  return (
    <tr data-slot="diff-viewer-gap">
      <td colSpan={columns} className="border-y border-border/60 bg-muted/40 p-0">
        <button
          type="button"
          onClick={onExpand}
          className="flex w-full items-center gap-2 px-3 py-1 text-xs text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground"
        >
          <ChevronsUpDown aria-hidden className="size-3.5" />
          {label(count)}
        </button>
      </td>
    </tr>
  );
};

interface DiffRowsProps {
  lines: DiffLine[];
  view: DiffView;
  rowKey: string;
}

const DiffRows = ({ lines, view, rowKey }: DiffRowsProps) => {
  if (view === 'split') {
    return splitRows(lines).map((row, index) => (
      <tr key={`${rowKey}-${index}`} data-slot="diff-viewer-row">
        <SplitSide line={row.left} number={row.left?.oldNumber} />
        <SplitSide line={row.right} number={row.right?.newNumber} />
      </tr>
    ));
  }

  return lines.map((line, index) => (
    <tr key={`${rowKey}-${index}`} data-slot="diff-viewer-row" data-kind={line.kind} className={ROW_TONE[line.kind]}>
      <LineNumber value={line.oldNumber} />
      <LineNumber value={line.newNumber} />
      <LineMarker line={line} />
      <LineContent line={line} />
    </tr>
  ));
};

export interface DiffViewerContentProps extends React.ComponentProps<'div'> {
  /** Text of the button that shows a folded run of unchanged lines. */
  expandLabel?: (count: number) => string;
  /** Shown when both sides are identical. */
  emptyMessage?: React.ReactNode;
}

const defaultExpandLabel = (count: number) => `Show ${count} unchanged ${count === 1 ? 'line' : 'lines'}`;

const DiffViewerContent = ({
  expandLabel = defaultExpandLabel,
  emptyMessage = 'No changes',
  className,
  ...props
}: DiffViewerContentProps) => {
  const { lines, view, context } = useDiffViewer();
  const [expanded, setExpanded] = React.useState<ReadonlySet<number>>(new Set());
  const chunks = chunkDiffLines(lines, context);
  const columns = view === 'split' ? 6 : 4;
  const unchanged = lines.every((line) => line.kind === 'context');

  const handleExpand = (id: number) => setExpanded((current) => new Set(current).add(id));

  return (
    <div data-slot="diff-viewer-content" className={cn('overflow-x-auto', className)} {...props}>
      {unchanged ? (
        <p className="px-4 py-6 text-center text-sm text-muted-foreground">{emptyMessage}</p>
      ) : (
        <table className="w-full border-collapse font-mono text-xs leading-5" dir="ltr">
          <tbody>
            {chunks.map((chunk, index) => {
              if (chunk.type === 'lines') {
                return <DiffRows key={`c${index}`} lines={chunk.lines} view={view} rowKey={`c${index}`} />;
              }
              if (expanded.has(chunk.id)) {
                return <DiffRows key={`g${chunk.id}`} lines={chunk.lines} view={view} rowKey={`g${chunk.id}`} />;
              }

              return (
                <GapRow
                  key={`g${chunk.id}`}
                  count={chunk.lines.length}
                  columns={columns}
                  label={expandLabel}
                  onExpand={() => handleExpand(chunk.id)}
                />
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
};

export { DiffViewer, DiffViewerContent, DiffViewerHeader, DiffViewerStats, DiffViewerTitle, DiffViewerViewToggle };
