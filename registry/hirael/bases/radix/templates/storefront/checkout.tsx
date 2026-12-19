'use client';

import * as React from 'react';
import Image from 'next/image';
import { ArrowLeft, Info, Lock } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  AddressInput,
  AddressInputCountry,
  AddressInputFields,
  EMPTY_ADDRESS,
  type AddressValue,
} from '@/registry/hirael/bases/radix/components/address-input';
import {
  CreditCardInput,
  CreditCardInputCvc,
  CreditCardInputExpiry,
  CreditCardInputNumber,
  type CreditCardChange,
} from '@/registry/hirael/bases/radix/components/credit-card-input';
import { Alert, AlertDescription } from '@/registry/hirael/bases/radix/ui/alert';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldTitle,
} from '@/registry/hirael/bases/radix/ui/field';
import { Input } from '@/registry/hirael/bases/radix/ui/input';
import { RadioGroup, RadioGroupItem } from '@/registry/hirael/bases/radix/ui/radio-group';
import { Separator } from '@/registry/hirael/bases/radix/ui/separator';

import { cartTotals, TotalsList, type CartTotals } from './cart';
import { findProduct, money, SHIPPING_METHODS, variantOf, type CartLine } from './data';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-2 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SECTION = 'flex flex-col gap-4 border-b border-border pb-8 last:border-b-0';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type CheckoutError = 'email' | 'name' | 'address' | 'card';

const SHIPPING_START: AddressValue = { ...EMPTY_ADDRESS, country: 'JO' };

interface CheckoutForm {
  email: string;
  name: string;
  address: AddressValue;
  card: CreditCardChange | null;
}

const findErrors = ({ email, name, address, card }: CheckoutForm): CheckoutError[] => {
  const errors: CheckoutError[] = [];
  if (!EMAIL_PATTERN.test(email.trim())) errors.push('email');
  if (!name.trim()) errors.push('name');
  if (!address.line1.trim() || !address.city.trim()) errors.push('address');
  if (!card?.valid) errors.push('card');

  return errors;
};

interface OrderSummaryProps {
  lines: CartLine[];
  totals: CartTotals;
}

const OrderSummary = ({ lines, totals }: OrderSummaryProps) => (
  <aside
    aria-labelledby="storefront-summary"
    className="flex h-fit flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground lg:sticky lg:top-20"
  >
    <h2 id="storefront-summary" className="font-medium">
      Order summary
    </h2>
    <ul className="flex flex-col gap-3">
      {lines.map((line) => {
        const product = findProduct(line.productId);
        if (!product) return null;

        return (
          <li key={line.key} className="flex items-center gap-3 text-sm">
            <span className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
              <Image src={variantOf(product, line.color).image} alt="" fill sizes="48px" className="object-cover" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-medium">{product.name}</span>
              <span className="text-xs text-muted-foreground">
                {line.color}
                {line.size && `, ${line.size}`}, qty {line.quantity}
              </span>
            </span>
            <span className="tabular-nums">{money.format(product.price * line.quantity)}</span>
          </li>
        );
      })}
    </ul>
    <Separator />
    <TotalsList totals={totals} />
  </aside>
);

interface ShippingMethodPickerProps {
  methodId: string;
  isStandardFree: boolean;
  onMethodChange: (id: string) => void;
}

const ShippingMethodPicker = ({ methodId, isStandardFree, onMethodChange }: ShippingMethodPickerProps) => (
  <RadioGroup value={methodId} onValueChange={onMethodChange} aria-label="Shipping method">
    {SHIPPING_METHODS.map((method) => {
      const id = `storefront-shipping-${method.id}`;
      const isFree = method.id === 'standard' && isStandardFree;

      return (
        <FieldLabel key={method.id} htmlFor={id}>
          <Field orientation="horizontal">
            <RadioGroupItem id={id} value={method.id} />
            <FieldContent>
              <FieldTitle>{method.label}</FieldTitle>
              <FieldDescription>{method.eta}</FieldDescription>
            </FieldContent>
            <span className="text-sm font-medium tabular-nums">{isFree ? 'Free' : money.format(method.price)}</span>
          </Field>
        </FieldLabel>
      );
    })}
  </RadioGroup>
);

interface ContactSectionProps {
  form: CheckoutForm;
  errors: CheckoutError[];
  onChange: (patch: Partial<CheckoutForm>) => void;
}

const ContactSection = ({ form, errors, onChange }: ContactSectionProps) => (
  <section className={SECTION}>
    <h2 className="font-medium">Contact</h2>
    <Field data-invalid={errors.includes('email') || undefined}>
      <FieldLabel htmlFor="storefront-email">Email</FieldLabel>
      <Input
        id="storefront-email"
        type="email"
        autoComplete="email"
        aria-invalid={errors.includes('email') || undefined}
        value={form.email}
        onChange={(event) => onChange({ email: event.target.value })}
      />
      {errors.includes('email') && <FieldError>Enter an email for the receipt.</FieldError>}
    </Field>
  </section>
);

const ShippingSection = ({ form, errors, onChange }: ContactSectionProps) => (
  <section className={SECTION}>
    <h2 className="font-medium">Shipping address</h2>
    <Field data-invalid={errors.includes('name') || undefined}>
      <FieldLabel htmlFor="storefront-name">Full name</FieldLabel>
      <Input
        id="storefront-name"
        autoComplete="name"
        aria-invalid={errors.includes('name') || undefined}
        value={form.name}
        onChange={(event) => onChange({ name: event.target.value })}
      />
    </Field>
    <AddressInput value={form.address} onValueChange={(address) => onChange({ address })}>
      <AddressInputCountry priority={['JO', 'AE', 'US', 'GB']} />
      <AddressInputFields />
    </AddressInput>
    {(errors.includes('name') || errors.includes('address')) && (
      <FieldError>Add a name, a street address and a city.</FieldError>
    )}
  </section>
);

const PaymentSection = ({ errors, onChange }: Omit<ContactSectionProps, 'form'>) => (
  <section className={SECTION}>
    <h2 className="flex items-center gap-2 font-medium">
      <Lock aria-hidden className="size-4 text-muted-foreground" />
      Payment
    </h2>
    <Field data-invalid={errors.includes('card') || undefined}>
      <FieldLabel htmlFor="storefront-card">Card</FieldLabel>
      <CreditCardInput id="storefront-card" onValueChange={(card) => onChange({ card })}>
        <CreditCardInputNumber aria-label="Card number" />
        <CreditCardInputExpiry aria-label="Expiry date" />
        <CreditCardInputCvc aria-label="Security code" />
      </CreditCardInput>
      {errors.includes('card') && <FieldError>Check the card number, expiry and security code.</FieldError>}
    </Field>
  </section>
);

interface CheckoutProps {
  lines: CartLine[];
  isPromoApplied: boolean;
  onBack: () => void;
  onPlaceOrder: (email: string) => void;
}

export const Checkout = ({ lines, isPromoApplied, onBack, onPlaceOrder }: CheckoutProps) => {
  const [form, setForm] = React.useState<CheckoutForm>({ email: '', name: '', address: SHIPPING_START, card: null });
  const [methodId, setMethodId] = React.useState(SHIPPING_METHODS[0].id);
  const [errors, setErrors] = React.useState<CheckoutError[]>([]);
  const method = SHIPPING_METHODS.find((item) => item.id === methodId) ?? SHIPPING_METHODS[0];
  const totals = cartTotals(lines, isPromoApplied, method);
  const isStandardFree = cartTotals(lines, isPromoApplied, SHIPPING_METHODS[0]).shipping === 0;

  const handleChange = (patch: Partial<CheckoutForm>) => setForm((current) => ({ ...current, ...patch }));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = findErrors(form);
    setErrors(nextErrors);
    if (nextErrors.length === 0) onPlaceOrder(form.email.trim());
  };

  return (
    <div className={cn(ENTER, 'mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6')}>
      <Button type="button" variant="ghost" size="sm" className="self-start" onClick={onBack}>
        <ArrowLeft className="rtl:rotate-180" />
        Back to the shop
      </Button>
      <h1 className="text-3xl font-semibold tracking-tight">Checkout</h1>
      <div className="grid gap-10 lg:grid-cols-[1fr_24rem]">
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-8">
          <Alert>
            <Info />
            <AlertDescription>This is a demo store. Nothing is charged and no details are sent.</AlertDescription>
          </Alert>
          <ContactSection form={form} errors={errors} onChange={handleChange} />
          <ShippingSection form={form} errors={errors} onChange={handleChange} />
          <section className={SECTION}>
            <h2 className="font-medium">Shipping method</h2>
            <ShippingMethodPicker methodId={methodId} isStandardFree={isStandardFree} onMethodChange={setMethodId} />
          </section>
          <PaymentSection errors={errors} onChange={handleChange} />
          <Button type="submit" size="lg">
            Place order, {money.format(totals.total)}
          </Button>
        </form>
        <OrderSummary lines={lines} totals={totals} />
      </div>
    </div>
  );
};
