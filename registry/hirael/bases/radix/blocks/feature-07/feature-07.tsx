import type * as React from 'react';
import { Check, RotateCw, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

const YAML_LINES = [
  { n: 44, text: 'deploy:', depth: 0 },
  { n: 45, text: 'needs: [build, test]', depth: 1 },
  { n: 46, text: 'steps:', depth: 1 },
  { n: 47, text: '- run: pnpm migrate', depth: 1, error: true },
  { n: 48, text: '- run: pnpm deploy', depth: 2 },
] as const;

const YamlSprawl = () => (
  <div className="flex flex-col gap-1 text-xs tabular-nums">
    {YAML_LINES.map((line) => (
      <div
        key={line.n}
        className={cn('flex gap-3 rounded-sm px-1.5 py-0.5', 'error' in line && 'bg-destructive/10 text-destructive')}
      >
        <span className={cn('w-5 text-end', 'error' in line ? 'text-destructive' : 'text-muted-foreground/60')}>
          {line.n}
        </span>
        <span style={{ paddingInlineStart: `${line.depth}rem` }}>{line.text}</span>
      </div>
    ))}
    <p className="mt-1 px-1.5 text-destructive">Line 47: bad indentation</p>
  </div>
);

const RUNS = [
  { id: 412, passed: false, note: 'migrate exited 1' },
  { id: 413, passed: false, note: 'Re-run, same error' },
  { id: 414, passed: true, note: 'Re-run, passed. Nobody knows why' },
] as const;

const RerunAndHope = () => (
  <ul className="flex flex-col gap-2 text-xs">
    {RUNS.map((run) => (
      <li key={run.id} className="flex items-center gap-2.5 rounded-md border border-border bg-background px-2.5 py-2">
        <span
          className={cn(
            'flex size-4 shrink-0 items-center justify-center rounded-full',
            run.passed ? 'bg-foreground text-background' : 'bg-destructive/15 text-destructive',
          )}
        >
          {run.passed ? <Check aria-hidden className="size-2.5" /> : <X aria-hidden className="size-2.5" />}
        </span>
        <span className="font-medium tabular-nums">Run #{run.id}</span>
        <span className="truncate text-muted-foreground">{run.note}</span>
        {!run.passed && <RotateCw aria-hidden className="ms-auto size-3 shrink-0 text-muted-foreground" />}
      </li>
    ))}
  </ul>
);

const MESSAGES = [
  { who: 'JD', text: 'How does staging get deployed again?', own: false },
  { who: 'MM', text: 'Ask Richard, he wrote the file.', own: true },
  { who: 'JD', text: 'He is on leave until Monday.', own: false },
] as const;

const NoSharedPicture = () => (
  <ul className="flex flex-col gap-2 text-xs">
    {MESSAGES.map((message) => (
      <li key={message.text} className={cn('flex items-end gap-2', message.own && 'flex-row-reverse')}>
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[0.625rem] font-medium text-muted-foreground">
          {message.who}
        </span>
        <span
          className={cn(
            'max-w-[80%] rounded-lg px-2.5 py-1.5',
            message.own ? 'bg-primary text-primary-foreground' : 'border border-border bg-background',
          )}
        >
          {message.text}
        </span>
      </li>
    ))}
  </ul>
);

const CHALLENGES = [
  {
    scene: YamlSprawl,
    title: 'YAML sprawl',
    description:
      'Pipelines grow into hundred-line files nobody wants to touch. One wrong indent and the whole run fails.',
  },
  {
    scene: RerunAndHope,
    title: 'Rerun and hope',
    description:
      'A red build with no context turns debugging into rerunning. The failing step should be obvious at a glance.',
  },
  {
    scene: NoSharedPicture,
    title: 'No shared picture',
    description: 'Only the person who wrote the config knows how it flows. Everyone else reads logs after the fact.',
  },
];

const Feature07 = () => {
  return (
    <section
      data-slot="feature"
      className="flex w-full flex-col justify-center gap-12 bg-background px-6 py-16 md:px-10 md:py-24"
    >
      <div data-slot="feature-header" className="mx-auto flex max-w-3xl flex-col gap-4 text-center">
        <Badge
          variant="outline"
          className="mx-auto animate-in duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both fade-in slide-in-from-bottom-4 motion-reduce:animate-none"
        >
          The problem
        </Badge>
        <h2
          style={stagger(1)}
          className={cn(ENTER, 'font-serif text-3xl font-medium tracking-tight md:text-4xl lg:text-5xl')}
        >
          Work you can&apos;t see <span className="text-muted-foreground">is work you can&apos;t trust</span>
        </h2>
        <p
          style={stagger(2)}
          className={cn(ENTER, 'mx-auto text-sm leading-relaxed text-muted-foreground md:text-base')}
        >
          Configuration as text scales badly once pipelines branch, fan out and gate deployments. The shape of the
          workflow disappears into the file.
        </p>
      </div>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 md:grid-cols-3">
        {CHALLENGES.map((challenge, i) => (
          <div
            key={challenge.title}
            data-slot="feature-card"
            style={stagger(i, 60, 180)}
            className={cn(ENTER, 'flex flex-col gap-6 rounded-xl border border-border bg-card p-3 pb-6')}
          >
            <div
              data-slot="feature-card-scene"
              aria-hidden
              className="flex h-44 flex-col justify-center overflow-hidden rounded-lg border border-border bg-muted/40 p-4"
            >
              <challenge.scene />
            </div>
            <div className="flex flex-col gap-1.5 px-3">
              <span className="text-xs text-muted-foreground tabular-nums">
                {String(i + 1).padStart(2, '0')} / {String(CHALLENGES.length).padStart(2, '0')}
              </span>
              <h3 className="text-lg font-medium text-foreground">{challenge.title}</h3>
              <p className="text-sm leading-relaxed text-pretty text-muted-foreground">{challenge.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Feature07;
