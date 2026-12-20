import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/diff-viewer';
import * as radix from '@/registry/hirael/bases/radix/components/diff-viewer';

const registry = { radix, base };

const oldSource = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'const total = price;', 'k'].join('\n');
const newSource = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'const total = price * qty;', 'k', 'l'].join('\n');

describe.each(Object.entries(registry))('computeDiffLines (%s)', (_, { computeDiffLines }) => {
  it('should number lines on the side they exist on', () => {
    const lines = computeDiffLines('a\nb\n', 'a\nc\n');
    expect(lines.map(({ kind, oldNumber, newNumber }) => [kind, oldNumber, newNumber])).toEqual([
      ['context', 1, 1],
      ['removed', 2, undefined],
      ['added', undefined, 2],
    ]);
  });
  it('should mark only the changed words of an edited line', () => {
    const [, , added] = computeDiffLines('a\nconst x = 1;\n', 'a\nconst x = 2;\n');
    expect(added.segments.filter((segment) => segment.changed).map((segment) => segment.text)).toEqual(['2']);
  });
});

describe.each(Object.entries(registry))(
  'DiffViewer (%s)',
  (_, { DiffViewer, DiffViewerContent, DiffViewerHeader, DiffViewerStats, DiffViewerViewToggle }) => {
    it('should count additions and removals', () => {
      render(
        <DiffViewer oldValue={oldSource} newValue={newSource}>
          <DiffViewerHeader>
            <DiffViewerStats />
          </DiffViewerHeader>
        </DiffViewer>,
      );
      expect(screen.getByText('+2')).toBeInTheDocument();
      expect(screen.getByText('-1')).toBeInTheDocument();
    });
    it('should fold unchanged lines and show them on request', async () => {
      const user = userEvent.setup();
      render(
        <DiffViewer oldValue={oldSource} newValue={newSource} context={2}>
          <DiffViewerContent />
        </DiffViewer>,
      );
      expect(screen.queryByText('a')).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Show 8 unchanged lines' }));
      expect(screen.getByText('a')).toBeInTheDocument();
    });
    it('should switch to side by side', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <DiffViewer oldValue={oldSource} newValue={newSource}>
          <DiffViewerHeader>
            <DiffViewerViewToggle />
          </DiffViewerHeader>
          <DiffViewerContent />
        </DiffViewer>,
      );
      await user.click(screen.getByRole('radio', { name: 'Split' }));
      expect(container.querySelector('[data-slot="diff-viewer"]')).toHaveAttribute('data-view', 'split');
    });
    it('should say so when nothing changed', () => {
      render(
        <DiffViewer oldValue="same" newValue="same">
          <DiffViewerContent />
        </DiffViewer>,
      );
      expect(screen.getByText('No changes')).toBeInTheDocument();
    });
  },
);
