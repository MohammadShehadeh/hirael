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

const itemCount = ITEMS.reduce((sum, item) => sum + item.qty, 0);
const subtotal = ITEMS.reduce((sum, item) => sum + item.price * item.qty, 0);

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

const describeBusinessDays = (earliest: number, latest: number) => {
  if (earliest !== latest) return `${earliest} to ${latest} business days`;

  return `${earliest} business day${earliest === 1 ? '' : 's'}`;
};

const describeArrival = (option: DeliveryOption, today: string | null) => {
  const [earliest, latest] = option.days;
  if (!today) return describeBusinessDays(earliest, latest);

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

const CARD_FIELDS: readonly CreditCardField[] = ['number', 'expiry', 'cvc'];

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
  isDisabled: boolean;
}

const CheckoutAddress = ({
  id,
  name,
  onNameChange,
  address,
  onAddressChange,
  errors,
  isDisabled,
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
          disabled={isDisabled}
          aria-invalid={errors.includes('name') || undefined}
          onChange={(event) => onNameChange(event.target.value)}
        />
      </Field>
      <AddressInput value={address} onValueChange={onAddressChange} disabled={isDisabled}>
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

interface SectionLegendProps {
  index: number;
  children: React.ReactNode;
}

const SectionLegend = ({ index, children }: SectionLegendProps) => (
  <FieldLegend>
    <span className="flex items-baseline gap-3">
      <span className="text-muted-foreground tabular-nums">{String(index).padStart(2, '0')}</span>
      {children}
    </span>
  </FieldLegend>
);

const isShippingFree = (option: DeliveryOption, discounted: number) =>
  option.freeOver !== undefined && discounted >= option.freeOver;

const calculateTotals = (delivery: Delivery, isPromoApplied: boolean) => {
  const discount = isPromoApplied ? subtotal * PROMO_RATE : 0;
  const discounted = subtotal - discount;
  const deliveryOption = DELIVERY.find((candidate) => candidate.value === delivery) ?? DELIVERY[0];
  const shippingCost = isShippingFree(deliveryOption, discounted) ? 0 : deliveryOption.price;
  const tax = discounted * TAX_RATE;
  const [standard] = DELIVERY;
  const toFreeShipping = standard.freeOver !== undefined ? standard.freeOver - discounted : 0;

  return {
    discount,
    discounted,
    deliveryOption,
    shippingCost,
    tax,
    total: discounted + shippingCost + tax,
    toFreeShipping,
  };
};

type CheckoutTotals = ReturnType<typeof calculateTotals>;

const useCheckoutFields = () => {
  const [email, setEmail] = React.useState('');
  const [wantsNews, setWantsNews] = React.useState(false);
  const [name, setName] = React.useState('');
  const [shipping, setShipping] = React.useState<AddressValue>(SHIPPING_START);
  const [delivery, setDelivery] = React.useState<Delivery>('standard');
  const [card, setCard] = React.useState<CreditCardChange | null>(null);
  const [cardName, setCardName] = React.useState('');
  const [isBillingSameAsShipping, setIsBillingSameAsShipping] = React.useState(true);
  const [billingName, setBillingName] = React.useState('');
  const [billing, setBilling] = React.useState<AddressValue>(SHIPPING_START);

  const reset = () => {
    setEmail('');
    setName('');
    setShipping(SHIPPING_START);
    setDelivery('standard');
    setCard(null);
    setCardName('');
    setIsBillingSameAsShipping(true);
    setBillingName('');
    setBilling(SHIPPING_START);
  };

  return {
    email,
    wantsNews,
    name,
    shipping,
    delivery,
    card,
    cardName,
    isBillingSameAsShipping,
    billingName,
    billing,
    setEmail,
    setWantsNews,
    setName,
    setShipping,
    setDelivery,
    setCard,
    setCardName,
    setIsBillingSameAsShipping,
    setBillingName,
    setBilling,
    reset,
  };
};

type CheckoutFields = ReturnType<typeof useCheckoutFields>;

type ValidatedFields = Pick<
  CheckoutFields,
  'email' | 'name' | 'shipping' | 'card' | 'cardName' | 'isBillingSameAsShipping' | 'billingName' | 'billing'
>;

const findCheckoutErrors = (fields: ValidatedFields, isSubmitted: boolean) => {
  const { email, name, shipping, card, cardName, isBillingSameAsShipping, billingName, billing } = fields;
  const cardErrors = card?.errors ?? CARD_FIELDS;

  return {
    email: isSubmitted && !EMAIL_PATTERN.test(email.trim()),
    shipping: isSubmitted ? findAddressErrors(shipping, name) : [],
    card: isSubmitted ? cardErrors : [],
    cardName: isSubmitted && !cardName.trim(),
    billing: isSubmitted && !isBillingSameAsShipping ? findAddressErrors(billing, billingName) : [],
  };
};

type CheckoutErrors = ReturnType<typeof findCheckoutErrors>;

const findFirstInvalidSelector = (fields: ValidatedFields) => {
  const { email, name, shipping, card, cardName, isBillingSameAsShipping, billingName, billing } = fields;
  const firstCardError = card ? card.errors[0] : 'number';

  return [
    !EMAIL_PATTERN.test(email.trim()) && '#ecommerce-05-email',
    addressSelector('ecommerce-05-ship', findAddressErrors(shipping, name)),
    firstCardError && `#ecommerce-05-card-${firstCardError}`,
    !cardName.trim() && '#ecommerce-05-card-name',
    !isBillingSameAsShipping && addressSelector('ecommerce-05-bill', findAddressErrors(billing, billingName)),
  ].find((selector) => typeof selector === 'string');
};

const usePromo = () => {
  const [code, setCode] = React.useState('');
  const [isApplied, setIsApplied] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);

  const change = (next: string) => {
    setCode(next);
    setHasError(false);
  };

  const apply = () => {
    const isValid = code.trim().toUpperCase() === PROMO_CODE;
    setIsApplied(isValid);
    setHasError(!isValid);
    if (isValid) setCode('');
  };

  const remove = () => setIsApplied(false);

  return { code, isApplied, hasError, change, apply, remove };
};

type Promo = ReturnType<typeof usePromo>;

const usePayment = () => {
  const [status, setStatus] = React.useState<PayState>('idle');
  const [paidTotal, setPaidTotal] = React.useState(0);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  const start = (total: number) => {
    setStatus('pending');
    timer.current = setTimeout(() => {
      setPaidTotal(total);
      setStatus('paid');
    }, PAY_MS);
  };

  const reset = () => setStatus('idle');

  return { status, paidTotal, start, reset };
};

const useCheckout = () => {
  const fields = useCheckoutFields();
  const promo = usePromo();
  const payment = usePayment();
  const [isSubmitted, setIsSubmitted] = React.useState(false);

  const totals = calculateTotals(fields.delivery, promo.isApplied);
  const errors = findCheckoutErrors(fields, isSubmitted);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (payment.status !== 'idle') return;

    setIsSubmitted(true);

    const firstInvalid = findFirstInvalidSelector(fields);
    if (firstInvalid) {
      const field = document.querySelector(firstInvalid);
      if (field instanceof HTMLElement) field.focus();

      return;
    }

    payment.start(totals.total);
  };

  const startOver = () => {
    fields.reset();
    promo.remove();
    setIsSubmitted(false);
    payment.reset();
  };

  return { fields, promo, payment, totals, errors, handleSubmit, startOver };
};

interface OrderConfirmationProps {
  email: string;
  name: string;
  shipping: Pick<AddressValue, 'line1' | 'city'>;
  deliveryOption: DeliveryOption;
  paidTotal: number;
  today: string | null;
  onStartOver: () => void;
}

const OrderConfirmation = ({
  email,
  name,
  shipping,
  deliveryOption,
  paidTotal,
  today,
  onStartOver,
}: OrderConfirmationProps) => (
  <>
    <CircleCheck aria-hidden className="size-8 text-success" />
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted-foreground uppercase tabular-nums">Order {ORDER_NUMBER}</p>
      <h2 className="text-3xl font-semibold tracking-tight text-balance">Thanks, your order is in.</h2>
      <p className="text-sm text-muted-foreground">
        We charged {usd(paidTotal)} and sent a receipt to{' '}
        <span className="font-medium text-foreground">{email.trim()}</span>. You&apos;ll get tracking as soon as it
        ships.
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
        <dt className="text-muted-foreground">{deliveryOption.label} delivery</dt>
        <dd>{describeArrival(deliveryOption, today)}</dd>
      </div>
    </dl>
    <div className="flex flex-wrap gap-2">
      <Button render={<a href="#" />} nativeButton={false}>
        Continue shopping
      </Button>
      <Button type="button" variant="outline" onClick={onStartOver}>
        Start over
      </Button>
    </div>
  </>
);

const CheckoutHeading = () => (
  <div className="flex flex-col gap-3">
    <span className={cn(ENTER, 'text-xs text-muted-foreground uppercase')}>Checkout</span>
    <h2 style={stagger(1)} className={cn(ENTER, 'text-3xl font-semibold tracking-tight sm:text-4xl')}>
      Almost yours.
    </h2>
  </div>
);

interface ContactFieldsProps {
  fields: Pick<CheckoutFields, 'email' | 'wantsNews' | 'setEmail' | 'setWantsNews'>;
  hasEmailError: boolean;
  isDisabled: boolean;
}

const ContactFields = ({ fields, hasEmailError, isDisabled }: ContactFieldsProps) => (
  <FieldSet>
    <SectionLegend index={1}>Contact</SectionLegend>
    <FieldGroup className="gap-4">
      <Field data-invalid={hasEmailError || undefined} className="gap-2">
        <FieldLabel htmlFor="ecommerce-05-email">Email</FieldLabel>
        <Input
          id="ecommerce-05-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={fields.email}
          disabled={isDisabled}
          aria-invalid={hasEmailError || undefined}
          onChange={(event) => fields.setEmail(event.target.value)}
        />
        {hasEmailError ? (
          <FieldError>Enter an email so we can send your receipt.</FieldError>
        ) : (
          <FieldDescription>For your receipt and tracking updates.</FieldDescription>
        )}
      </Field>
      <Field orientation="horizontal" className="gap-3">
        <Checkbox
          id="ecommerce-05-news"
          checked={fields.wantsNews}
          disabled={isDisabled}
          onCheckedChange={(checked) => fields.setWantsNews(checked === true)}
        />
        <FieldLabel htmlFor="ecommerce-05-news">Email me about restocks and new drops</FieldLabel>
      </Field>
    </FieldGroup>
  </FieldSet>
);

interface DeliveryOptionsProps {
  delivery: Delivery;
  discounted: number;
  today: string | null;
  isDisabled: boolean;
  onDeliveryChange: (delivery: Delivery) => void;
}

const DeliveryOptions = ({ delivery, discounted, today, isDisabled, onDeliveryChange }: DeliveryOptionsProps) => (
  <FieldSet>
    <SectionLegend index={3}>Delivery</SectionLegend>
    <RadioGroup
      aria-label="Delivery method"
      value={delivery}
      disabled={isDisabled}
      onValueChange={(next) => {
        if (isDelivery(next)) onDeliveryChange(next);
      }}
    >
      {DELIVERY.map((option) => {
        const id = `ecommerce-05-delivery-${option.value}`;

        return (
          <FieldLabel key={option.value} htmlFor={id}>
            <Field orientation="horizontal" className="gap-3">
              <RadioGroupItem id={id} value={option.value} />
              <FieldContent className="gap-0.5">
                <FieldTitle>{option.label}</FieldTitle>
                <FieldDescription>{describeArrival(option, today)}</FieldDescription>
              </FieldContent>
              <span className="text-sm font-medium tabular-nums">
                {isShippingFree(option, discounted) ? 'Free' : usd(option.price)}
              </span>
            </Field>
          </FieldLabel>
        );
      })}
    </RadioGroup>
  </FieldSet>
);

interface PaymentFieldsProps {
  fields: Pick<
    CheckoutFields,
    'cardName' | 'isBillingSameAsShipping' | 'setCard' | 'setCardName' | 'setIsBillingSameAsShipping'
  >;
  errors: Pick<CheckoutErrors, 'card' | 'cardName'>;
  isDisabled: boolean;
  children: React.ReactNode;
}

const PaymentFields = ({ fields, errors, isDisabled, children }: PaymentFieldsProps) => (
  <FieldSet>
    <SectionLegend index={4}>Payment</SectionLegend>
    <FieldGroup className="gap-4">
      <Field data-invalid={errors.card.length > 0 || undefined} className="gap-2">
        <FieldLabel htmlFor="ecommerce-05-card-number">Card</FieldLabel>
        <CreditCardInput id="ecommerce-05-card" disabled={isDisabled} onValueChange={fields.setCard}>
          <CreditCardInputNumber aria-label="Card number" />
          <CreditCardInputExpiry aria-label="Expiry date" />
          <CreditCardInputCvc aria-label="Security code" />
        </CreditCardInput>
        {errors.card.length > 0 && (
          <FieldError>{checkYour(errors.card.map((field) => CARD_MESSAGES[field]))}</FieldError>
        )}
      </Field>
      <Field data-invalid={errors.cardName || undefined} className="gap-2">
        <FieldLabel htmlFor="ecommerce-05-card-name">Name on card</FieldLabel>
        <Input
          id="ecommerce-05-card-name"
          autoComplete="cc-name"
          value={fields.cardName}
          disabled={isDisabled}
          aria-invalid={errors.cardName || undefined}
          onChange={(event) => fields.setCardName(event.target.value)}
        />
        {errors.cardName && <FieldError>Enter the name printed on the card.</FieldError>}
      </Field>
      <Field orientation="horizontal" className="gap-3">
        <Checkbox
          id="ecommerce-05-same-billing"
          checked={fields.isBillingSameAsShipping}
          disabled={isDisabled}
          onCheckedChange={(checked) => fields.setIsBillingSameAsShipping(checked === true)}
        />
        <FieldLabel htmlFor="ecommerce-05-same-billing">Billing address is the same as shipping</FieldLabel>
      </Field>
      {!fields.isBillingSameAsShipping && <div className={SWAP}>{children}</div>}
    </FieldGroup>
  </FieldSet>
);

interface PayButtonProps {
  total: number;
  isPending: boolean;
}

const PayButton = ({ total, isPending }: PayButtonProps) => (
  <div className="flex flex-col gap-3">
    <Button type="submit" size="lg" disabled={isPending} className="w-full">
      {isPending ? (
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
      {isPending ? 'Processing your payment' : ''}
    </p>
  </div>
);

interface CheckoutFormProps {
  fields: Omit<CheckoutFields, 'card' | 'reset'>;
  errors: CheckoutErrors;
  totals: Pick<CheckoutTotals, 'discounted' | 'total'>;
  today: string | null;
  isPending: boolean;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

const CheckoutForm = ({ fields, errors, totals, today, isPending, onSubmit }: CheckoutFormProps) => (
  <form
    data-slot="checkout-form"
    noValidate
    onSubmit={onSubmit}
    style={stagger(2)}
    className={cn(ENTER, 'flex flex-col gap-10')}
  >
    <ContactFields fields={fields} hasEmailError={errors.email} isDisabled={isPending} />

    <FieldSet>
      <SectionLegend index={2}>Shipping address</SectionLegend>
      <CheckoutAddress
        id="ecommerce-05-ship"
        name={fields.name}
        onNameChange={fields.setName}
        address={fields.shipping}
        onAddressChange={fields.setShipping}
        errors={errors.shipping}
        isDisabled={isPending}
      />
    </FieldSet>

    <DeliveryOptions
      delivery={fields.delivery}
      discounted={totals.discounted}
      today={today}
      isDisabled={isPending}
      onDeliveryChange={fields.setDelivery}
    />

    <PaymentFields fields={fields} errors={errors} isDisabled={isPending}>
      <CheckoutAddress
        id="ecommerce-05-bill"
        name={fields.billingName}
        onNameChange={fields.setBillingName}
        address={fields.billing}
        onAddressChange={fields.setBilling}
        errors={errors.billing}
        isDisabled={isPending}
      />
    </PaymentFields>

    <PayButton total={totals.total} isPending={isPending} />
  </form>
);

const OrderItems = () => (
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
);

interface AppliedPromoCodeProps {
  isDisabled: boolean;
  onRemove: () => void;
}

const AppliedPromoCode = ({ isDisabled, onRemove }: AppliedPromoCodeProps) => (
  <div className={cn(SWAP, 'flex items-center justify-between gap-3 text-sm')}>
    <span className="text-muted-foreground">
      Code <span className="font-medium text-foreground uppercase">{PROMO_CODE}</span> applied
    </span>
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={`Remove code ${PROMO_CODE}`}
      disabled={isDisabled}
      onClick={onRemove}
    >
      <X />
    </Button>
  </div>
);

interface PromoCodeFieldProps {
  promo: Pick<Promo, 'code' | 'hasError' | 'change' | 'apply'>;
  isDisabled: boolean;
}

const PromoCodeField = ({ promo, isDisabled }: PromoCodeFieldProps) => (
  <Field data-invalid={promo.hasError || undefined} className="gap-2">
    <InputGroup>
      <InputGroupInput
        id="ecommerce-05-promo"
        placeholder="Discount code"
        aria-label="Discount code"
        value={promo.code}
        disabled={isDisabled}
        aria-invalid={promo.hasError || undefined}
        onChange={(event) => promo.change(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          promo.apply();
        }}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton disabled={!promo.code.trim() || isDisabled} onClick={promo.apply}>
          Apply
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
    {promo.hasError ? (
      <FieldError>That code isn&apos;t valid. Try {PROMO_CODE}.</FieldError>
    ) : (
      <FieldDescription>Try {PROMO_CODE} for 10% off.</FieldDescription>
    )}
  </Field>
);

const TOTALS_ROW = 'flex justify-between gap-4';

interface TotalsRowProps {
  label: React.ReactNode;
  children: React.ReactNode;
}

const TotalsRow = ({ label, children }: TotalsRowProps) => (
  <div className={TOTALS_ROW}>
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="tabular-nums">{children}</dd>
  </div>
);

interface OrderTotalsProps {
  totals: Pick<CheckoutTotals, 'discount' | 'deliveryOption' | 'shippingCost' | 'tax' | 'total'>;
  isPromoApplied: boolean;
}

const OrderTotals = ({ totals, isPromoApplied }: OrderTotalsProps) => (
  <dl data-slot="checkout-totals" className="flex flex-col gap-2 text-sm">
    <TotalsRow label="Subtotal">{usd(subtotal)}</TotalsRow>
    {isPromoApplied && (
      <div className={cn(SWAP, TOTALS_ROW)}>
        <dt className="text-muted-foreground">Discount</dt>
        <dd className="text-success tabular-nums">−{usd(totals.discount)}</dd>
      </div>
    )}
    <TotalsRow label={<>Shipping, {totals.deliveryOption.label.toLowerCase()}</>}>
      {totals.shippingCost === 0 ? 'Free' : usd(totals.shippingCost)}
    </TotalsRow>
    <TotalsRow label="Estimated tax">{usd(totals.tax)}</TotalsRow>
    <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-border pt-4">
      <dt className="font-medium">Total</dt>
      <dd className="text-2xl font-semibold tabular-nums">
        <span className="me-1.5 text-xs font-normal text-muted-foreground">USD</span>
        {usd(totals.total)}
      </dd>
    </div>
  </dl>
);

interface OrderSummaryProps {
  promo: Promo;
  totals: Pick<CheckoutTotals, 'discount' | 'deliveryOption' | 'shippingCost' | 'tax' | 'total' | 'toFreeShipping'>;
  delivery: Delivery;
  isPending: boolean;
}

const OrderSummary = ({ promo, totals, delivery, isPending }: OrderSummaryProps) => (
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
        {itemCount} item{itemCount === 1 ? '' : 's'}
      </span>
    </div>

    <OrderItems />

    <Separator />

    {promo.isApplied ? (
      <AppliedPromoCode isDisabled={isPending} onRemove={promo.remove} />
    ) : (
      <PromoCodeField promo={promo} isDisabled={isPending} />
    )}

    <OrderTotals totals={totals} isPromoApplied={promo.isApplied} />

    {delivery === 'standard' && totals.toFreeShipping > 0 && (
      <p className="text-xs text-muted-foreground">
        Add <span className="font-medium text-foreground tabular-nums">{usd(totals.toFreeShipping)}</span> more for free
        standard shipping.
      </p>
    )}
  </aside>
);

const Ecommerce05 = () => {
  const { fields, promo, payment, totals, errors, handleSubmit, startOver } = useCheckout();
  const today = React.useSyncExternalStore(subscribeNever, getToday, getServerToday);
  const isPending = payment.status === 'pending';

  return (
    <section data-slot="checkout" className="bg-background py-16 md:py-24">
      {payment.status === 'paid' ? (
        <div
          data-slot="checkout-confirmation"
          className={cn(SWAP, 'mx-auto flex w-full max-w-xl flex-col items-start gap-6 px-6 md:px-10')}
        >
          <OrderConfirmation
            email={fields.email}
            name={fields.name}
            shipping={fields.shipping}
            deliveryOption={totals.deliveryOption}
            paidTotal={payment.paidTotal}
            today={today}
            onStartOver={startOver}
          />
        </div>
      ) : (
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 md:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-16">
          <div className="flex flex-col gap-10">
            <CheckoutHeading />

            <CheckoutForm
              fields={fields}
              errors={errors}
              totals={totals}
              today={today}
              isPending={isPending}
              onSubmit={handleSubmit}
            />
          </div>

          <OrderSummary promo={promo} totals={totals} delivery={fields.delivery} isPending={isPending} />
        </div>
      )}
    </section>
  );
};

export default Ecommerce05;
