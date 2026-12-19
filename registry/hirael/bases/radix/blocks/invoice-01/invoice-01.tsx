'use client';

import * as React from 'react';
import { BellRing, CircleCheck, Printer, RotateCcw } from 'lucide-react';

import { cn } from '@/lib/utils';
import { CopyButton } from '@/registry/hirael/bases/radix/components/copy-button';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { Separator } from '@/registry/hirael/bases/radix/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/registry/hirael/bases/radix/ui/table';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in slide-in-from-bottom-2 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

interface LineItem {
  description: string;
  detail: string;
  quantity: number;
  unitPrice: number;
}

const ITEMS: LineItem[] = [
  {
    description: 'Design system audit',
    detail: 'Tokens, components and usage across 3 products',
    quantity: 1,
    unitPrice: 2400,
  },
  { description: 'Component build', detail: 'Data grid, diff viewer, location picker', quantity: 3, unitPrice: 1150 },
  { description: 'Workshop', detail: 'Half day, remote, up to 12 people', quantity: 1, unitPrice: 900 },
  { description: 'Support hours', detail: 'Billed in hours, December', quantity: 6, unitPrice: 120 },
];

const DISCOUNT_RATE = 0.05;
const TAX_RATE = 0.16;

const INVOICE = {
  number: 'INV-2027-0042',
  issued: new Date(2027, 0, 4),
  due: new Date(2027, 1, 3),
  paymentLink: 'https://pay.hirael.com/i/INV-2027-0042',
};

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const day = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

const round = (value: number) => Math.round(value * 100) / 100;

/** Subtotal, then the discount on it, then tax on what's left. */
const totalsOf = (items: LineItem[]) => {
  const subtotal = round(items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0));
  const discount = round(subtotal * DISCOUNT_RATE);
  const tax = round((subtotal - discount) * TAX_RATE);

  return { subtotal, discount, tax, total: round(subtotal - discount + tax) };
};

type Status = 'due' | 'paid';

interface InvoiceActionsProps {
  status: Status;
  isReminded: boolean;
  onStatusChange: (status: Status) => void;
  onRemind: () => void;
}

const InvoiceActions = ({ status, isReminded, onStatusChange, onRemind }: InvoiceActionsProps) => (
  <div
    data-slot="invoice-actions"
    className={cn(ENTER, 'flex flex-wrap items-center justify-between gap-3 print:hidden')}
  >
    <div key={status} className={cn(SWAP, 'flex items-center gap-2')}>
      {status === 'paid' && (
        <Badge variant="outline">
          <CircleCheck aria-hidden className="text-success" />
          Paid
        </Badge>
      )}
      {status === 'due' && <Badge variant="outline">Due {day.format(INVOICE.due)}</Badge>}
      {isReminded && status === 'due' && (
        <span className="text-xs text-muted-foreground">Reminder sent to Jane Doe</span>
      )}
    </div>
    <div className="flex flex-wrap gap-2">
      {status === 'due' && (
        <>
          <Button type="button" variant="outline" size="sm" disabled={isReminded} onClick={onRemind}>
            <BellRing />
            {isReminded ? 'Reminder sent' : 'Send reminder'}
          </Button>
          <Button type="button" size="sm" onClick={() => onStatusChange('paid')}>
            <CircleCheck />
            Mark as paid
          </Button>
        </>
      )}
      {status === 'paid' && (
        <Button type="button" variant="outline" size="sm" onClick={() => onStatusChange('due')}>
          <RotateCcw />
          Undo payment
        </Button>
      )}
      <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
        <Printer />
        Print or save PDF
      </Button>
    </div>
  </div>
);

const LABEL = 'text-xs text-muted-foreground uppercase';

interface InvoicePartiesProps {
  status: Status;
}

const InvoiceParties = ({ status }: InvoicePartiesProps) => {
  const { total } = totalsOf(ITEMS);
  const isPaid = status === 'paid';

  return (
    <div className="grid gap-6 sm:grid-cols-3">
      <div className="flex flex-col gap-1">
        <span className={LABEL}>Billed to</span>
        <span className="text-sm font-medium">Jane Doe</span>
        <span className="text-sm text-muted-foreground">Northwind Labs</span>
        <span className="text-sm text-muted-foreground">jane@northwind.example</span>
      </div>
      <div className="flex flex-col gap-1">
        <span className={LABEL}>Issued</span>
        <span className="text-sm">{day.format(INVOICE.issued)}</span>
        <span className={cn(LABEL, 'mt-2')}>Due</span>
        <span className="text-sm">{day.format(INVOICE.due)}</span>
      </div>
      <div className="flex flex-col gap-1 sm:items-end sm:text-end">
        <span className={LABEL}>{isPaid ? 'Paid' : 'Amount due'}</span>
        <span key={status} className={cn(SWAP, 'text-3xl font-semibold tracking-tight tabular-nums')}>
          {money.format(isPaid ? 0 : total)}
        </span>
        {isPaid && <span className="text-sm text-muted-foreground">{money.format(total)} received</span>}
      </div>
    </div>
  );
};

const InvoiceItems = () => (
  <div className="overflow-x-auto">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Description</TableHead>
          <TableHead className="text-end">Qty</TableHead>
          <TableHead className="text-end">Unit price</TableHead>
          <TableHead className="text-end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ITEMS.map((item) => (
          <TableRow key={item.description}>
            <TableCell className="whitespace-normal">
              <span className="flex flex-col gap-0.5">
                <span className="font-medium">{item.description}</span>
                <span className="text-xs text-muted-foreground">{item.detail}</span>
              </span>
            </TableCell>
            <TableCell className="text-end">
              <span className="tabular-nums">{item.quantity}</span>
            </TableCell>
            <TableCell className="text-end">
              <span className="tabular-nums">{money.format(item.unitPrice)}</span>
            </TableCell>
            <TableCell className="text-end">
              <span className="tabular-nums">{money.format(item.quantity * item.unitPrice)}</span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);

const PaymentLink = () => (
  <div className="flex max-w-xs flex-col gap-3 print:hidden">
    <span className={LABEL}>Pay online</span>
    <div className="flex items-center gap-2 rounded-md border border-border bg-muted/40 py-1 ps-3 pe-1">
      <span dir="ltr" className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
        {INVOICE.paymentLink}
      </span>
      <CopyButton value={INVOICE.paymentLink} size="sm" label="Copy payment link" />
    </div>
    <p className="text-xs text-muted-foreground">Card or bank transfer. Payments clear within one business day.</p>
  </div>
);

const InvoiceTotals = () => {
  const { subtotal, discount, tax, total } = totalsOf(ITEMS);

  return (
    <dl className="flex w-full flex-col gap-2 text-sm sm:max-w-xs">
      <div className="flex justify-between gap-4">
        <dt className="text-muted-foreground">Subtotal</dt>
        <dd className="tabular-nums">{money.format(subtotal)}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-muted-foreground">Returning client discount (5%)</dt>
        <dd className="tabular-nums">-{money.format(discount)}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-muted-foreground">Sales tax (16%)</dt>
        <dd className="tabular-nums">{money.format(tax)}</dd>
      </div>
      <Separator className="my-1" />
      <div className="flex justify-between gap-4 text-base font-semibold">
        <dt>Total</dt>
        <dd className="tabular-nums">{money.format(total)}</dd>
      </div>
    </dl>
  );
};

const Invoice01 = () => {
  const [status, setStatus] = React.useState<Status>('due');
  const [isReminded, setIsReminded] = React.useState(false);

  return (
    <section data-slot="invoice" className="bg-background px-4 py-16 sm:px-6 md:py-24 print:p-0">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <InvoiceActions
          status={status}
          isReminded={isReminded}
          onStatusChange={setStatus}
          onRemind={() => setIsReminded(true)}
        />
        <article
          data-slot="invoice-document"
          aria-label={`Invoice ${INVOICE.number}`}
          style={stagger(1)}
          className={cn(
            ENTER,
            'flex flex-col gap-10 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-xs sm:p-10 print:border-0 print:shadow-none',
          )}
        >
          <header className="flex flex-col justify-between gap-6 sm:flex-row">
            <div className="flex flex-col gap-1">
              <span className="text-lg font-semibold tracking-tight">Hirael</span>
              <span className="text-sm text-muted-foreground">24 Rainbow Street, Amman 11181, Jordan</span>
              <span className="text-sm text-muted-foreground">billing@hirael.com</span>
            </div>
            <div className="flex flex-col gap-1 sm:items-end sm:text-end">
              <h2 className="text-2xl font-semibold tracking-tight">Invoice</h2>
              <span className="text-sm text-muted-foreground tabular-nums">{INVOICE.number}</span>
            </div>
          </header>
          <InvoiceParties status={status} />
          <InvoiceItems />
          <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
            <PaymentLink />
            <InvoiceTotals />
          </div>
          <footer className="flex flex-col gap-1 border-t border-border pt-6 text-xs text-muted-foreground">
            <span>Bank transfer: Hirael, IBAN JO71 CBJO 0000 0000 0000 1234 5678 01, reference {INVOICE.number}.</span>
            <span>Thanks for working with us. Questions about this invoice go to billing@hirael.com.</span>
          </footer>
        </article>
      </div>
    </section>
  );
};

export default Invoice01;
