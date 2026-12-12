'use client';

import * as React from 'react';
import Image from 'next/image';
import { CircleCheck, Lock, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  AddressInput,
  AddressInputCountry,
  AddressInputField,
  EMPTY_ADDRESS,
  formatForCountry,
  type AddressField,
  type AddressValue,
} from '@/registry/hirael/bases/base/components/address-input';
import {
  CreditCardInput,
  CreditCardInputCvc,
  CreditCardInputExpiry,
  CreditCardInputNumber,
  type CreditCardChange,
  type CreditCardField,
} from '@/registry/hirael/bases/base/components/credit-card-input';
import { Badge } from '@/registry/hirael/bases/base/ui/badge';
import { Button } from '@/registry/hirael/bases/base/ui/button';
import { Checkbox } from '@/registry/hirael/bases/base/ui/checkbox';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from '@/registry/hirael/bases/base/ui/field';
import { Input } from '@/registry/hirael/bases/base/ui/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/registry/hirael/bases/base/ui/input-group';
import { RadioGroup, RadioGroupItem } from '@/registry/hirael/bases/base/ui/radio-group';
import { Separator } from '@/registry/hirael/bases/base/ui/separator';
import { Spinner } from '@/registry/hirael/bases/base/ui/spinner';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in slide-in-from-bottom-2 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

interface LineItem {
  id: string;
  name: string;
  variant: string;
  price: number;
  qty: number;
  image: string;
}

// Placeholder photos served from hirael.com. Swap them for your own assets, or
// add the host to `images.remotePatterns` in next.config to keep them.
const ITEMS: readonly LineItem[] = [
  {
    id: 'horizon-sunglasses',
    name: 'Horizon Sunglasses',
    variant: 'Black',
    price: 74,
    qty: 1,
    image: '/media/blocks/ecommerce-05/horizon-sunglasses.jpg',
  },
  {
    id: 'hydra-bottle',
    name: 'Hydra Steel Bottle',
    variant: 'Forest green, 750ml',
    price: 32,
    qty: 2,
    image: '/media/blocks/ecommerce-05/hydra-bottle.jpg',
  },
  {
    id: 'field-cap',
    name: 'Field Cap',
    variant: 'White, one size',
    price: 28,
    qty: 1,
    image: '/media/blocks/ecommerce-05/field-cap.jpg',
  },
];

type Delivery = 'standard' | 'express' | 'next-day';

interface DeliveryOption {
  value: Delivery;
  label: string;
  price: number;
  /** Business days from today: the earliest and latest arrival. */
  days: readonly [number, number];
  /** Subtotal at which the option ships free. */
  freeOver?: number;
}

const DELIVERY: readonly DeliveryOption[] = [
  { value: 'standard', label: 'Standard', price: 8, days: [4, 6], freeOver: 200 },
  { value: 'express', label: 'Express', price: 18, days: [2, 2] },
  { value: 'next-day', label: 'Next day', price: 32, days: [1, 1] },
];

const isDelivery = (value: unknown): value is Delivery => DELIVERY.some((option) => option.value === value);

const PROMO_CODE = 'HIRAEL10';
const PROMO_RATE = 0.1;
const TAX_RATE = 0.08;
const PAY_MS = 1400;
const ORDER_NUMBER = 'HR-20418';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const usdFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const usd = (n: number) => usdFormat.format(n);

const dayFormat = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

const addBusinessDays = (from: Date, days: number) => {
  const date = new Date(from);
  let left = days;
  while (left > 0) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) left -= 1;
  }

  return date;
};

const describeArrival = (option: DeliveryOption, today: string | null) => {
  const [earliest, latest] = option.days;
  if (!today) {
    return earliest === latest
      ? `${earliest} business day${earliest === 1 ? '' : 's'}`
      : `${earliest} to ${latest} business days`;
  }
  const start = new Date(today);
  const first = dayFormat.format(addBusinessDays(start, earliest));
  if (earliest === latest) return `Arrives ${first}`;

  return `Arrives ${first} to ${dayFormat.format(addBusinessDays(start, latest))}`;
};

const subscribeNever = () => () => {};

// A day string, not a Date, so the snapshot is stable and the server renders the date-free copy.
const getToday = () => new Date().toDateString();

const getServerToday = () => null;

type AddressError = AddressField | 'name';

const findAddressErrors = (address: AddressValue, name: string): AddressError[] => {
  const format = formatForCountry(address.country);
  const errors: AddressError[] = [];
  if (!name.trim()) errors.push('name');
  for (const field of format.rows.flat()) {
    if (field === 'line2') continue;
    const value = address[field].trim();
    if (!value) {
      errors.push(field);
      continue;
    }
    if (field === 'postalCode' && format.postalPattern && !new RegExp(`^(?:${format.postalPattern})$`).test(value)) {
      errors.push(field);
    }
  }

  return errors;
};

// "ZIP code" keeps its capitals; "Postal code" reads as "postal code" mid-sentence.
const lowerFirst = (label: string) => (/^[A-Z][a-z]/.test(label) ? label[0].toLowerCase() + label.slice(1) : label);

const checkYour = (names: readonly string[]) =>
  names.length === 1 ? `Check your ${names[0]}.` : `Check your ${names.slice(0, -1).join(', ')} and ${names.at(-1)}.`;

const describeAddressErrors = (errors: readonly AddressError[], country: string) => {
  const { labels } = formatForCountry(country);

  return checkYour(errors.map((field) => (field === 'name' ? 'full name' : lowerFirst(labels[field]))));
};

const addressSelector = (id: string, errors: readonly AddressError[]) => {
  const [first] = errors;
  if (!first) return undefined;

  return first === 'name' ? `#${id}-name` : `#${id} [data-field="${first}"] input`;
};

const CARD_MESSAGES: Record<CreditCardField, string> = {
  number: 'card number',
  expiry: 'expiry date',
  cvc: 'security code',
};

const SHIPPING_START: AddressValue = { ...EMPTY_ADDRESS, country: 'US' };

type PayState = 'idle' | 'pending' | 'paid';

interface CheckoutAddressProps {
  id: string;
  name: string;
  onNameChange: (name: string) => void;
  address: AddressValue;
  onAddressChange: (address: AddressValue) => void;
  errors: readonly AddressError[];
  disabled: boolean;
}

const CheckoutAddress = ({
  id,
  name,
  onNameChange,
  address,
  onAddressChange,
  errors,
  disabled,
}: CheckoutAddressProps) => {
  const format = formatForCountry(address.country);

  return (
    <div id={id} data-slot="checkout-address" className="flex flex-col gap-4">
      <Field data-invalid={errors.includes('name') || undefined} className="gap-2">
        <FieldLabel htmlFor={`${id}-name`}>Full name</FieldLabel>
        <Input
          id={`${id}-name`}
          autoComplete="name"
          value={name}
          disabled={disabled}
          aria-invalid={errors.includes('name') || undefined}
          onChange={(event) => onNameChange(event.target.value)}
        />
      </Field>
      <AddressInput value={address} onValueChange={onAddressChange} disabled={disabled}>
        <AddressInputCountry priority={['US', 'CA', 'GB', 'DE']} />
        {format.rows.map((row) => (
          <div key={row.join('-')} className={cn('grid gap-4', row.length > 1 && 'sm:grid-cols-2')}>
            {row.map((field) => (
              <AddressInputField
                key={field}
                field={field}
                placeholder={field === 'line2' ? 'Optional' : undefined}
                aria-invalid={errors.includes(field) || undefined}
              />
            ))}
          </div>
        ))}
      </AddressInput>
      {errors.length > 0 && <FieldError>{describeAddressErrors(errors, address.country)}</FieldError>}
    </div>
  );
};

const SectionLegend = ({ index, children }: { index: number; children: React.ReactNode }) => (
  <FieldLegend>
    <span className="flex items-baseline gap-3">
      <span className="text-muted-foreground tabular-nums">{String(index).padStart(2, '0')}</span>
      {children}
    </span>
  </FieldLegend>
);

const Ecommerce05 = () => {
  const [email, setEmail] = React.useState('');
  const [news, setNews] = React.useState(false);
  const [name, setName] = React.useState('');
  const [shipping, setShipping] = React.useState<AddressValue>(SHIPPING_START);
  const [delivery, setDelivery] = React.useState<Delivery>('standard');
  const [card, setCard] = React.useState<CreditCardChange | null>(null);
  const [cardName, setCardName] = React.useState('');
  const [sameBilling, setSameBilling] = React.useState(true);
  const [billingName, setBillingName] = React.useState('');
  const [billing, setBilling] = React.useState<AddressValue>(SHIPPING_START);
  const [code, setCode] = React.useState('');
  const [promo, setPromo] = React.useState(false);
  const [promoError, setPromoError] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [pay, setPay] = React.useState<PayState>('idle');
  const [paidTotal, setPaidTotal] = React.useState(0);
  const payTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const today = React.useSyncExternalStore(subscribeNever, getToday, getServerToday);

  React.useEffect(() => () => clearTimeout(payTimer.current), []);

  const count = ITEMS.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = ITEMS.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = promo ? subtotal * PROMO_RATE : 0;
  const discounted = subtotal - discount;
  const option = DELIVERY.find((o) => o.value === delivery) ?? DELIVERY[0];
  const shippingFree = (o: DeliveryOption) => o.freeOver !== undefined && discounted >= o.freeOver;
  const shippingCost = shippingFree(option) ? 0 : option.price;
  const tax = discounted * TAX_RATE;
  const total = discounted + shippingCost + tax;
  const standard = DELIVERY[0];
  const toFreeShipping = standard.freeOver !== undefined ? standard.freeOver - discounted : 0;

  const emailError = submitted && !EMAIL_PATTERN.test(email.trim());
  const shippingErrors = submitted ? findAddressErrors(shipping, name) : [];
  const cardErrors: CreditCardField[] = submitted ? (card?.errors ?? ['number', 'expiry', 'cvc']) : [];
  const cardNameError = submitted && !cardName.trim();
  const billingErrors = submitted && !sameBilling ? findAddressErrors(billing, billingName) : [];
  const pending = pay === 'pending';

  const handleApplyPromo = () => {
    const valid = code.trim().toUpperCase() === PROMO_CODE;
    setPromo(valid);
    setPromoError(!valid);
    if (valid) setCode('');
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pay !== 'idle') return;
    setSubmitted(true);
    const firstCardError = card ? card.errors[0] : 'number';
    const firstInvalid = [
      !EMAIL_PATTERN.test(email.trim()) && '#ecommerce-05-email',
      addressSelector('ecommerce-05-ship', findAddressErrors(shipping, name)),
      firstCardError && `#ecommerce-05-card-${firstCardError}`,
      !cardName.trim() && '#ecommerce-05-card-name',
      !sameBilling && addressSelector('ecommerce-05-bill', findAddressErrors(billing, billingName)),
    ].find((selector) => typeof selector === 'string');
    if (firstInvalid) {
      const field = document.querySelector(firstInvalid);
      if (field instanceof HTMLElement) field.focus();

      return;
    }
    setPay('pending');
    payTimer.current = setTimeout(() => {
      setPaidTotal(total);
      setPay('paid');
    }, PAY_MS);
  };

  const handleStartOver = () => {
    setEmail('');
    setName('');
    setShipping(SHIPPING_START);
    setDelivery('standard');
    setCard(null);
    setCardName('');
    setSameBilling(true);
    setBillingName('');
    setBilling(SHIPPING_START);
    setPromo(false);
    setSubmitted(false);
    setPay('idle');
  };

  if (pay === 'paid') {
    return (
      <section data-slot="checkout" className="bg-background py-16 md:py-24">
        <div
          data-slot="checkout-confirmation"
          className={cn(SWAP, 'mx-auto flex w-full max-w-xl flex-col items-start gap-6 px-6 md:px-10')}
        >
          <CircleCheck aria-hidden className="size-8 text-success" />
          <div className="flex flex-col gap-2">
            <p className="text-xs text-muted-foreground uppercase tabular-nums">Order {ORDER_NUMBER}</p>
            <h2 className="text-3xl font-semibold tracking-tight text-balance">Thanks, your order is in.</h2>
            <p className="text-sm text-muted-foreground">
              We charged {usd(paidTotal)} and sent a receipt to{' '}
              <span className="font-medium text-foreground">{email.trim()}</span>. You&apos;ll get tracking as soon as
              it ships.
            </p>
          </div>
          <dl className="grid w-full gap-3 border-y border-border py-4 text-sm sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Ships to</dt>
              <dd>
                {name.trim()}
                <br />
                {shipping.line1.trim()}, {shipping.city.trim()}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">{option.label} delivery</dt>
              <dd>{describeArrival(option, today)}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2">
            <Button render={<a href="#" />} nativeButton={false}>
              Continue shopping
            </Button>
            <Button type="button" variant="outline" onClick={handleStartOver}>
              Start over
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section data-slot="checkout" className="bg-background py-16 md:py-24">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 md:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-16">
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-3">
            <span className={cn(ENTER, 'text-xs text-muted-foreground uppercase')}>Checkout</span>
            <h2 style={stagger(1)} className={cn(ENTER, 'text-3xl font-semibold tracking-tight sm:text-4xl')}>
              Almost yours.
            </h2>
          </div>

          <form
            data-slot="checkout-form"
            noValidate
            onSubmit={handleSubmit}
            style={stagger(2)}
            className={cn(ENTER, 'flex flex-col gap-10')}
          >
            <FieldSet>
              <SectionLegend index={1}>Contact</SectionLegend>
              <FieldGroup className="gap-4">
                <Field data-invalid={emailError || undefined} className="gap-2">
                  <FieldLabel htmlFor="ecommerce-05-email">Email</FieldLabel>
                  <Input
                    id="ecommerce-05-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    disabled={pending}
                    aria-invalid={emailError || undefined}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                  {emailError ? (
                    <FieldError>Enter an email so we can send your receipt.</FieldError>
                  ) : (
                    <FieldDescription>For your receipt and tracking updates.</FieldDescription>
                  )}
                </Field>
                <Field orientation="horizontal" className="gap-3">
                  <Checkbox
                    id="ecommerce-05-news"
                    checked={news}
                    disabled={pending}
                    onCheckedChange={(checked) => setNews(checked === true)}
                  />
                  <FieldLabel htmlFor="ecommerce-05-news">Email me about restocks and new drops</FieldLabel>
                </Field>
              </FieldGroup>
            </FieldSet>

            <FieldSet>
              <SectionLegend index={2}>Shipping address</SectionLegend>
              <CheckoutAddress
                id="ecommerce-05-ship"
                name={name}
                onNameChange={setName}
                address={shipping}
                onAddressChange={setShipping}
                errors={shippingErrors}
                disabled={pending}
              />
            </FieldSet>

            <FieldSet>
              <SectionLegend index={3}>Delivery</SectionLegend>
              <RadioGroup
                aria-label="Delivery method"
                value={delivery}
                disabled={pending}
                onValueChange={(next) => {
                  if (isDelivery(next)) setDelivery(next);
                }}
              >
                {DELIVERY.map((o) => {
                  const id = `ecommerce-05-delivery-${o.value}`;
                  const free = shippingFree(o);

                  return (
                    <FieldLabel key={o.value} htmlFor={id}>
                      <Field orientation="horizontal" className="gap-3">
                        <RadioGroupItem id={id} value={o.value} />
                        <FieldContent className="gap-0.5">
                          <FieldTitle>{o.label}</FieldTitle>
                          <FieldDescription>{describeArrival(o, today)}</FieldDescription>
                        </FieldContent>
                        <span className="text-sm font-medium tabular-nums">{free ? 'Free' : usd(o.price)}</span>
                      </Field>
                    </FieldLabel>
                  );
                })}
              </RadioGroup>
            </FieldSet>

            <FieldSet>
              <SectionLegend index={4}>Payment</SectionLegend>
              <FieldGroup className="gap-4">
                <Field data-invalid={cardErrors.length > 0 || undefined} className="gap-2">
                  <FieldLabel htmlFor="ecommerce-05-card-number">Card</FieldLabel>
                  <CreditCardInput id="ecommerce-05-card" disabled={pending} onValueChange={setCard}>
                    <CreditCardInputNumber aria-label="Card number" />
                    <CreditCardInputExpiry aria-label="Expiry date" />
                    <CreditCardInputCvc aria-label="Security code" />
                  </CreditCardInput>
                  {cardErrors.length > 0 && (
                    <FieldError>{checkYour(cardErrors.map((field) => CARD_MESSAGES[field]))}</FieldError>
                  )}
                </Field>
                <Field data-invalid={cardNameError || undefined} className="gap-2">
                  <FieldLabel htmlFor="ecommerce-05-card-name">Name on card</FieldLabel>
                  <Input
                    id="ecommerce-05-card-name"
                    autoComplete="cc-name"
                    value={cardName}
                    disabled={pending}
                    aria-invalid={cardNameError || undefined}
                    onChange={(event) => setCardName(event.target.value)}
                  />
                  {cardNameError && <FieldError>Enter the name printed on the card.</FieldError>}
                </Field>
                <Field orientation="horizontal" className="gap-3">
                  <Checkbox
                    id="ecommerce-05-same-billing"
                    checked={sameBilling}
                    disabled={pending}
                    onCheckedChange={(checked) => setSameBilling(checked === true)}
                  />
                  <FieldLabel htmlFor="ecommerce-05-same-billing">Billing address is the same as shipping</FieldLabel>
                </Field>
                {!sameBilling && (
                  <div className={SWAP}>
                    <CheckoutAddress
                      id="ecommerce-05-bill"
                      name={billingName}
                      onNameChange={setBillingName}
                      address={billing}
                      onAddressChange={setBilling}
                      errors={billingErrors}
                      disabled={pending}
                    />
                  </div>
                )}
              </FieldGroup>
            </FieldSet>

            <div className="flex flex-col gap-3">
              <Button type="submit" size="lg" disabled={pending} className="w-full">
                {pending ? (
                  <span key="pending" className={cn(SWAP, 'inline-flex items-center gap-2')}>
                    <Spinner />
                    Processing
                  </span>
                ) : (
                  <span key="pay" className={cn(SWAP, 'inline-flex items-center gap-2 tabular-nums')}>
                    <Lock />
                    Pay {usd(total)}
                  </span>
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                Your card is charged once the order ships. Free returns for 60 days.
              </p>
              <p aria-live="polite" className="sr-only">
                {pending ? 'Processing your payment' : ''}
              </p>
            </div>
          </form>
        </div>

        <aside
          data-slot="checkout-summary"
          aria-labelledby="ecommerce-05-summary"
          style={stagger(3)}
          className={cn(
            ENTER,
            'flex flex-col gap-6 self-start rounded-lg border border-border bg-muted/40 p-6 lg:sticky lg:top-8',
          )}
        >
          <div className="flex items-baseline justify-between gap-4">
            <h3 id="ecommerce-05-summary" className="text-base font-medium">
              Order summary
            </h3>
            <span className="text-sm text-muted-foreground tabular-nums">
              {count} item{count === 1 ? '' : 's'}
            </span>
          </div>

          <ul data-slot="checkout-items" className="flex flex-col gap-4">
            {ITEMS.map((item) => (
              <li key={item.id} className="flex items-center gap-4">
                <div className="relative size-16 shrink-0">
                  <div className="relative size-full overflow-hidden rounded-md border border-border bg-muted">
                    <Image src={item.image} alt="" fill sizes="64px" className="object-cover" />
                  </div>
                  {item.qty > 1 && (
                    <Badge className="absolute -end-2 -top-2" aria-hidden>
                      {item.qty}
                    </Badge>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-sm font-medium">{item.name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {item.variant}
                    {item.qty > 1 && <span className="tabular-nums">, qty {item.qty}</span>}
                  </span>
                </div>
                <span className="text-sm tabular-nums">{usd(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>

          <Separator />

          {promo ? (
            <div className={cn(SWAP, 'flex items-center justify-between gap-3 text-sm')}>
              <span className="text-muted-foreground">
                Code <span className="font-medium text-foreground uppercase">{PROMO_CODE}</span> applied
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove code ${PROMO_CODE}`}
                disabled={pending}
                onClick={() => setPromo(false)}
              >
                <X />
              </Button>
            </div>
          ) : (
            <Field data-invalid={promoError || undefined} className="gap-2">
              <InputGroup>
                <InputGroupInput
                  id="ecommerce-05-promo"
                  placeholder="Discount code"
                  aria-label="Discount code"
                  value={code}
                  disabled={pending}
                  aria-invalid={promoError || undefined}
                  onChange={(event) => {
                    setCode(event.target.value);
                    setPromoError(false);
                  }}
                  onKeyDown={(event) => {
                    if (event.key !== 'Enter') return;
                    event.preventDefault();
                    handleApplyPromo();
                  }}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton disabled={!code.trim() || pending} onClick={handleApplyPromo}>
                    Apply
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {promoError ? (
                <FieldError>That code isn&apos;t valid. Try {PROMO_CODE}.</FieldError>
              ) : (
                <FieldDescription>Try {PROMO_CODE} for 10% off.</FieldDescription>
              )}
            </Field>
          )}

          <dl data-slot="checkout-totals" className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="tabular-nums">{usd(subtotal)}</dd>
            </div>
            {promo && (
              <div className={cn(SWAP, 'flex justify-between gap-4')}>
                <dt className="text-muted-foreground">Discount</dt>
                <dd className="text-success tabular-nums">−{usd(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Shipping, {option.label.toLowerCase()}</dt>
              <dd className="tabular-nums">{shippingCost === 0 ? 'Free' : usd(shippingCost)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Estimated tax</dt>
              <dd className="tabular-nums">{usd(tax)}</dd>
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-border pt-4">
              <dt className="font-medium">Total</dt>
              <dd className="text-2xl font-semibold tabular-nums">
                <span className="me-1.5 text-xs font-normal text-muted-foreground">USD</span>
                {usd(total)}
              </dd>
            </div>
          </dl>

          {delivery === 'standard' && toFreeShipping > 0 && (
            <p className="text-xs text-muted-foreground">
              Add <span className="font-medium text-foreground tabular-nums">{usd(toFreeShipping)}</span> more for free
              standard shipping.
            </p>
          )}
        </aside>
      </div>
    </section>
  );
};

export default Ecommerce05;
