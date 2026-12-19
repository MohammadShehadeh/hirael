'use client';

import * as React from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MiniMap,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  type BackgroundProps,
  type ControlProps,
  type MiniMapProps,
  type Node,
  type NodeProps,
  type NodeTypes,
  type PanelProps,
  type ReactFlowProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { cn } from '@/lib/utils';

// React Flow reads its colours from these variables, so pointing them at the theme tokens restyles every part.
// The cast is needed because React's CSSProperties has no index signature for custom properties.
const THEME = {
  '--xy-background-color': 'transparent',
  '--xy-background-pattern-dots-color': 'var(--border)',
  '--xy-background-pattern-lines-color': 'var(--border)',
  '--xy-edge-stroke': 'var(--muted-foreground)',
  '--xy-edge-stroke-selected': 'var(--primary)',
  '--xy-edge-stroke-width': '1.5',
  '--xy-connectionline-stroke': 'var(--primary)',
  '--xy-edge-label-background-color': 'var(--background)',
  '--xy-edge-label-color': 'var(--foreground)',
  '--xy-handle-background-color': 'var(--background)',
  '--xy-handle-border-color': 'var(--muted-foreground)',
  '--xy-controls-button-background-color': 'var(--card)',
  '--xy-controls-button-background-color-hover': 'var(--accent)',
  '--xy-controls-button-color': 'var(--foreground)',
  '--xy-controls-button-color-hover': 'var(--accent-foreground)',
  '--xy-controls-button-border-color': 'var(--border)',
  '--xy-controls-box-shadow': 'none',
  '--xy-minimap-background-color': 'var(--card)',
  '--xy-minimap-mask-background-color': 'color-mix(in oklch, var(--muted) 70%, transparent)',
  '--xy-minimap-node-background-color': 'var(--muted-foreground)',
  '--xy-selection-background-color': 'color-mix(in oklch, var(--primary) 8%, transparent)',
  '--xy-selection-border': '1px dashed var(--primary)',
  '--xy-attribution-background-color': 'transparent',
} as React.CSSProperties;

export type FlowNodeStatus = 'idle' | 'running' | 'success' | 'error';

export interface FlowNodeData extends Record<string, unknown> {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  /** Small label above the title, such as the node's kind. */
  kind?: string;
  status?: FlowNodeStatus;
  /** Hides the input handle, for a node that starts the flow. */
  isSource?: boolean;
  /** Hides the output handle, for a node that ends the flow. */
  isSink?: boolean;
}

export type FlowNodeType = Node<FlowNodeData, 'flow'>;

const STATUS_DOT: Record<FlowNodeStatus, string> = {
  idle: 'bg-muted-foreground/40',
  running: 'bg-info animate-pulse motion-reduce:animate-none',
  success: 'bg-success',
  error: 'bg-destructive',
};

const HANDLE = 'size-2.5! border-[1.5px]!';

const FlowNode = ({ data, selected }: NodeProps<FlowNodeType>) => {
  return (
    <div
      data-slot="flow-node"
      data-selected={selected || undefined}
      data-status={data.status}
      className={cn(
        'flex w-56 items-start gap-3 rounded-lg border border-border bg-card p-3 text-card-foreground shadow-xs transition-[border-color,box-shadow]',
        selected && 'border-primary ring-[3px] ring-ring/30',
      )}
    >
      {!data.isSource && <Handle type="target" position={Position.Left} className={HANDLE} />}
      {data.icon && (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground [&_svg]:size-4">
          {data.icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        {data.kind && <span className="text-xs text-muted-foreground">{data.kind}</span>}
        <span className="truncate text-sm font-medium">{data.title}</span>
        {data.description && <span className="line-clamp-2 text-xs text-muted-foreground">{data.description}</span>}
      </span>
      {data.status && (
        <span
          aria-label={data.status}
          role="img"
          className={cn('mt-1 size-2 shrink-0 rounded-full', STATUS_DOT[data.status])}
        />
      )}
      {!data.isSink && <Handle type="source" position={Position.Right} className={HANDLE} />}
    </div>
  );
};

const DEFAULT_NODE_TYPES: NodeTypes = { flow: FlowNode };

export type FlowCanvasProps<NodeType extends Node = Node> = ReactFlowProps<NodeType>;

const FlowCanvas = <NodeType extends Node = Node>({
  nodeTypes,
  className,
  style,
  fitView = true,
  ...props
}: FlowCanvasProps<NodeType>) => {
  return (
    <ReactFlowProvider>
      <div
        data-slot="flow-canvas"
        dir="ltr"
        className={cn('relative h-96 w-full overflow-hidden rounded-lg border border-border bg-background', className)}
        style={{ ...THEME, ...style }}
      >
        <ReactFlow<NodeType>
          nodeTypes={{ ...DEFAULT_NODE_TYPES, ...nodeTypes }}
          fitView={fitView}
          deleteKeyCode={['Backspace', 'Delete']}
          {...props}
        />
      </div>
    </ReactFlowProvider>
  );
};

const FlowCanvasBackground = ({ variant = BackgroundVariant.Dots, gap = 16, size = 1, ...props }: BackgroundProps) => {
  return <Background variant={variant} gap={gap} size={size} {...props} />;
};

const FlowCanvasControls = ({ showInteractive = false, className, ...props }: ControlProps) => {
  return (
    <Controls
      showInteractive={showInteractive}
      className={cn('overflow-hidden rounded-md border border-border', className)}
      {...props}
    />
  );
};

const FlowCanvasMiniMap = ({ pannable = true, zoomable = true, className, ...props }: MiniMapProps) => {
  return (
    <MiniMap
      pannable={pannable}
      zoomable={zoomable}
      className={cn('overflow-hidden rounded-md border border-border', className)}
      {...props}
    />
  );
};

const FlowCanvasPanel = ({ position = 'top-left', className, ...props }: PanelProps) => {
  return <Panel position={position} className={cn('flex items-center gap-2', className)} {...props} />;
};

export { FlowCanvas, FlowCanvasBackground, FlowCanvasControls, FlowCanvasMiniMap, FlowCanvasPanel, FlowNode };
