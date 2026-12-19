'use client';

import { addEdge, useEdgesState, useNodesState, type Connection, type Edge } from '@xyflow/react';
import { Bot, GitBranch, Mail, Plus, ScrollText, UserRound, Webhook } from 'lucide-react';

import { useT } from '@/lib/demo-locale';
import {
  FlowCanvas,
  FlowCanvasBackground,
  FlowCanvasControls,
  FlowCanvasMiniMap,
  FlowCanvasPanel,
  type FlowNodeType,
} from '@/registry/hirael/bases/radix/components/flow-canvas';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

type Translate = ReturnType<typeof useT>;

const startingNodes = (t: Translate): FlowNodeType[] => [
  {
    id: 'trigger',
    type: 'flow',
    position: { x: 0, y: 120 },
    data: {
      kind: t({ en: 'Trigger', ar: 'مشغّل' }),
      title: t({ en: 'New support email', ar: 'بريد دعم جديد' }),
      icon: <Webhook />,
      status: 'success',
      isSource: true,
    },
  },
  {
    id: 'classify',
    type: 'flow',
    position: { x: 290, y: 120 },
    data: {
      kind: t({ en: 'Model', ar: 'نموذج' }),
      title: t({ en: 'Classify intent', ar: 'تصنيف الطلب' }),
      description: t({ en: 'Billing, bug or question', ar: 'فوترة أو خلل أو سؤال' }),
      icon: <Bot />,
      status: 'running',
    },
  },
  {
    id: 'branch',
    type: 'flow',
    position: { x: 580, y: 120 },
    data: {
      kind: t({ en: 'Condition', ar: 'شرط' }),
      title: t({ en: 'Is it urgent?', ar: 'هل هو عاجل؟' }),
      icon: <GitBranch />,
    },
  },
  {
    id: 'reply',
    type: 'flow',
    position: { x: 870, y: 20 },
    data: {
      kind: t({ en: 'Action', ar: 'إجراء' }),
      title: t({ en: 'Draft a reply', ar: 'كتابة رد' }),
      icon: <Mail />,
      status: 'idle',
    },
  },
  {
    id: 'escalate',
    type: 'flow',
    position: { x: 870, y: 220 },
    data: {
      kind: t({ en: 'Action', ar: 'إجراء' }),
      title: t({ en: 'Page the on-call', ar: 'تنبيه المناوب' }),
      icon: <UserRound />,
      status: 'idle',
      isSink: true,
    },
  },
];

const startingEdges = (t: Translate): Edge[] => [
  { id: 'trigger-classify', source: 'trigger', target: 'classify', animated: true },
  { id: 'classify-branch', source: 'classify', target: 'branch' },
  { id: 'branch-reply', source: 'branch', target: 'reply', label: t({ en: 'No', ar: 'لا' }) },
  { id: 'branch-escalate', source: 'branch', target: 'escalate', label: t({ en: 'Yes', ar: 'نعم' }) },
];

const FlowCanvasDemo = () => {
  const t = useT();
  const [nodes, setNodes, onNodesChange] = useNodesState<FlowNodeType>(startingNodes(t));
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(startingEdges(t));

  const handleAddStep = () => {
    const id = `log-${nodes.length}`;
    setNodes([
      ...nodes,
      {
        id,
        type: 'flow',
        position: { x: 1160, y: 20 + (nodes.length % 3) * 100 },
        data: {
          kind: t({ en: 'Action', ar: 'إجراء' }),
          title: t({ en: 'Write to log', ar: 'تسجيل في السجل' }),
          icon: <ScrollText />,
          isSink: true,
        },
      },
    ]);
  };

  return (
    <div className="flex w-full max-w-4xl flex-col gap-2">
      <FlowCanvas
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={(connection: Connection) => setEdges((current) => addEdge(connection, current))}
        className="h-[26rem]"
      >
        <FlowCanvasBackground />
        <FlowCanvasControls />
        <FlowCanvasMiniMap className="max-sm:hidden" />
        <FlowCanvasPanel>
          <Button type="button" size="sm" variant="outline" onClick={handleAddStep}>
            <Plus />
            {t({ en: 'Add step', ar: 'إضافة خطوة' })}
          </Button>
        </FlowCanvasPanel>
      </FlowCanvas>
      <p className="text-xs text-muted-foreground tabular-nums">
        {t({
          en: `${nodes.length} steps, ${edges.length} connections. Drag from a dot to connect, select and press Delete to remove.`,
          ar: `${nodes.length} خطوات، ${edges.length} وصلات. اسحب من نقطة للوصل، وحدد ثم اضغط Delete للحذف.`,
        })}
      </p>
    </div>
  );
};

export default FlowCanvasDemo;
