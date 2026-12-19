import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/flow-canvas';
import * as radix from '@/registry/hirael/bases/radix/components/flow-canvas';

const registry = { radix, base };

// React Flow measures its pane and nodes; jsdom has no layout, so these report empty sizes.
beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  globalThis.DOMMatrixReadOnly ??= class {
    m22 = 1;
  } as unknown as typeof DOMMatrixReadOnly;
});

describe.each(Object.entries(registry))('FlowCanvas (%s)', (_, { FlowCanvas }) => {
  it('should render each node with its kind, title and status', () => {
    const { container } = render(
      <FlowCanvas
        nodes={[
          {
            id: 'a',
            type: 'flow',
            position: { x: 0, y: 0 },
            data: { kind: 'Trigger', title: 'New email', status: 'success', isSource: true },
          },
          { id: 'b', type: 'flow', position: { x: 200, y: 0 }, data: { title: 'Classify', status: 'error' } },
        ]}
        edges={[{ id: 'a-b', source: 'a', target: 'b' }]}
      />,
    );
    expect(screen.getByText('Trigger')).toBeInTheDocument();
    expect(screen.getByText('New email')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="flow-node"][data-status="error"]')).toBeInTheDocument();
  });

  it('should leave out the input handle of a source node', () => {
    const { container } = render(
      <FlowCanvas
        nodes={[{ id: 'a', type: 'flow', position: { x: 0, y: 0 }, data: { title: 'Start', isSource: true } }]}
        edges={[]}
      />,
    );
    expect(container.querySelectorAll('.react-flow__handle-left')).toHaveLength(0);
    expect(container.querySelectorAll('.react-flow__handle-right')).toHaveLength(1);
  });
});
