'use client';

import * as React from 'react';
import Image from 'next/image';
import { Check, MapPin, PackageCheck, Pencil, Truck } from 'lucide-react';

import { cn } from '@/lib/utils';
import { CopyButton } from '@/registry/hirael/bases/radix/components/copy-button';
import {
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineDot,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from '@/registry/hirael/bases/radix/components/timeline';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { Label } from '@/registry/hirael/bases/radix/ui/label';
import { Separator } from '@/registry/hirael/bases/radix/ui/separator';
import { Switch } from '@/registry/hirael/bases/radix/ui/switch';
import { Textarea } from '@/registry/hirael/bases/radix/ui/textarea';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in slide-in-from-bottom-2 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

const STAGES = ['Ordered', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'] as const;
const CURRENT_STAGE = 3;

const EVENTS = [
  {
    time: 'Jan 14, 08:12',
    title: 'Out for delivery',
    detail: 'With your courier in Amman. Usually arrives before 6 pm.',
    tone: 'info' as const,
  },
  { time: 'Jan 13, 21:40', title: 'Arrived at local depot', detail: 'Amman sorting center.', tone: 'neutral' as const },
  { time: 'Jan 12, 10:05', title: 'Shipped', detail: 'Left the warehouse in Dubai.', tone: 'neutral' as const },
  { time: 'Jan 11, 16:30', title: 'Packed', detail: 'Two items in one box.', tone: 'neutral' as const },
  { time: 'Jan 11, 09:14', title: 'Order placed', detail: 'Payment confirmed.', tone: 'success' as const },
];

const ITEMS = [
  {
    name: 'Carryall Pack',
    variant: 'Black, 18 L',
    quantity: 1,
    price: 129,
    image: '/media/blocks/ecommerce-01/carryall-pack.jpg',
  },
  {
    name: 'Field Cap',
    variant: 'White, one size',
    quantity: 2,
    price: 32,
    image: '/media/blocks/ecommerce-01/field-cap.jpg',
  },
];

const SHIPPING = 0;
const TRACKING = 'HR4471902263JO';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

type StageState = 'done' | 'current' | 'upcoming';

const stageState = (index: number): StageState => {
  if (index < CURRENT_STAGE) return 'done';

  return index === CURRENT_STAGE ? 'current' : 'upcoming';
};

const STAGE_BAR: Record<StageState, string> = {
  done: 'bg-foreground',
  current: 'bg-foreground/50',
  upcoming: 'bg-muted',
};

const STAGE_LABEL: Record<StageState, string> = {
  done: 'text-foreground',
  current: 'font-medium text-foreground',
  upcoming: 'text-muted-foreground',
};

const CARD = 'rounded-xl border border-border bg-card';

const DeliveryProgress = () => (
  <ol
    aria-label="Delivery progress"
    style={stagger(3)}
    className={cn(ENTER, CARD, 'grid grid-cols-5 gap-2 p-4 sm:p-5')}
  >
    {STAGES.map((stage, index) => {
      const state = stageState(index);

      return (
        <li key={stage} aria-current={state === 'current' ? 'step' : undefined} className="flex flex-col gap-2">
          <span className={cn('h-1.5 rounded-full', STAGE_BAR[state])} />
          <span className={cn('flex items-center gap-1 text-xs', STAGE_LABEL[state])}>
            {state === 'done' && <Check aria-hidden className="size-3 shrink-0 max-sm:hidden" />}
            {state === 'current' && <Truck aria-hidden className="size-3 shrink-0 max-sm:hidden" />}
            <span className="truncate">{stage}</span>
          </span>
        </li>
      );
    })}
  </ol>
);

const TrackingHistory = () => (
  <div style={stagger(4)} className={cn(ENTER, CARD, 'flex flex-col gap-6 p-5 sm:p-6')}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-col gap-0.5">
        <span className="text-xs text-muted-foreground uppercase">Tracking number</span>
        <span dir="ltr" className="text-sm font-medium tabular-nums">
          {TRACKING}
        </span>
      </div>
      <CopyButton value={TRACKING} variant="outline" label="Copy tracking number" />
    </div>
    <Separator />
    <Timeline>
      {EVENTS.map((event) => (
        <TimelineItem key={event.time}>
          <TimelineDot tone={event.tone} />
          <TimelineContent>
            <TimelineTime>{event.time}</TimelineTime>
            <TimelineTitle>{event.title}</TimelineTitle>
            <TimelineDescription>{event.detail}</TimelineDescription>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  </div>
);

const DeliveryNote = () => {
  const [note, setNote] = React.useState('Leave with the building reception if no one answers.');
  const [draft, setDraft] = React.useState(note);
  const [isEditing, setIsEditing] = React.useState(false);

  const handleEdit = () => {
    setDraft(note);
    setIsEditing(true);
  };

  const handleSave = () => {
    setNote(draft.trim());
    setIsEditing(false);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="order-tracking-note">Delivery instructions</Label>
        {!isEditing && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Edit delivery instructions"
            onClick={handleEdit}
          >
            <Pencil />
          </Button>
        )}
      </div>
      {isEditing && (
        <div className={cn(SWAP, 'flex flex-col gap-2')}>
          <Textarea
            id="order-tracking-note"
            value={draft}
            maxLength={200}
            onChange={(event) => setDraft(event.target.value)}
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground tabular-nums">{draft.length}/200</span>
            <div className="flex gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button type="button" size="sm" onClick={handleSave}>
                Save
              </Button>
            </div>
          </div>
        </div>
      )}
      {!isEditing && (
        <p id="order-tracking-note" className="text-sm text-muted-foreground">
          {note || 'No instructions. The courier will ring the bell.'}
        </p>
      )}
    </div>
  );
};

const DeliveryDetails = () => {
  const [isSmsEnabled, setIsSmsEnabled] = React.useState(true);

  return (
    <div style={stagger(5)} className={cn(ENTER, CARD, 'flex flex-col gap-4 p-5')}>
      <div className="flex items-start gap-3">
        <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <div className="flex flex-col gap-0.5 text-sm">
          <span className="font-medium">Mohammad Shehadeh</span>
          <span className="text-muted-foreground">Building 12, Abdali Boulevard</span>
          <span className="text-muted-foreground">Amman 11190, Jordan</span>
        </div>
      </div>
      <Separator />
      <DeliveryNote />
      <Separator />
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor="order-tracking-sms">Text me updates</Label>
        <Switch id="order-tracking-sms" checked={isSmsEnabled} onCheckedChange={setIsSmsEnabled} />
      </div>
    </div>
  );
};

const OrderItems = () => {
  const subtotal = ITEMS.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div style={stagger(6)} className={cn(ENTER, CARD, 'flex flex-col gap-4 p-5')}>
      <div className="flex items-center gap-2">
        <PackageCheck aria-hidden className="size-4 text-muted-foreground" />
        <h3 className="text-sm font-medium">In this order</h3>
      </div>
      <ul className="flex flex-col gap-3">
        {ITEMS.map((item) => (
          <li key={item.name} className="flex items-center gap-3">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
              <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col text-sm">
              <span className="truncate font-medium">{item.name}</span>
              <span className="text-xs text-muted-foreground">
                {item.variant}, qty {item.quantity}
              </span>
            </div>
            <span className="text-sm tabular-nums">{money.format(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <Separator />
      <dl className="flex flex-col gap-1.5 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{money.format(subtotal)}</dd>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <dt>Shipping</dt>
          <dd>{SHIPPING === 0 ? 'Free' : money.format(SHIPPING)}</dd>
        </div>
        <div className="flex justify-between font-medium">
          <dt>Paid</dt>
          <dd className="tabular-nums">{money.format(subtotal + SHIPPING)}</dd>
        </div>
      </dl>
    </div>
  );
};

const Ecommerce08 = () => (
  <section data-slot="order-tracking" className="bg-background px-4 py-16 sm:px-6 md:py-24">
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <div data-slot="order-tracking-header" className="flex flex-col gap-2">
        <p className={cn(ENTER, 'text-sm text-muted-foreground tabular-nums')}>Order HR-20418, placed January 11</p>
        <h2 style={stagger(1)} className={cn(ENTER, 'text-3xl font-semibold tracking-tight text-balance sm:text-4xl')}>
          Arriving today
        </h2>
        <p style={stagger(2)} className={cn(ENTER, 'text-base text-muted-foreground')}>
          Your order is out for delivery and should reach you before 6 pm.
        </p>
      </div>
      <DeliveryProgress />
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <TrackingHistory />
        <div className="flex flex-col gap-6">
          <DeliveryDetails />
          <OrderItems />
        </div>
      </div>
    </div>
  </section>
);

export default Ecommerce08;
