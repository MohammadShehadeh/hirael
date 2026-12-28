'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';

import { cn } from '@/lib/utils';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';
import { normalizeDigits } from '@/registry/hirael/lib/normalize-digits';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { Checkbox } from '@/registry/hirael/bases/radix/ui/checkbox';
import { NativeSelect, NativeSelectOption } from '@/registry/hirael/bases/radix/ui/native-select';

export type DataGridValue = string | number | boolean | null;
export type DataGridRow = Record<string, DataGridValue>;
export type DataGridColumnType = 'text' | 'number' | 'select' | 'checkbox';

export interface DataGridColumn {
  key: string;
  header: string;
  type?: DataGridColumnType;
  /** Choices for a `select` column. */
  options?: readonly string[];
  /** Column width in pixels. */
  width?: number;
  /** How a number shows when not being edited. */
  format?: (value: number) => string;
  readOnly?: boolean;
}

interface CellPosition {
  row: number;
  col: number;
}

interface Selection {
  anchor: CellPosition;
  focus: CellPosition;
}

export interface CellRange {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

interface CellUpdate extends CellPosition {
  value: DataGridValue;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const rangeOf = ({ anchor, focus }: Selection): CellRange => ({
  top: Math.min(anchor.row, focus.row),
  bottom: Math.max(anchor.row, focus.row),
  left: Math.min(anchor.col, focus.col),
  right: Math.max(anchor.col, focus.col),
});

const isInRange = (range: CellRange | null, { row, col }: CellPosition) =>
  range !== null && row >= range.top && row <= range.bottom && col >= range.left && col <= range.right;

const isSameCell = (a: CellPosition | null, b: CellPosition) => a?.row === b.row && a.col === b.col;

/** Turns typed or pasted text into the value a column stores; null when it doesn't fit the column. */
export const parseCellValue = (column: DataGridColumn, text: string): DataGridValue => {
  const trimmed = text.trim();
  if (column.type === 'number') {
    if (trimmed === '') return null;
    const plain = normalizeDigits(trimmed)
      .replace('٫', '.')
      .replace(/[\s$€£]/g, '')
      // A lone comma before one or two digits is a decimal comma; any other groups thousands.
      .replace(/^([^.,]*),(\d{1,2})$/, '$1.$2')
      .replace(/,/g, '');
    const number = Number(plain);

    return Number.isFinite(number) ? number : null;
  }
  if (column.type === 'checkbox') return /^(true|yes|1|x)$/i.test(trimmed);
  if (column.type === 'select') return column.options?.includes(trimmed) ? trimmed : null;

  return text;
};

/** Whether the text says something the column can't hold, as opposed to being empty. */
const isUnreadable = (column: DataGridColumn, text: string) =>
  text.trim() !== '' && parseCellValue(column, text) === null;

const displayValue = (column: DataGridColumn, value: DataGridValue) => {
  if (value === null || value === undefined) return '';
  if (column.type === 'number' && typeof value === 'number') return column.format?.(value) ?? String(value);

  return String(value);
};

const clearedValue = (column: DataGridColumn) => (column.type === 'checkbox' ? false : null);

const isTypeable = (column: DataGridColumn) =>
  column.type === undefined || column.type === 'text' || column.type === 'number';

/** Tab-separated rows, the format spreadsheets put on the clipboard. */
export const serializeRange = (rows: DataGridRow[], columns: DataGridColumn[], range: CellRange) =>
  rows
    .slice(range.top, range.bottom + 1)
    .map((row) =>
      columns
        .slice(range.left, range.right + 1)
        .map((column) => String(row[column.key] ?? ''))
        .join('\t'),
    )
    .join('\n');

const clearUpdates = (range: CellRange, columns: DataGridColumn[]): CellUpdate[] =>
  Array.from({ length: range.bottom - range.top + 1 }, (_, rowOffset) =>
    Array.from({ length: range.right - range.left + 1 }, (_, colOffset) => {
      const col = range.left + colOffset;

      return { row: range.top + rowOffset, col, value: clearedValue(columns[col]) };
    }),
  ).flat();

/** Spreads clipboard text across the grid from `origin`, dropping whatever falls outside it. */
const pasteUpdates = (text: string, origin: CellPosition, columns: DataGridColumn[], rowCount: number) => {
  const lines = text.replace(/\r/g, '').replace(/\n$/, '').split('\n');
  const updates = lines
    .flatMap((line, rowOffset) =>
      line.split('\t').map((cellText, colOffset) => {
        const col = origin.col + colOffset;

        return {
          row: origin.row + rowOffset,
          col,
          text: cellText,
        };
      }),
    )
    // Text a column can't hold leaves the cell as it was.
    .filter(({ row, col, text: cellText }) => row < rowCount && columns[col] && !isUnreadable(columns[col], cellText))
    .map(({ row, col, text: cellText }) => ({ row, col, value: parseCellValue(columns[col], cellText) }));
  const end = {
    row: Math.min(origin.row + lines.length - 1, rowCount - 1),
    col: Math.min(origin.col + (lines[0]?.split('\t').length ?? 1) - 1, columns.length - 1),
  };

  return { updates, end };
};

type GridCommand =
  | { kind: 'move'; delta: CellPosition; isExtending: boolean }
  | { kind: 'edit'; initial?: string }
  | { kind: 'clear' }
  | { kind: 'deselect' }
  | { kind: 'none' };

const ARROW_DELTAS: Record<string, CellPosition> = {
  ArrowUp: { row: -1, col: 0 },
  ArrowDown: { row: 1, col: 0 },
  ArrowLeft: { row: 0, col: -1 },
  ArrowRight: { row: 0, col: 1 },
};

// Arrows mirror in right-to-left layouts.
const commandForKey = (event: React.KeyboardEvent, column: DataGridColumn, isRtl: boolean): GridCommand => {
  const arrow = ARROW_DELTAS[event.key];
  if (arrow) {
    const delta = { row: arrow.row, col: isRtl ? -arrow.col : arrow.col };

    return { kind: 'move', delta, isExtending: event.shiftKey };
  }
  if (event.key === 'Tab') return { kind: 'move', delta: { row: 0, col: event.shiftKey ? -1 : 1 }, isExtending: false };
  if (event.key === 'Enter' || event.key === 'F2') return { kind: 'edit' };
  if (event.key === ' ' && column.type === 'checkbox') return { kind: 'edit' };
  if (event.key === 'Delete' || event.key === 'Backspace') return { kind: 'clear' };
  if (event.key === 'Escape') return { kind: 'deselect' };

  const isPrintable = event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey;
  if (isPrintable && isTypeable(column)) return { kind: 'edit', initial: event.key };

  return { kind: 'none' };
};

interface DataGridContextValue {
  columns: DataGridColumn[];
  rows: DataGridRow[];
  setRows: (rows: DataGridRow[]) => void;
  createRow: () => DataGridRow;
  selection: Selection | null;
  setSelection: (selection: Selection | null) => void;
  editing: CellPosition | null;
  setEditing: (cell: CellPosition | null) => void;
  draft: string;
  setDraft: (draft: string) => void;
  gridRef: React.RefObject<HTMLDivElement | null>;
}

const DataGridContext = React.createContext<DataGridContextValue | null>(null);

const useDataGrid = () => {
  const ctx = React.useContext(DataGridContext);
  if (!ctx) throw new Error('DataGrid parts must be used inside <DataGrid>');

  return ctx;
};

export interface DataGridProps extends Omit<React.ComponentProps<'div'>, 'onChange'> {
  columns: DataGridColumn[];
  rows?: DataGridRow[];
  defaultRows?: DataGridRow[];
  /** Fires with every row after an edit, a paste, a clear or an added row. */
  onRowsChange?: (rows: DataGridRow[]) => void;
  /** Builds the row that Add row appends; defaults to every column empty. */
  createRow?: () => DataGridRow;
}

const DataGrid = ({
  columns,
  rows: rowsProp,
  defaultRows = [],
  onRowsChange,
  createRow,
  className,
  ...props
}: DataGridProps) => {
  const [rows, setRows] = useControllableState({ prop: rowsProp, defaultProp: defaultRows, onChange: onRowsChange });
  const [selection, setSelection] = React.useState<Selection | null>(null);
  const [editing, setEditing] = React.useState<CellPosition | null>(null);
  const [draft, setDraft] = React.useState('');
  const gridRef = React.useRef<HTMLDivElement>(null);
  const emptyRow = () => Object.fromEntries(columns.map((column) => [column.key, clearedValue(column)]));

  return (
    <DataGridContext.Provider
      value={{
        columns,
        rows,
        setRows,
        createRow: createRow ?? emptyRow,
        selection,
        setSelection,
        editing,
        setEditing,
        draft,
        setDraft,
        gridRef,
      }}
    >
      <div data-slot="data-grid" className={cn('flex flex-col gap-2', className)} {...props} />
    </DataGridContext.Provider>
  );
};

const useGridActions = () => {
  const { columns, rows, setRows, selection, setSelection, editing, setEditing, draft, setDraft, gridRef } =
    useDataGrid();
  // Moving focus back to the grid blurs the editor, which would commit a second time, or after a cancel.
  const editDoneRef = React.useRef(false);

  const focusGrid = () => gridRef.current?.focus({ preventScroll: true });

  const select = (cell: CellPosition, isExtending = false) => {
    const next = { row: clamp(cell.row, 0, rows.length - 1), col: clamp(cell.col, 0, columns.length - 1) };
    setSelection(isExtending && selection ? { anchor: selection.anchor, focus: next } : { anchor: next, focus: next });
    gridRef.current
      ?.querySelector(`[data-row="${next.row}"][data-col="${next.col}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  const writeCells = (updates: CellUpdate[]) => {
    const next = rows.map((row) => ({ ...row }));
    for (const { row, col, value } of updates) {
      const column = columns[col];
      if (!column || column.readOnly || !next[row]) continue;
      next[row][column.key] = value;
    }
    setRows(next);
  };

  const beginEdit = (cell: CellPosition, initial?: string) => {
    const column = columns[cell.col];
    if (column.readOnly) return;
    if (column.type === 'checkbox') return writeCells([{ ...cell, value: !rows[cell.row][column.key] }]);

    setDraft(initial ?? displayValue({ ...column, format: undefined }, rows[cell.row][column.key]));
    editDoneRef.current = false;
    setEditing(cell);
  };

  const commitEdit = (move?: Partial<CellPosition>) => {
    if (!editing || editDoneRef.current) return;

    editDoneRef.current = true;
    const column = columns[editing.col];
    if (!isUnreadable(column, draft)) writeCells([{ ...editing, value: parseCellValue(column, draft) }]);
    setEditing(null);
    // Without a move the editor lost focus to something else, which keeps it.
    if (!move) return;
    select({ row: editing.row + (move.row ?? 0), col: editing.col + (move.col ?? 0) });
    focusGrid();
  };

  const cancelEdit = () => {
    editDoneRef.current = true;
    setEditing(null);
    focusGrid();
  };

  return { focusGrid, select, writeCells, beginEdit, commitEdit, cancelEdit };
};

type GridActions = ReturnType<typeof useGridActions>;

interface CellEditorProps {
  column: DataGridColumn;
  actions: GridActions;
}

const CellEditor = ({ column, actions }: CellEditorProps) => {
  const { draft, setDraft } = useDataGrid();
  const [isRejected, setIsRejected] = React.useState(false);

  if (column.type === 'select') {
    return (
      <NativeSelect
        autoFocus
        size="sm"
        value={draft}
        aria-label={column.header}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => actions.commitEdit()}
        onKeyDown={(event) => {
          if (event.key === 'Enter') actions.commitEdit({ row: 1 });
          if (event.key === 'Escape') actions.cancelEdit();
        }}
      >
        <NativeSelectOption value="" />
        {column.options?.map((option) => (
          <NativeSelectOption key={option} value={option}>
            {option}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    );
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') return actions.cancelEdit();
    if (event.key !== 'Enter' && event.key !== 'Tab') return;

    event.preventDefault();
    if (isUnreadable(column, draft)) return setIsRejected(true);

    const step = event.shiftKey ? -1 : 1;
    actions.commitEdit(event.key === 'Enter' ? { row: step } : { col: step });
  };

  return (
    <input
      autoFocus
      aria-label={column.header}
      inputMode={column.type === 'number' ? 'decimal' : undefined}
      aria-invalid={isRejected || undefined}
      value={draft}
      onChange={(event) => {
        setDraft(event.target.value);
        setIsRejected(false);
      }}
      onBlur={() => actions.commitEdit()}
      onKeyDown={handleKeyDown}
      className={cn(
        'absolute inset-0 size-full bg-background px-2 outline-2 -outline-offset-2 outline-primary aria-invalid:outline-destructive',
        column.type === 'number' && 'text-end tabular-nums',
      )}
    />
  );
};

interface DataGridCellProps {
  column: DataGridColumn;
  value: DataGridValue;
  cell: CellPosition;
  isSelected: boolean;
  isActive: boolean;
  isEditing: boolean;
  actions: GridActions;
}

const DataGridCell = ({ column, value, cell, isSelected, isActive, isEditing, actions }: DataGridCellProps) => {
  const { editing } = useDataGrid();

  const handlePointerDown = (event: React.PointerEvent) => {
    if (isEditing) return;
    if (editing) actions.commitEdit();
    event.preventDefault();
    // Focus first: the grid's focus handler selects the first cell, and this click then wins.
    actions.focusGrid();
    actions.select(cell, event.shiftKey);
  };

  return (
    <td
      role="gridcell"
      aria-selected={isSelected}
      aria-readonly={column.readOnly || undefined}
      data-row={cell.row}
      data-col={cell.col}
      data-active={isActive || undefined}
      onPointerDown={handlePointerDown}
      onDoubleClick={() => actions.beginEdit(cell)}
      className={cn(
        'relative h-8 border-e border-b border-border px-2 last:border-e-0',
        column.type === 'number' && 'text-end tabular-nums',
        column.readOnly && 'text-muted-foreground',
        isSelected && 'bg-primary/8',
        // The editor draws its own outline, which turns red on text the column can't hold.
        isActive && !isEditing && 'outline-2 -outline-offset-2 outline-primary',
      )}
    >
      {isEditing && <CellEditor column={column} actions={actions} />}
      {!isEditing && column.type === 'checkbox' && (
        <Checkbox
          tabIndex={-1}
          aria-label={column.header}
          checked={value === true}
          disabled={column.readOnly}
          onCheckedChange={(checked) => actions.writeCells([{ ...cell, value: checked === true }])}
        />
      )}
      {!isEditing && column.type !== 'checkbox' && (
        <span className="block truncate">{displayValue(column, value)}</span>
      )}
    </td>
  );
};

interface DataGridHeaderProps {
  columns: DataGridColumn[];
}

const DataGridHeader = ({ columns }: DataGridHeaderProps) => (
  <thead className="sticky top-0 z-10 bg-muted">
    <tr role="row">
      <th role="columnheader" className="sticky start-0 z-10 w-10 border-e border-b border-border bg-muted px-2 py-1.5">
        <span className="sr-only">Row</span>
      </th>
      {columns.map((column) => (
        <th
          key={column.key}
          role="columnheader"
          style={{ width: column.width }}
          className={cn(
            'border-e border-b border-border px-2 py-1.5 text-start text-xs font-medium text-muted-foreground last:border-e-0',
            column.type === 'number' && 'text-end',
          )}
        >
          {column.header}
        </th>
      ))}
    </tr>
  </thead>
);

const useGridHandlers = (actions: GridActions) => {
  const { columns, rows, selection, setSelection, editing } = useDataGrid();
  const range = selection ? rangeOf(selection) : null;
  const active = selection?.focus ?? null;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (editing || !active || !range) return;

    const isRtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const command = commandForKey(event, columns[active.col], isRtl);
    if (command.kind === 'none') return;

    event.preventDefault();
    switch (command.kind) {
      case 'move':
        return actions.select(
          { row: active.row + command.delta.row, col: active.col + command.delta.col },
          command.isExtending,
        );
      case 'edit':
        return actions.beginEdit(active, command.initial);
      case 'clear':
        return actions.writeCells(clearUpdates(range, columns));
      case 'deselect':
        return setSelection(null);
      default: {
        const unhandled: never = command;
        throw new Error(`Unhandled grid command ${JSON.stringify(unhandled)}`);
      }
    }
  };

  const handleCopy = (event: React.ClipboardEvent<HTMLDivElement>) => {
    if (editing || !range) return;
    event.preventDefault();
    event.clipboardData.setData('text/plain', serializeRange(rows, columns, range));
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    if (editing || !active) return;
    event.preventDefault();
    const { updates, end } = pasteUpdates(event.clipboardData.getData('text/plain'), active, columns, rows.length);
    actions.writeCells(updates);
    actions.select(end);
  };

  const handleFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !selection && rows.length > 0) actions.select({ row: 0, col: 0 });
  };

  return { range, active, handleKeyDown, handleCopy, handlePaste, handleFocus };
};

export interface DataGridTableProps extends React.ComponentProps<'div'> {
  /** Accessible name of the grid. */
  label?: string;
}

const DataGridTable = ({ label = 'Data grid', className, ...props }: DataGridTableProps) => {
  const { columns, rows, editing, gridRef } = useDataGrid();
  const actions = useGridActions();
  const { range, active, handleKeyDown, handleCopy, handlePaste, handleFocus } = useGridHandlers(actions);

  return (
    <div
      ref={gridRef}
      role="grid"
      aria-label={label}
      aria-rowcount={rows.length + 1}
      aria-colcount={columns.length + 1}
      tabIndex={0}
      data-slot="data-grid-table"
      onKeyDown={handleKeyDown}
      onCopy={handleCopy}
      onPaste={handlePaste}
      onFocus={handleFocus}
      className={cn(
        'relative max-h-[28rem] overflow-auto rounded-md border border-border bg-card text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
        className,
      )}
      {...props}
    >
      <table className="w-max min-w-full border-separate border-spacing-0">
        <DataGridHeader columns={columns} />
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} role="row" data-slot="data-grid-row">
              <th
                role="rowheader"
                className="sticky start-0 border-e border-b border-border bg-muted px-2 text-center text-xs font-normal text-muted-foreground tabular-nums"
              >
                {rowIndex + 1}
              </th>
              {columns.map((column, colIndex) => {
                const cell = { row: rowIndex, col: colIndex };

                return (
                  <DataGridCell
                    key={column.key}
                    column={column}
                    value={row[column.key]}
                    cell={cell}
                    isSelected={isInRange(range, cell)}
                    isActive={isSameCell(active, cell)}
                    isEditing={isSameCell(editing, cell)}
                    actions={actions}
                  />
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const DataGridToolbar = ({ className, ...props }: React.ComponentProps<'div'>) => {
  return <div data-slot="data-grid-toolbar" className={cn('flex items-center gap-2', className)} {...props} />;
};

const DataGridAddRow = ({ children = 'Add row', ...props }: React.ComponentProps<typeof Button>) => {
  const { rows, setRows, createRow, setSelection } = useDataGrid();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      data-slot="data-grid-add-row"
      onClick={() => {
        const added = { row: rows.length, col: 0 };
        setRows([...rows, createRow()]);
        setSelection({ anchor: added, focus: added });
      }}
      {...props}
    >
      <Plus />
      {children}
    </Button>
  );
};

export interface DataGridSelectionSummaryProps extends React.ComponentProps<'p'> {
  /** Text for the selected range: cell count, and the sum when it holds numbers. */
  format?: (count: number, sum: number | null) => string;
}

const defaultSummaryFormat = (count: number, sum: number | null) =>
  sum === null ? `${count} selected` : `${count} selected, sum ${sum}`;

const DataGridSelectionSummary = ({
  format = defaultSummaryFormat,
  className,
  ...props
}: DataGridSelectionSummaryProps) => {
  const { rows, columns, selection } = useDataGrid();
  if (!selection) return null;
  const range = rangeOf(selection);
  const count = (range.bottom - range.top + 1) * (range.right - range.left + 1);
  const numbers = rows
    .slice(range.top, range.bottom + 1)
    .flatMap((row) => columns.slice(range.left, range.right + 1).map((column) => row[column.key]))
    .filter((value): value is number => typeof value === 'number');
  const sum = numbers.length ? Math.round(numbers.reduce((total, value) => total + value, 0) * 100) / 100 : null;

  return (
    <p
      data-slot="data-grid-selection-summary"
      aria-live="polite"
      className={cn('ms-auto text-xs text-muted-foreground tabular-nums', className)}
      {...props}
    >
      {format(count, sum)}
    </p>
  );
};

export { DataGrid, DataGridAddRow, DataGridSelectionSummary, DataGridTable, DataGridToolbar };
