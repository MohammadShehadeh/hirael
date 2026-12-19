'use client';

import * as React from 'react';
import { Check, CreditCard, Download } from 'lucide-react';

import { cn } from '@/lib/utils';
import { useConfirm } from '@/registry/hirael/bases/radix/components/confirm';
import { Meter, MeterHeader, MeterLabel, MeterTrack, MeterValue } from '@/registry/hirael/bases/radix/components/meter';
import { SegmentedControl, SegmentedControlItem } from '@/registry/hirael/bases/radix/components/segmented-control';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/registry/hirael/bases/radix/ui/table';

import { INVOICES, money, USAGE, type InvoiceStatus, type PlanName } from './data';

const PANEL = 'flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground';

type Cycle = 'monthly' | 'yearly';

const isCycle = (value: string): value is Cycle => value === 'monthly' || value === 'yearly';

interface PlanOption {
  name: PlanName;
  monthly: number;
  summary: string;
  features: string[];
}

const PLANS: readonly PlanOption[] = [
  {
    name: 'Starter',
    monthly: 19,
    summary: 'For one person',
    features: ['1 seat', '10k API requests', 'Email support'],
  },
  {
    name: 'Pro',
    monthly: 49,
    summary: 'For small teams',
    features: ['Up to 5 seats', '250k API requests', 'Priority support'],
  },
  {
    name: 'Team',
    monthly: 199,
    summary: 'For growing companies',
    features: ['Unlimited seats', '1M API requests', 'SSO and audit log'],
  },
];

// Yearly billing charges ten months for twelve.
const YEARLY_MONTHS = 10;

interface InvoiceStatusStyle {
  label: string;
  dot: string;
}

const INVOICE_STATUS: Record<InvoiceStatus, InvoiceStatusStyle> = {
  paid: { label: 'Paid', dot: 'bg-success' },
  open: { label: 'Open', dot: 'bg-info' },
  failed: { label: 'Failed', dot: 'bg-destructive' },
};

const count = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

const priceOf = (plan: PlanOption, cycle: Cycle) =>
  cycle === 'monthly'
    ? `${money.format(plan.monthly)} / month`
    : `${money.format(plan.monthly * YEARLY_MONTHS)} / year`;

interface PlanCardProps {
  plan: PlanOption;
  cycle: Cycle;
  isCurrent: boolean;
  onChoose: (plan: PlanOption) => void;
}

const PlanCard = ({ plan, cycle, isCurrent, onChoose }: PlanCardProps) => (
  <div className={cn(PANEL, isCurrent && 'border-primary')}>
    <div className="flex items-center justify-between gap-2">
      <span className="font-medium">{plan.name}</span>
      {isCurrent && <Badge>Current plan</Badge>}
    </div>
    <div className="flex flex-col gap-0.5">
      <span className="text-xl font-semibold tabular-nums">{priceOf(plan, cycle)}</span>
      <span className="text-sm text-muted-foreground">{plan.summary}</span>
    </div>
    <ul className="flex flex-col gap-1.5 text-sm">
      {plan.features.map((feature) => (
        <li key={feature} className="flex items-center gap-2">
          <Check aria-hidden className="size-4 text-muted-foreground" />
          {feature}
        </li>
      ))}
    </ul>
    <Button
      type="button"
      variant={isCurrent ? 'secondary' : 'outline'}
      disabled={isCurrent}
      onClick={() => onChoose(plan)}
    >
      {isCurrent ? 'Your plan' : `Switch to ${plan.name}`}
    </Button>
  </div>
);

const PlanPicker = () => {
  const confirm = useConfirm();
  const [cycle, setCycle] = React.useState<Cycle>('monthly');
  const [currentPlan, setCurrentPlan] = React.useState<PlanName>('Team');

  const handleChoose = async (plan: PlanOption) => {
    const isConfirmed = await confirm({
      title: `Switch to ${plan.name}?`,
      description: `You will be billed ${priceOf(plan, cycle)} from your next invoice. Unused time is credited.`,
      confirmText: `Switch to ${plan.name}`,
    });
    if (isConfirmed) setCurrentPlan(plan.name);
  };

  return (
    <section aria-labelledby="saas-app-plans" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="saas-app-plans" className="font-medium">
          Plans
        </h2>
        <SegmentedControl
          size="sm"
          aria-label="Billing cycle"
          value={cycle}
          onValueChange={(next) => isCycle(next) && setCycle(next)}
        >
          <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
          <SegmentedControlItem value="yearly">Yearly, 2 months free</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.map((plan) => (
          <PlanCard
            key={plan.name}
            plan={plan}
            cycle={cycle}
            isCurrent={plan.name === currentPlan}
            onChoose={(next) => void handleChoose(next)}
          />
        ))}
      </div>
    </section>
  );
};

const UsageAndPayment = () => (
  <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
    <section aria-labelledby="saas-app-billing-usage" className={PANEL}>
      <h2 id="saas-app-billing-usage" className="font-medium">
        Usage this period
      </h2>
      {USAGE.map((usage) => (
        <Meter
          key={usage.label}
          value={usage.used}
          max={usage.limit}
          thresholds={[{ value: usage.limit * 0.8, tone: 'warning', label: 'Near the limit' }]}
        >
          <MeterHeader>
            <MeterLabel>{usage.label}</MeterLabel>
            <MeterValue>
              {count.format(usage.used)} of {count.format(usage.limit)} {usage.unit}
            </MeterValue>
          </MeterHeader>
          <MeterTrack />
        </Meter>
      ))}
    </section>
    <section aria-labelledby="saas-app-payment" className={PANEL}>
      <h2 id="saas-app-payment" className="font-medium">
        Payment method
      </h2>
      <div className="flex items-center gap-3 rounded-lg border border-border p-3">
        <CreditCard aria-hidden className="size-5 text-muted-foreground" />
        <span className="flex flex-col text-sm">
          <span className="font-medium">Visa ending 4242</span>
          <span className="text-muted-foreground">Expires 08 / 2029</span>
        </span>
      </div>
      <p className="text-sm text-muted-foreground">Invoices go to billing@hirael.com.</p>
      <Button type="button" variant="outline">
        Update card
      </Button>
    </section>
  </div>
);

const Invoices = () => (
  <section aria-labelledby="saas-app-invoices" className="flex flex-col gap-3">
    <h2 id="saas-app-invoices" className="font-medium">
      Invoices
    </h2>
    <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-end">Amount</TableHead>
            <TableHead>
              <span className="sr-only">Download</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {INVOICES.map((invoice) => (
            <TableRow key={invoice.id}>
              <TableCell>
                <span className="font-medium">{invoice.id}</span>
              </TableCell>
              <TableCell>{invoice.date}</TableCell>
              <TableCell>
                <span className="text-muted-foreground">{invoice.description}</span>
              </TableCell>
              <TableCell>
                <Badge variant="outline">
                  <span aria-hidden className={cn('size-1.5 rounded-full', INVOICE_STATUS[invoice.status].dot)} />
                  {INVOICE_STATUS[invoice.status].label}
                </Badge>
              </TableCell>
              <TableCell className="text-end">
                <span className="tabular-nums">{money.format(invoice.amount)}</span>
              </TableCell>
              <TableCell className="text-end">
                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Download ${invoice.id}`}>
                  <Download />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  </section>
);

export const Billing = () => (
  <div className="flex flex-col gap-8">
    <PlanPicker />
    <UsageAndPayment />
    <Invoices />
  </div>
);
