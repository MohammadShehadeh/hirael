'use client';

import * as React from 'react';
import { Brain, CircleCheck, CircleX, MessageSquareText, RotateCcw, Wrench } from 'lucide-react';

import { cn } from '@/lib/utils';
import { ToolCall, type ToolCallStatus } from '@/registry/hirael/bases/radix/components/tool-call';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in slide-in-from-bottom-2 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

type StepKind = 'thinking' | 'tool' | 'answer';
type Decision = 'pending' | 'approved' | 'denied';

interface Step {
  id: string;
  kind: StepKind;
  label: string;
  start: number;
  duration: number;
  tokens: number;
  detail: string;
  input?: unknown;
  output?: unknown;
  /** Waits for a person before it runs. */
  needsApproval?: boolean;
}

const BASE_STEPS: Step[] = [
  {
    id: 's1',
    kind: 'thinking',
    label: 'Plan',
    start: 0,
    duration: 1800,
    tokens: 412,
    detail:
      'The user wants last week’s failed payments followed up. I need the failed charges, the customers behind them, then a draft email for each. Sending email needs approval.',
  },
  {
    id: 's2',
    kind: 'tool',
    label: 'query_payments',
    start: 1800,
    duration: 2400,
    tokens: 236,
    detail: 'Read failed charges from the billing database.',
    input: { status: 'failed', from: '2027-01-04', to: '2027-01-10' },
    output: { count: 3, total: 'USD 1,247.00' },
  },
  {
    id: 's3',
    kind: 'tool',
    label: 'lookup_customers',
    start: 4200,
    duration: 1300,
    tokens: 188,
    detail: 'Matched each charge to a customer record.',
    input: { ids: ['cus_41', 'cus_77', 'cus_90'] },
    output: [
      { name: 'Jane Doe', plan: 'Team' },
      { name: 'John Doe', plan: 'Pro' },
      { name: 'Richard Roe', plan: 'Pro' },
    ],
  },
  {
    id: 's4',
    kind: 'thinking',
    label: 'Draft emails',
    start: 5500,
    duration: 3100,
    tokens: 1306,
    detail:
      'Three short, friendly emails with a link to update the card. Jane is on the Team plan, so her email mentions that her teammates keep access for 7 days.',
  },
  {
    id: 's5',
    kind: 'tool',
    label: 'send_email',
    start: 8600,
    duration: 900,
    tokens: 94,
    detail: 'Sends the three drafts from billing@hirael.com.',
    input: {
      to: ['jane@northwind.example', 'john@acme.example', 'richard@globex.example'],
      template: 'payment-failed',
    },
    output: { sent: 3 },
    needsApproval: true,
  },
];

const ANSWER: Record<Exclude<Decision, 'pending'>, string> = {
  approved:
    'Done. Three customers had failed payments last week, USD 1,247 in total. Each got an email with a link to update their card.',
  denied: 'I didn’t send anything. The three drafts are saved, so you can review and send them yourself from Billing.',
};

const COST_PER_1K_TOKENS = 0.003;

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}s`;

const KIND_ICON: Record<StepKind, typeof Brain> = { thinking: Brain, tool: Wrench, answer: MessageSquareText };

const stepsFor = (decision: Decision): Step[] => {
  if (decision === 'pending') return BASE_STEPS;
  const steps =
    decision === 'denied'
      ? BASE_STEPS.map((step) => (step.needsApproval ? { ...step, duration: 0 } : step))
      : BASE_STEPS;
  const last = steps[steps.length - 1];

  return [
    ...steps,
    {
      id: 's6',
      kind: 'answer',
      label: 'Answer',
      start: last.start + last.duration,
      duration: 1400,
      tokens: 158,
      detail: ANSWER[decision],
    },
  ];
};

const toolStatus = (step: Step, decision: Decision): ToolCallStatus => {
  if (!step.needsApproval) return 'done';
  if (decision === 'pending') return 'approval';

  return decision === 'approved' ? 'done' : 'denied';
};

interface RunStatus {
  label: string;
  tone: string;
  dot: string;
}

const RUN_STATUS: Record<Decision, RunStatus> = {
  pending: { label: 'Waiting for approval', tone: 'text-warning', dot: 'bg-warning animate-pulse' },
  approved: { label: 'Completed', tone: 'text-success', dot: 'bg-success' },
  denied: { label: 'Stopped by you', tone: 'text-muted-foreground', dot: 'bg-muted-foreground' },
};

const KIND_BAR: Record<StepKind, string> = { thinking: 'bg-chart-2', tool: 'bg-chart-1', answer: 'bg-success' };

const LEGEND = [
  { label: 'Thinking', dot: 'bg-chart-2' },
  { label: 'Tool call', dot: 'bg-chart-1' },
  { label: 'Answer', dot: 'bg-success' },
];

const tokenCount = new Intl.NumberFormat('en-US');

type StepState = 'waiting' | 'skipped' | 'ran';

const stepState = (step: Step, decision: Decision): StepState => {
  if (!step.needsApproval || decision === 'approved') return 'ran';

  return decision === 'pending' ? 'waiting' : 'skipped';
};

const STATE_BAR: Record<StepState, string | undefined> = {
  waiting: 'animate-pulse bg-warning',
  skipped: 'bg-muted-foreground/40',
  ran: undefined,
};

interface RunStatsProps {
  decision: Decision;
  total: number;
  tokens: number;
}

const RunStats = ({ decision, total, tokens }: RunStatsProps) => {
  const status = RUN_STATUS[decision];
  const stats = [
    {
      term: 'Status',
      value: (
        <span key={decision} className={cn(SWAP, 'flex items-center gap-2', status.tone)}>
          <span aria-hidden className={cn('size-2 rounded-full', status.dot)} />
          {status.label}
        </span>
      ),
    },
    { term: 'Duration', value: seconds(total) },
    { term: 'Tokens', value: tokenCount.format(tokens) },
    { term: 'Cost', value: `$${((tokens / 1000) * COST_PER_1K_TOKENS).toFixed(4)}` },
  ];

  return (
    <dl
      style={stagger(1)}
      className={cn(
        ENTER,
        'grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4',
      )}
    >
      {stats.map((item) => (
        <div key={item.term} className="flex flex-col gap-1 bg-card px-4 py-3">
          <dt className="text-xs text-muted-foreground">{item.term}</dt>
          <dd className="text-sm font-medium tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
};

interface StepRowProps {
  step: Step;
  state: StepState;
  total: number;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

const StepRow = ({ step, state, total, isSelected, onSelect }: StepRowProps) => {
  const Icon = KIND_ICON[step.kind];
  const width = state === 'ran' ? `${Math.max((step.duration / total) * 100, 1)}%` : '0.5rem';

  return (
    <li className={step.kind === 'answer' ? SWAP : undefined}>
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={() => onSelect(step.id)}
        className={cn(
          'grid w-full grid-cols-[minmax(0,11rem)_1fr_3.5rem] items-center gap-3 rounded-md px-2 py-2 text-start text-sm transition-colors outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring',
          isSelected && 'bg-muted hover:bg-muted',
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <span className={cn('truncate', step.kind === 'tool' && 'text-muted-foreground')}>{step.label}</span>
        </span>
        <span className="relative h-2 rounded-full bg-muted">
          <span
            className={cn('absolute inset-y-0 rounded-full', KIND_BAR[step.kind], STATE_BAR[state])}
            style={{ insetInlineStart: `${(step.start / total) * 100}%`, width }}
          />
        </span>
        <span className="text-end text-xs text-muted-foreground tabular-nums">
          {state === 'ran' ? seconds(step.duration) : state}
        </span>
      </button>
    </li>
  );
};

interface StepListProps {
  steps: Step[];
  decision: Decision;
  total: number;
  selectedId: string;
  onSelect: (id: string) => void;
}

const StepList = ({ steps, decision, total, selectedId, onSelect }: StepListProps) => (
  <div className="flex min-w-0 flex-col border-b border-border lg:border-e lg:border-b-0">
    <div className="flex items-center justify-between border-b border-border px-4 py-2.5 text-xs text-muted-foreground">
      <span>{steps.length} steps</span>
      <span className="tabular-nums">{seconds(total)}</span>
    </div>
    <ol aria-label="Steps" className="flex flex-col p-2">
      {steps.map((step) => (
        <StepRow
          key={step.id}
          step={step}
          state={stepState(step, decision)}
          total={total}
          isSelected={selectedId === step.id}
          onSelect={onSelect}
        />
      ))}
    </ol>
    <div className="mt-auto flex flex-wrap gap-4 border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
      {LEGEND.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <span aria-hidden className={cn('size-2 rounded-full', item.dot)} />
          {item.label}
        </span>
      ))}
    </div>
  </div>
);

interface StepDetailProps {
  step: Step;
  decision: Decision;
  onDecide: (decision: Decision) => void;
}

const StepDetail = ({ step, decision, onDecide }: StepDetailProps) => {
  const status = toolStatus(step, decision);
  const isApproved = decision === 'approved';

  return (
    <div className={cn(SWAP, 'flex min-w-0 flex-col gap-4 p-5')} aria-live="polite">
      <div className="flex items-center justify-between gap-3">
        <h3 className="truncate font-medium">{step.label}</h3>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {step.tokens} tokens, {seconds(step.duration)}
        </span>
      </div>
      {step.kind === 'tool' && (
        <ToolCall
          name={step.label}
          status={status}
          input={step.input}
          output={status === 'done' ? step.output : undefined}
          durationMs={step.needsApproval && !isApproved ? undefined : step.duration}
          defaultOpen
          onApprove={() => onDecide('approved')}
          onDeny={() => onDecide('denied')}
        />
      )}
      <p className="text-sm leading-relaxed text-pretty text-muted-foreground">{step.detail}</p>
      {step.kind === 'answer' && (
        <p className="flex items-center gap-2 text-sm">
          {isApproved && <CircleCheck aria-hidden className="size-4 text-success" />}
          {!isApproved && <CircleX aria-hidden className="size-4 text-muted-foreground" />}
          {isApproved ? 'Sent 3 emails' : 'Nothing was sent'}
        </p>
      )}
    </div>
  );
};

const AgentRun01 = () => {
  const [decision, setDecision] = React.useState<Decision>('pending');
  const [selectedId, setSelectedId] = React.useState('s5');
  const steps = stepsFor(decision);
  const selected = steps.find((step) => step.id === selectedId) ?? steps[0];
  const total = steps.reduce((end, step) => Math.max(end, step.start + step.duration), 0);
  const tokens = steps.reduce((sum, step) => sum + step.tokens, 0);

  const handleDecide = (next: Decision) => {
    setDecision(next);
    setSelectedId('s6');
  };

  const handleRerun = () => {
    setDecision('pending');
    setSelectedId('s5');
  };

  return (
    <section data-slot="agent-run" className="bg-background px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header data-slot="agent-run-header" className="flex flex-col gap-4">
          <div className={cn(ENTER, 'flex flex-wrap items-center justify-between gap-3')}>
            <div className="flex flex-col gap-1">
              <span className="text-sm text-muted-foreground">Run 8f2c, Billing agent</span>
              <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Follow up on last week’s failed payments
              </h2>
            </div>
            <Button type="button" variant="outline" size="sm" disabled={decision === 'pending'} onClick={handleRerun}>
              <RotateCcw />
              Run again
            </Button>
          </div>
          <RunStats decision={decision} total={total} tokens={tokens} />
        </header>
        <div
          style={stagger(2)}
          className={cn(
            ENTER,
            'grid overflow-hidden rounded-xl border border-border bg-card text-card-foreground lg:grid-cols-[1fr_24rem]',
          )}
        >
          <StepList steps={steps} decision={decision} total={total} selectedId={selected.id} onSelect={setSelectedId} />
          <StepDetail key={selected.id + decision} step={selected} decision={decision} onDecide={handleDecide} />
        </div>
      </div>
    </section>
  );
};

export default AgentRun01;
