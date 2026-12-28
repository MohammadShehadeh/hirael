import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/data-grid';
import * as radix from '@/registry/hirael/bases/radix/components/data-grid';

const registry = { radix, base };

beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
});

const COLUMNS = [
  { key: 'name', header: 'Name' },
  { key: 'qty', header: 'Qty', type: 'number' as const },
  { key: 'paid', header: 'Paid', type: 'checkbox' as const },
];

const ROWS = [
  { name: 'Pens', qty: 4, paid: false },
  { name: 'Paper', qty: 10, paid: true },
];

describe.each(Object.entries(registry))('DataGrid values (%s)', (_, { parseCellValue, serializeRange }) => {
  it('should parse typed text into the column type', () => {
    expect(parseCellValue({ key: 'n', header: 'N', type: 'number' }, '$1,250.5')).toBe(1250.5);
    expect(parseCellValue({ key: 'n', header: 'N', type: 'number' }, 'abc')).toBeNull();
    expect(parseCellValue({ key: 's', header: 'S', type: 'select', options: ['A'] }, 'B')).toBeNull();
    expect(parseCellValue({ key: 'n', header: 'N', type: 'number' }, '12,5')).toBe(12.5);
    expect(parseCellValue({ key: 'n', header: 'N', type: 'number' }, '١٢٫٥')).toBe(12.5);
    expect(parseCellValue({ key: 'c', header: 'C', type: 'checkbox' }, 'yes')).toBe(true);
  });
  it('should copy a range as tab separated rows', () => {
    expect(serializeRange(ROWS, COLUMNS, { top: 0, bottom: 1, left: 0, right: 1 })).toBe('Pens\t4\nPaper\t10');
  });
});

describe.each(Object.entries(registry))('DataGrid editing (%s)', (_, { DataGrid, DataGridTable }) => {
  it('should edit a cell by typing and move down on Enter', async () => {
    const user = userEvent.setup();
    const onRowsChange = vi.fn();
    render(
      <DataGrid columns={COLUMNS} defaultRows={ROWS} onRowsChange={onRowsChange}>
        <DataGridTable />
      </DataGrid>,
    );
    await user.click(screen.getByText('4'));
    await user.keyboard('7{Enter}');
    expect(onRowsChange).toHaveBeenLastCalledWith([{ ...ROWS[0], qty: 7 }, ROWS[1]]);
    expect(screen.getByText('10').closest('td')).toHaveAttribute('data-active');
  });
  it('should cancel an edit on Escape', async () => {
    const user = userEvent.setup();
    const onRowsChange = vi.fn();
    render(
      <DataGrid columns={COLUMNS} defaultRows={ROWS} onRowsChange={onRowsChange}>
        <DataGridTable />
      </DataGrid>,
    );
    await user.click(screen.getByText('Pens'));
    await user.keyboard('Pencils{Escape}');
    expect(onRowsChange).not.toHaveBeenCalled();
    expect(screen.getByText('Pens')).toBeInTheDocument();
  });
  it('should keep the editor open on text a number cell cannot hold', async () => {
    const user = userEvent.setup();
    const onRowsChange = vi.fn();
    render(
      <DataGrid columns={COLUMNS} defaultRows={ROWS} onRowsChange={onRowsChange}>
        <DataGridTable />
      </DataGrid>,
    );
    await user.click(screen.getByText('4'));
    await user.keyboard('12a{Enter}');
    const editor = screen.getByRole('textbox', { name: 'Qty' });
    expect(editor).toHaveValue('12a');
    expect(editor).toHaveAttribute('aria-invalid', 'true');

    await user.keyboard('{Backspace}{Enter}');
    expect(onRowsChange).toHaveBeenLastCalledWith([{ ...ROWS[0], qty: 12 }, ROWS[1]]);
  });
  it('should leave focus where the user clicked and drop unreadable text', async () => {
    const user = userEvent.setup();
    render(
      <>
        <DataGrid columns={COLUMNS} defaultRows={ROWS}>
          <DataGridTable />
        </DataGrid>
        <input aria-label="Notes" />
      </>,
    );
    await user.click(screen.getByText('4'));
    await user.keyboard('12a');
    await user.click(screen.getByRole('textbox', { name: 'Notes' }));
    expect(screen.getByRole('textbox', { name: 'Notes' })).toHaveFocus();
    expect(screen.getByText('4')).toBeInTheDocument();
  });
  it('should skip pasted cells a column cannot hold', async () => {
    const user = userEvent.setup();
    const onRowsChange = vi.fn();
    render(
      <DataGrid columns={COLUMNS} defaultRows={ROWS} onRowsChange={onRowsChange}>
        <DataGridTable />
      </DataGrid>,
    );
    await user.click(screen.getByText('4'));
    await user.paste('n/a\n25');
    expect(onRowsChange).toHaveBeenLastCalledWith([ROWS[0], { ...ROWS[1], qty: 25 }]);
  });
  it('should clear the selected cells', async () => {
    const user = userEvent.setup();
    render(
      <DataGrid columns={COLUMNS} defaultRows={ROWS}>
        <DataGridTable />
      </DataGrid>,
    );
    await user.click(screen.getByText('Pens'));
    await user.keyboard('{Delete}');
    expect(screen.queryByText('Pens')).not.toBeInTheDocument();
  });
});

describe.each(Object.entries(registry))(
  'DataGrid selection and rows (%s)',
  (_, { DataGrid, DataGridAddRow, DataGridSelectionSummary, DataGridTable }) => {
    it('should sum the selected numbers', async () => {
      const user = userEvent.setup();
      render(
        <DataGrid columns={COLUMNS} defaultRows={ROWS}>
          <DataGridTable />
          <DataGridSelectionSummary />
        </DataGrid>,
      );
      await user.click(screen.getByText('4'));
      await user.keyboard('{Shift>}{ArrowDown}{/Shift}');
      expect(screen.getByText('2 selected, sum 14')).toBeInTheDocument();
    });
    it('should append a row', async () => {
      const user = userEvent.setup();
      render(
        <DataGrid columns={COLUMNS} defaultRows={ROWS}>
          <DataGridTable />
          <DataGridAddRow />
        </DataGrid>,
      );
      await user.click(screen.getByRole('button', { name: 'Add row' }));
      const grid = screen.getByRole('grid');
      expect(within(grid).getAllByRole('row')).toHaveLength(4);
    });
  },
);
