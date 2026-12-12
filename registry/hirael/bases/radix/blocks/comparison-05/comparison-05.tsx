'use client';

import * as React from 'react';

import { cn } from '@/lib/utils';
import { ToggleGroup, ToggleGroupItem } from '@/registry/hirael/bases/radix/ui/toggle-group';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in slide-in-from-bottom-1 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

const TOOLS = ['Hirael', 'Hosted CI', 'Self-hosted runner', 'Legacy build farm'] as const;

const METRICS = [
  {
    value: 'full',
    label: 'Full build',
    description: 'A clean build of the whole monorepo with an empty cache.',
    seconds: [94, 312, 268, 541],
  },
  {
    value: 'incremental',
    label: 'Incremental',
    description: 'One file changed in a shared package, with a warm cache.',
    seconds: [11, 74, 52, 166],
  },
  {
    value: 'tests',
    label: 'Test suite',
    description: 'All 4,800 tests, split across the machines each tool offers.',
    seconds: [63, 188, 205, 397],
  },
] as const;

type MetricValue = (typeof METRICS)[number]['value'];

const isMetric = (value: unknown): value is MetricValue => METRICS.some((metric) => metric.value === value);

const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;

  return minutes === 0 ? `${rest}s` : `${minutes}m ${String(rest).padStart(2, '0')}s`;
};

const spokenDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  const parts = [minutes > 0 && `${minutes} minute${minutes === 1 ? '' : 's'}`, `${rest} seconds`];

  return parts.filter(Boolean).join(' ');
};

const Comparison05 = () => {
  const [metricValue, setMetricValue] = React.useState<MetricValue>('full');
  const metric = METRICS.find((item) => item.value === metricValue) ?? METRICS[0];
  const ours = metric.seconds[0];
  const slowest = Math.max(...metric.seconds);
  const nextBest = Math.min(...metric.seconds.slice(1));
  const speedup = (nextBest / ours).toFixed(1);

  return (
    <section data-slot="comparison" className="bg-background px-6 py-20 sm:py-28 md:px-10">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-12">
        <div data-slot="comparison-header" className="flex flex-col items-center gap-5 text-center">
          <span className={cn(ENTER, 'text-xs text-muted-foreground uppercase')}>Benchmarks</span>
          <h2
            style={stagger(1)}
            className={cn(ENTER, 'max-w-2xl font-serif text-4xl leading-[1.04] font-medium tracking-tight sm:text-5xl')}
          >
            Faster on the work you run every day
          </h2>
          <p
            style={stagger(2)}
            className={cn(ENTER, 'max-w-xl text-base text-pretty text-muted-foreground sm:text-lg')}
          >
            The same repository on the same 8-core machine, timed across 50 runs. Shorter bars are better.
          </p>
        </div>

        <div
          data-slot="comparison-benchmark"
          style={stagger(3)}
          className={cn(ENTER, 'flex flex-col gap-8 rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8')}
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div key={metric.value} className={cn(SWAP, 'flex flex-col gap-1')}>
              <p className="text-4xl font-semibold tracking-tight tabular-nums">
                <span dir="auto">{speedup}x faster</span>
              </p>
              <p className="text-sm text-muted-foreground">than the next best on {metric.label.toLowerCase()}</p>
            </div>
            <ToggleGroup
              data-slot="comparison-metric"
              type="single"
              variant="outline"
              size="sm"
              value={metricValue}
              onValueChange={(value) => {
                if (isMetric(value)) setMetricValue(value);
              }}
              aria-label="Benchmark"
            >
              {METRICS.map((option) => (
                <ToggleGroupItem key={option.value} value={option.value}>
                  {option.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <ol aria-label={`${metric.label} times`} className="flex flex-col gap-5">
            {TOOLS.map((tool, index) => {
              const seconds = metric.seconds[index];
              const isOurs = index === 0;

              return (
                <li key={tool} className="grid gap-2 sm:grid-cols-[10rem_1fr] sm:items-center sm:gap-4">
                  <span className={cn('text-sm', isOurs ? 'font-semibold' : 'text-muted-foreground')}>{tool}</span>
                  <div className="flex items-center gap-3">
                    <div aria-hidden className="h-7 flex-1">
                      <div
                        className={cn(
                          'h-full rounded-sm transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                          isOurs ? 'bg-primary' : 'bg-muted-foreground/25',
                        )}
                        style={{ width: `${Math.max((seconds / slowest) * 100, 2)}%` }}
                      />
                    </div>
                    <span
                      className={cn(
                        'w-16 shrink-0 text-end text-sm tabular-nums',
                        isOurs ? 'font-semibold' : 'text-muted-foreground',
                      )}
                    >
                      <span aria-hidden dir="auto">
                        {formatDuration(seconds)}
                      </span>
                      <span className="sr-only">{spokenDuration(seconds)}</span>
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>

          <details className="group border-t border-border pt-5 text-sm">
            <summary className="cursor-pointer text-muted-foreground transition-colors marker:content-none hover:text-foreground">
              How we measured
            </summary>
            <div className="mt-3 flex flex-col gap-2 text-pretty text-muted-foreground">
              <p>{metric.description}</p>
              <p>
                Each tool ran its recommended setup on its default plan. We report the median of 50 runs, taken over
                five days to even out noisy neighbours. The repository and the scripts are public, so you can run them
                yourself.
              </p>
            </div>
          </details>
        </div>
      </div>
    </section>
  );
};

export default Comparison05;
