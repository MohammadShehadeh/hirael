'use client';

import * as React from 'react';
import { CircleDollarSign, FlaskConical, UserMinus, Users } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';

import { cn } from '@/lib/utils';
import { Meter, MeterHeader, MeterLabel, MeterTrack, MeterValue } from '@/registry/hirael/bases/radix/components/meter';
import {
  MetricCard,
  MetricCardFooter,
  MetricCardHeader,
  MetricCardSpark,
  MetricCardTrend,
  MetricCardValue,
  type MetricTone,
} from '@/registry/hirael/bases/radix/components/metric-card';
import { SegmentedControl, SegmentedControlItem } from '@/registry/hirael/bases/radix/components/segmented-control';
import {
  Timeline,
  TimelineContent,
  TimelineDot,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from '@/registry/hirael/bases/radix/components/timeline';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/registry/hirael/bases/radix/ui/chart';
import { useDirection } from '@/registry/hirael/bases/radix/ui/direction';

import { ACTIVITY, CUSTOMERS, initialsOf, money, REVENUE, USAGE } from './data';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-2 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const PANEL = 'flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground';

// Axis text is Latin; an inherited RTL direction would flip its text-anchor into the plot.
const PLOT_TEXT = 'tabular-nums [&_svg_text]:[direction:ltr]';

const chartConfig = {
  revenue: { label: 'Revenue', color: 'var(--chart-1)' },
  expenses: { label: 'Expenses', color: 'var(--chart-2)' },
} satisfies ChartConfig;

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const count = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

const RANGES = { '3m': 3, '6m': 6, '12m': 12 } as const;
type Range = keyof typeof RANGES;

const isRange = (value: string): value is Range => value in RANGES;

interface Kpi {
  label: string;
  icon: React.ReactNode;
  value: string;
  spark: number[];
  delta: string;
  direction: 'up' | 'down';
  tone: MetricTone;
  note: string;
}

const paying = CUSTOMERS.filter((customer) => customer.mrr > 0);
const latest = REVENUE[REVENUE.length - 1];
const previous = REVENUE[REVENUE.length - 2];

const KPIS: readonly Kpi[] = [
  {
    label: 'Revenue this month',
    icon: <CircleDollarSign aria-hidden className="size-3.5" />,
    value: money.format(latest.revenue),
    spark: REVENUE.map((point) => point.revenue),
    delta: `+${(((latest.revenue - previous.revenue) / previous.revenue) * 100).toFixed(1)}%`,
    direction: 'up',
    tone: 'success',
    note: 'vs December',
  },
  {
    label: 'Paying customers',
    icon: <Users aria-hidden className="size-3.5" />,
    value: String(paying.length),
    spark: [9, 10, 11, 11, 12, 13, 14, paying.length],
    delta: '+8.3%',
    direction: 'up',
    tone: 'success',
    note: 'vs December',
  },
  {
    label: 'Trials running',
    icon: <FlaskConical aria-hidden className="size-3.5" />,
    value: String(CUSTOMERS.filter((customer) => customer.status === 'trial').length),
    spark: [2, 4, 3, 5, 4, 3, 2, 3],
    delta: '+1',
    direction: 'up',
    tone: 'neutral',
    note: 'this week',
  },
  {
    label: 'Churn',
    icon: <UserMinus aria-hidden className="size-3.5" />,
    value: '1.8%',
    spark: [3.1, 2.9, 2.6, 2.7, 2.4, 2.2, 2.4, 1.8],
    delta: '-0.6pp',
    direction: 'down',
    tone: 'success',
    note: 'lower is better',
  },
];

const KpiRow = () => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {KPIS.map((kpi, index) => (
      <div key={kpi.label} style={{ animationDelay: `${index * 50}ms` }} className={ENTER}>
        <MetricCard>
          <MetricCardHeader icon={kpi.icon}>{kpi.label}</MetricCardHeader>
          <MetricCardValue>{kpi.value}</MetricCardValue>
          <MetricCardSpark tone={kpi.tone} points={kpi.spark} />
          <MetricCardFooter>
            <MetricCardTrend direction={kpi.direction} tone={kpi.tone}>
              {kpi.delta}
            </MetricCardTrend>{' '}
            {kpi.note}
          </MetricCardFooter>
        </MetricCard>
      </div>
    ))}
  </div>
);

const SERIES = ['expenses', 'revenue'] as const;

const RevenueChart = () => {
  const isRtl = useDirection() === 'rtl';
  const [range, setRange] = React.useState<Range>('12m');
  const points = REVENUE.slice(-RANGES[range]);

  return (
    <section aria-labelledby="saas-app-revenue" className={cn(ENTER, PANEL)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="saas-app-revenue" className="font-medium">
          Revenue and expenses
        </h2>
        <SegmentedControl
          size="sm"
          aria-label="Range"
          value={range}
          onValueChange={(next) => isRange(next) && setRange(next)}
        >
          <SegmentedControlItem value="3m">3 months</SegmentedControlItem>
          <SegmentedControlItem value="6m">6 months</SegmentedControlItem>
          <SegmentedControlItem value="12m">12 months</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <div className={PLOT_TEXT}>
        <ChartContainer config={chartConfig} className="h-72 w-full">
          <AreaChart data={points} margin={{ top: 6, right: 4, bottom: 0, left: 4 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" reversed={isRtl} tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis
              orientation={isRtl ? 'right' : 'left'}
              tickLine={false}
              axisLine={false}
              tickMargin={6}
              width={40}
              tickCount={4}
              tickFormatter={(value: number) => compact.format(value)}
            />
            <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
            {SERIES.map((series) => (
              <Area
                key={series}
                dataKey={series}
                type="monotone"
                stroke={`var(--color-${series})`}
                strokeWidth={2}
                fill={`var(--color-${series})`}
                fillOpacity={0.1}
                dot={false}
              />
            ))}
          </AreaChart>
        </ChartContainer>
      </div>
    </section>
  );
};

const PlanUsage = () => (
  <section aria-labelledby="saas-app-usage" className={cn(ENTER, PANEL)}>
    <div className="flex items-baseline justify-between gap-2">
      <h2 id="saas-app-usage" className="font-medium">
        Plan usage
      </h2>
      <span className="text-xs text-muted-foreground">Resets Feb 1</span>
    </div>
    {USAGE.map((usage) => (
      <Meter
        key={usage.label}
        value={usage.used}
        max={usage.limit}
        thresholds={[{ value: usage.limit * 0.8, tone: 'warning', label: 'Near the limit' }]}
        getValueText={(value, max) => `${count.format(value)} of ${count.format(max)} ${usage.unit}`}
      >
        <MeterHeader>
          <MeterLabel>{usage.label}</MeterLabel>
          <MeterValue>
            {count.format(usage.used)} of {count.format(usage.limit)}
          </MeterValue>
        </MeterHeader>
        <MeterTrack />
      </Meter>
    ))}
  </section>
);

const Activity = () => (
  <section aria-labelledby="saas-app-activity" className={cn(ENTER, PANEL)}>
    <h2 id="saas-app-activity" className="font-medium">
      Recent activity
    </h2>
    <Timeline>
      {ACTIVITY.map((event) => (
        <TimelineItem key={event.id}>
          <TimelineDot tone={event.tone} />
          <TimelineContent>
            <TimelineTime>{event.when}</TimelineTime>
            <TimelineTitle>
              {event.who} <span className="font-normal text-muted-foreground">{event.what}</span>
            </TimelineTitle>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  </section>
);

const topAccounts = CUSTOMERS.toSorted((a, b) => b.mrr - a.mrr).slice(0, 5);
const topRevenue = topAccounts[0]?.mrr ?? 1;

const TopAccounts = () => (
  <section aria-labelledby="saas-app-top" className={cn(ENTER, PANEL)}>
    <h2 id="saas-app-top" className="font-medium">
      Top accounts
    </h2>
    <ol className="flex flex-col gap-3">
      {topAccounts.map((customer) => (
        <li key={customer.id} className="flex items-center gap-3 text-sm">
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-medium"
          >
            {initialsOf(customer.name)}
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex justify-between gap-2">
              <span className="truncate font-medium">{customer.name}</span>
              <span className="tabular-nums">{money.format(customer.mrr)}</span>
            </span>
            <span className="h-1 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${(customer.mrr / topRevenue) * 100}%` }}
              />
            </span>
          </span>
        </li>
      ))}
    </ol>
  </section>
);

export const Overview = () => (
  <div className="flex flex-col gap-6">
    <KpiRow />
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <RevenueChart />
      <PlanUsage />
    </div>
    <div className="grid gap-6 lg:grid-cols-2">
      <Activity />
      <TopAccounts />
    </div>
  </div>
);
