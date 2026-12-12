'use client';

import * as React from 'react';
import { ArrowLeft, CalendarPlus, CircleCheck, Clock, CreditCard, Globe, Video } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  TimeSlotPicker,
  TimeSlotPickerCalendar,
  TimeSlotPickerSlots,
  type TimeSlot,
} from '@/registry/hirael/bases/radix/components/time-slot-picker';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from '@/registry/hirael/bases/radix/ui/field';
import { Input } from '@/registry/hirael/bases/radix/ui/input';
import { RadioGroup, RadioGroupItem } from '@/registry/hirael/bases/radix/ui/radio-group';
import { Textarea } from '@/registry/hirael/bases/radix/ui/textarea';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in slide-in-from-bottom-2 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

const SERVICES = [
  {
    value: 'intro',
    label: 'Intro call',
    minutes: 20,
    price: 0,
    description: 'A quick look at what you need and whether we are a fit.',
  },
  {
    value: 'review',
    label: 'Design review',
    minutes: 45,
    price: 120,
    description: 'We walk through your screens and send written notes after.',
  },
  {
    value: 'workshop',
    label: 'Design system workshop',
    minutes: 90,
    price: 240,
    description: 'Tokens, components and a plan for the next quarter.',
  },
] as const;

type Service = (typeof SERVICES)[number];
type ServiceValue = Service['value'];
type Step = 'pick' | 'details' | 'done';

const isService = (value: unknown): value is ServiceValue => SERVICES.some((service) => service.value === value);

// Longer sessions start on fewer hours, so the grid thins out as the session grows.
const START_HOURS: Record<ServiceValue, readonly number[]> = {
  intro: [9, 9.5, 10, 10.5, 11, 11.5, 13, 13.5, 14, 14.5, 15, 15.5, 16, 16.5],
  review: [9, 10, 11, 13, 14, 15, 16],
  workshop: [9, 10.5, 14],
};

// Weekdays only, with a fixed pattern already taken so every visit shows the same calendar.
const slotsFor =
  (service: ServiceValue) =>
  (day: Date): TimeSlot[] => {
    const weekday = day.getDay();
    if (weekday === 0 || weekday === 6) return [];

    return START_HOURS[service].map((hour, index) => ({
      start: new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(hour), (hour % 1) * 60),
      unavailable: (day.getDate() * 5 + index * 3) % 7 === 0,
    }));
  };

const FIRST_DAY = new Date(2027, 0, 12);

const dayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const timeFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

const describeSlot = (start: Date, minutes: number) => {
  const end = new Date(start.getTime() + minutes * 60_000);

  return `${dayFormat.format(start)}, ${timeFormat.format(start)} to ${timeFormat.format(end)}`;
};

const priceLabel = (price: number) => (price === 0 ? 'Free' : `$${price}`);

const icsStamp = (date: Date) =>
  date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');

const downloadInvite = (service: Service, start: Date) => {
  const end = new Date(start.getTime() + service.minutes * 60_000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Hirael//Booking//EN',
    'BEGIN:VEVENT',
    `UID:${start.getTime()}-${service.value}@hirael.com`,
    `DTSTAMP:${icsStamp(new Date())}`,
    `DTSTART:${icsStamp(start)}`,
    `DTEND:${icsStamp(end)}`,
    `SUMMARY:${service.label} with Hirael`,
    'LOCATION:Video call',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${service.value}-with-hirael.ics`;
  link.click();
  URL.revokeObjectURL(url);
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Details {
  name: string;
  email: string;
  notes: string;
}

type DetailError = 'name' | 'email';

const validate = (details: Details): DetailError[] => {
  const errors: DetailError[] = [];
  if (!details.name.trim()) errors.push('name');
  if (!EMAIL_PATTERN.test(details.email.trim())) errors.push('email');

  return errors;
};

const EMPTY_DETAILS: Details = { name: '', email: '', notes: '' };

const Booking01 = () => {
  const [serviceValue, setServiceValue] = React.useState<ServiceValue>('review');
  const [day, setDay] = React.useState<Date | undefined>(FIRST_DAY);
  const [slot, setSlot] = React.useState<Date | undefined>();
  const [step, setStep] = React.useState<Step>('pick');
  const [details, setDetails] = React.useState<Details>(EMPTY_DETAILS);
  const [errors, setErrors] = React.useState<DetailError[]>([]);
  const nameRef = React.useRef<HTMLInputElement>(null);
  const emailRef = React.useRef<HTMLInputElement>(null);

  const service = SERVICES.find((item) => item.value === serviceValue) ?? SERVICES[0];
  const getSlots = slotsFor(service.value);

  const handleServiceChange = (next: unknown) => {
    if (!isService(next)) return;
    setServiceValue(next);
    // Start times differ per service, so a slot picked for another length no longer exists.
    setSlot(undefined);
  };

  const handleContinue = () => {
    setStep('details');
    requestAnimationFrame(() => nameRef.current?.focus());
  };

  const handleConfirm = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(details);
    setErrors(found);
    if (found.length > 0) {
      (found[0] === 'name' ? nameRef : emailRef).current?.focus();

      return;
    }
    setStep('done');
  };

  const handleReset = () => {
    setStep('pick');
    setSlot(undefined);
    setDetails(EMPTY_DETAILS);
    setErrors([]);
  };

  const update = (field: keyof Details) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setDetails({ ...details, [field]: event.target.value });
    if (field === 'name' || field === 'email') setErrors(errors.filter((error) => error !== field));
  };

  return (
    <section data-slot="booking" className="bg-background px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10">
        <div data-slot="booking-header" className="flex max-w-2xl flex-col gap-3">
          <h2 className={cn(ENTER, 'text-3xl font-semibold tracking-tight text-balance sm:text-4xl')}>
            Book time with the studio
          </h2>
          <p style={stagger(1)} className={cn(ENTER, 'text-base text-pretty text-muted-foreground')}>
            Pick a session, choose a time that suits you and we will send a video link by email.
          </p>
        </div>

        <div
          data-slot="booking-card"
          style={stagger(2)}
          className={cn(
            ENTER,
            'grid overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-xs md:grid-cols-[22rem_1fr]',
          )}
        >
          <aside
            data-slot="booking-summary"
            className="flex flex-col gap-6 border-b border-border p-5 sm:p-6 md:border-e md:border-b-0"
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
              >
                MS
              </span>
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium">Mohammad Shehadeh</span>
                <span className="truncate text-xs text-muted-foreground">Hirael studio</span>
              </div>
            </div>

            <RadioGroup
              aria-label="Session"
              value={serviceValue}
              disabled={step !== 'pick'}
              onValueChange={handleServiceChange}
            >
              {SERVICES.map((item) => {
                const id = `booking-01-service-${item.value}`;

                return (
                  <FieldLabel key={item.value} htmlFor={id}>
                    <Field orientation="horizontal" className="gap-3">
                      <RadioGroupItem id={id} value={item.value} />
                      <FieldContent className="gap-0.5">
                        <FieldTitle>{item.label}</FieldTitle>
                        <FieldDescription>{item.description}</FieldDescription>
                      </FieldContent>
                      <span className="flex flex-col items-end gap-0.5 text-sm tabular-nums">
                        <span dir="auto" className="font-medium">
                          {priceLabel(item.price)}
                        </span>
                        <span dir="auto" className="text-xs text-muted-foreground">
                          {item.minutes} min
                        </span>
                      </span>
                    </Field>
                  </FieldLabel>
                );
              })}
            </RadioGroup>

            <dl className="mt-auto flex flex-col gap-2.5 border-t border-border pt-5 text-sm">
              <div className="flex items-center gap-2.5">
                <dt className="sr-only">Length</dt>
                <Clock aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                <dd>
                  <span dir="auto">{service.minutes} minutes</span>
                </dd>
              </div>
              <div className="flex items-center gap-2.5">
                <dt className="sr-only">Price</dt>
                <CreditCard aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                <dd>
                  <span dir="auto">
                    {service.price === 0 ? 'Free' : `${priceLabel(service.price)}, invoiced after the session`}
                  </span>
                </dd>
              </div>
              <div className="flex items-center gap-2.5">
                <dt className="sr-only">Where</dt>
                <Video aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                <dd>Video call, link sent by email</dd>
              </div>
              <div className="flex items-center gap-2.5">
                <dt className="sr-only">Time zone</dt>
                <Globe aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                <dd>Times shown in your time zone</dd>
              </div>
              {slot && (
                <div key={slot.getTime()} className={cn(SWAP, 'mt-1 rounded-md bg-muted px-3 py-2')}>
                  <dt className="text-xs text-muted-foreground">Your time</dt>
                  <dd className="font-medium">{describeSlot(slot, service.minutes)}</dd>
                </div>
              )}
            </dl>
          </aside>

          <div data-slot="booking-step" className="min-w-0 p-5 sm:p-6">
            {step === 'pick' && (
              <div key="pick" className={cn(SWAP, 'flex h-full flex-col gap-6')}>
                <TimeSlotPicker getSlots={getSlots} value={slot} onValueChange={setSlot} day={day} onDayChange={setDay}>
                  <div className="self-center rounded-md border border-border sm:self-start">
                    <TimeSlotPickerCalendar />
                  </div>
                  <TimeSlotPickerSlots label={`Start times for ${service.label}`} />
                </TimeSlotPicker>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                  <p className="text-sm text-muted-foreground" aria-live="polite">
                    {slot ? describeSlot(slot, service.minutes) : 'Pick a day, then a start time.'}
                  </p>
                  <Button type="button" disabled={!slot} onClick={handleContinue}>
                    Continue
                  </Button>
                </div>
              </div>
            )}

            {step === 'details' && slot && (
              <form
                key="details"
                noValidate
                onSubmit={handleConfirm}
                className={cn(SWAP, 'flex h-full flex-col gap-6')}
              >
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-semibold">Your details</h3>
                  <p className="text-sm text-muted-foreground">
                    {service.label}, {describeSlot(slot, service.minutes)}
                  </p>
                </div>
                <FieldGroup className="gap-5">
                  <Field data-invalid={errors.includes('name') || undefined} className="gap-2">
                    <FieldLabel htmlFor="booking-01-name">Name</FieldLabel>
                    <Input
                      ref={nameRef}
                      id="booking-01-name"
                      autoComplete="name"
                      value={details.name}
                      onChange={update('name')}
                      aria-invalid={errors.includes('name') || undefined}
                    />
                    {errors.includes('name') && <FieldError>Enter your name.</FieldError>}
                  </Field>
                  <Field data-invalid={errors.includes('email') || undefined} className="gap-2">
                    <FieldLabel htmlFor="booking-01-email">Email</FieldLabel>
                    <Input
                      ref={emailRef}
                      id="booking-01-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={details.email}
                      onChange={update('email')}
                      aria-invalid={errors.includes('email') || undefined}
                    />
                    {errors.includes('email') ? (
                      <FieldError>Enter an email so we can send the video link.</FieldError>
                    ) : (
                      <FieldDescription>The video link and a calendar invite go here.</FieldDescription>
                    )}
                  </Field>
                  <Field className="gap-2">
                    <FieldLabel htmlFor="booking-01-notes">Anything we should read first?</FieldLabel>
                    <Textarea
                      id="booking-01-notes"
                      rows={3}
                      placeholder="A link to your product or the screens you want to discuss"
                      value={details.notes}
                      onChange={update('notes')}
                    />
                  </Field>
                </FieldGroup>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                  <Button type="button" variant="ghost" onClick={() => setStep('pick')}>
                    <ArrowLeft aria-hidden className="rtl:rotate-180" />
                    Change time
                  </Button>
                  <Button type="submit">Confirm booking</Button>
                </div>
              </form>
            )}

            {step === 'done' && slot && (
              <div
                key="done"
                role="status"
                className={cn(SWAP, 'flex h-full flex-col items-center justify-center gap-5 py-10 text-center')}
              >
                <CircleCheck aria-hidden className="size-10 text-success" />
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-xl font-semibold">You are booked</h3>
                  <p className="max-w-sm text-sm text-pretty text-muted-foreground">
                    {service.label} on {describeSlot(slot, service.minutes)}. We sent the details to{' '}
                    <span className="font-medium text-foreground">{details.email.trim()}</span>.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button type="button" variant="outline" onClick={() => downloadInvite(service, slot)}>
                    <CalendarPlus aria-hidden />
                    Add to calendar
                  </Button>
                  <Button type="button" variant="ghost" onClick={handleReset}>
                    Book another session
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Booking01;
