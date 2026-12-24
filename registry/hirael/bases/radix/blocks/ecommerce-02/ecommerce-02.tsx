'use client';

import * as React from 'react';
import Image from 'next/image';
import { ArrowRight, CircleCheck, Minus, Plus, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/registry/hirael/bases/radix/ui/card';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/registry/hirael/bases/radix/ui/empty';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/registry/hirael/bases/radix/ui/input-group';
import { Separator } from '@/registry/hirael/bases/radix/ui/separator';
import { Spinner } from '@/registry/hirael/bases/radix/ui/spinner';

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

const INITIAL_ITEMS: readonly LineItem[] = [
  {
    id: 'atlas-headphones',
    name: 'Atlas Over-Ear Headphones',
    variant: 'Graphite',
    price: 249,
    qty: 1,
    image: '/media/blocks/ecommerce-02/atlas-headphones.jpg',
  },
  {
    id: 'meridian-watch',
    name: 'Meridian Chrono Watch',
    variant: 'Steel, 40mm',
    price: 389,
    qty: 1,
    image: '/media/blocks/ecommerce-02/meridian-watch.jpg',
  },
  {
    id: 'hydra-bottle',
    name: 'Hydra Steel Bottle',
    variant: 'Matte black, 750ml',
    price: 32,
    qty: 2,
    image: '/media/blocks/ecommerce-02/hydra-bottle.jpg',
  },
];

const PROMO_CODE = 'HIRAEL10';
const PROMO_RATE = 0.1;
const FREE_SHIPPING_OVER = 200;
const SHIPPING_FLAT = 12;
const MAX_QTY = 10;
const REMOVE_MS = 220;
const CHECKOUT_MS = 1200;
const ORDER_NUMBER = 'HR-20417';

type CheckoutState = 'idle' | 'pending' | 'placed';

const usdFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const usd = (n: number) => usdFormat.format(n);

const EYEBROW = 'text-xs text-muted-foreground uppercase';
const SUMMARY_ROW = 'flex items-center justify-between text-sm';

const calculateTotals = (activeItems: readonly LineItem[], isPromoApplied: boolean) => {
  const count = activeItems.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = activeItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = isPromoApplied ? subtotal * PROMO_RATE : 0;
  const shipping = activeItems.length === 0 || subtotal - discount >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FLAT;

  return { count, subtotal, discount, shipping, total: subtotal - discount + shipping };
};

type CartTotals = ReturnType<typeof calculateTotals>;

const useTimers = () => {
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);

  React.useEffect(() => {
    const pending = timers.current;

    return () => pending.forEach(clearTimeout);
  }, []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  return { later };
};

type Later = ReturnType<typeof useTimers>['later'];

const useCart = (later: Later) => {
  const [items, setItems] = React.useState<readonly LineItem[]>(INITIAL_ITEMS);
  const [removing, setRemoving] = React.useState<readonly string[]>([]);

  const active = items.filter((item) => !removing.includes(item.id));

  const setQuantity = (id: string, qty: number) =>
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, qty: Math.min(MAX_QTY, Math.max(1, qty)) } : item)),
    );

  const remove = (id: string) => {
    setRemoving((prev) => [...prev, id]);
    later(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
      setRemoving((prev) => prev.filter((removingId) => removingId !== id));
    }, REMOVE_MS);
  };

  const restore = () => setItems(INITIAL_ITEMS);

  return { items, removing, active, setQuantity, remove, restore };
};

type Cart = ReturnType<typeof useCart>;

const usePromo = () => {
  const [code, setCode] = React.useState('');
  const [isApplied, setIsApplied] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);

  const change = (next: string) => {
    setCode(next);
    setHasError(false);
  };

  const apply = () => {
    if (code.trim().toUpperCase() !== PROMO_CODE) {
      setHasError(true);

      return;
    }

    setIsApplied(true);
    setHasError(false);
  };

  const remove = () => setIsApplied(false);

  const clear = () => {
    setIsApplied(false);
    setCode('');
  };

  return { code, isApplied, hasError, change, apply, remove, clear };
};

type Promo = ReturnType<typeof usePromo>;

interface CartHeaderProps {
  isPlaced: boolean;
  itemCount: number;
}

const CartHeader = ({ isPlaced, itemCount }: CartHeaderProps) => {
  return (
    <div data-slot="ecommerce-header" className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex flex-col gap-4">
        <span className={cn(ENTER, EYEBROW)}>Cart</span>
        <h2
          style={stagger(1, 70)}
          className={cn(ENTER, 'font-serif text-4xl leading-[1.04] font-medium tracking-tight sm:text-5xl md:text-6xl')}
        >
          {isPlaced ? 'On its way.' : 'Almost yours.'}
        </h2>
      </div>
      {!isPlaced && (
        <span
          style={stagger(2, 70)}
          aria-live="polite"
          className={cn(ENTER, 'text-xs text-muted-foreground uppercase tabular-nums')}
        >
          {itemCount} item{itemCount === 1 ? '' : 's'}
        </span>
      )}
    </div>
  );
};

interface OrderPlacedDetailsProps {
  total: number;
  onStartOver: () => void;
}

const OrderPlacedDetails = ({ total, onStartOver }: OrderPlacedDetailsProps) => {
  return (
    <>
      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-2 text-lg font-medium tracking-tight">
          <CircleCheck aria-hidden className="size-5 shrink-0 text-success" />
          Order placed
        </p>
        <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
          We sent a receipt to your email and will write again when the parcel ships, usually within two working days.
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-4 border-y border-border py-4 text-sm">
        <div className="flex flex-col gap-1">
          <dt className={EYEBROW}>Order number</dt>
          <dd dir="ltr" className="text-start font-medium tabular-nums">
            {ORDER_NUMBER}
          </dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className={EYEBROW}>Charged</dt>
          <dd className="font-medium tabular-nums">{usd(total)}</dd>
        </div>
      </dl>
      <Button variant="outline" size="sm" className="w-fit" onClick={onStartOver}>
        Start a new order
      </Button>
    </>
  );
};

interface EmptyCartProps {
  onRestore: () => void;
}

const EmptyCart = ({ onRestore }: EmptyCartProps) => {
  return (
    <Empty data-slot="ecommerce-empty" className={SWAP}>
      <EmptyHeader>
        <EmptyTitle>Your cart is empty</EmptyTitle>
        <EmptyDescription>
          The headphones, watch and bottles you removed are still in stock if you change your mind.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" size="sm" onClick={onRestore}>
          Put them back
        </Button>
      </EmptyContent>
    </Empty>
  );
};

interface QuantityStepperProps {
  name: string;
  quantity: number;
  isDisabled: boolean;
  onChange: (quantity: number) => void;
}

const QuantityStepper = ({ name, quantity, isDisabled, onChange }: QuantityStepperProps) => {
  return (
    <div className="mt-2 inline-flex w-fit items-center rounded-sm border border-border">
      <Button
        variant="ghost"
        size="icon"
        className="size-7"
        onClick={() => onChange(quantity - 1)}
        disabled={quantity <= 1 || isDisabled}
        aria-label={`Decrease quantity of ${name}`}
      >
        <Minus className="size-3" />
      </Button>
      <span className="w-8 text-center text-xs tabular-nums" aria-live="polite">
        {quantity}
      </span>
      <Button
        variant="ghost"
        size="icon"
        className="size-7"
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= MAX_QTY || isDisabled}
        aria-label={`Increase quantity of ${name}`}
      >
        <Plus className="size-3" />
      </Button>
    </div>
  );
};

interface CartItemRowProps {
  item: LineItem;
  index: number;
  isLeaving: boolean;
  isDisabled: boolean;
  onQuantityChange: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

const CartItemRow = ({ item, index, isLeaving, isDisabled, onQuantityChange, onRemove }: CartItemRowProps) => {
  return (
    <li
      data-slot="ecommerce-cart-item"
      data-removing={isLeaving || undefined}
      className={cn(
        'grid grid-rows-[1fr] transition-[grid-template-rows,opacity,translate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
        isLeaving && 'translate-x-2 grid-rows-[0fr] opacity-0 rtl:-translate-x-2',
      )}
      aria-hidden={isLeaving || undefined}
    >
      <div className="min-h-0 overflow-hidden">
        <div
          style={stagger(index, 60, 200)}
          className={cn(ENTER, 'flex items-start gap-4 border-b border-border py-5 sm:gap-5')}
        >
          <div className="relative size-20 shrink-0 overflow-hidden rounded-md border border-border bg-muted sm:size-24">
            <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h3 className="text-sm font-medium tracking-[-0.01em] text-pretty">{item.name}</h3>
            <span className={EYEBROW}>{item.variant}</span>
            <QuantityStepper
              name={item.name}
              quantity={item.qty}
              isDisabled={isLeaving || isDisabled}
              onChange={(quantity) => onQuantityChange(item.id, quantity)}
            />
            {item.qty >= MAX_QTY && (
              <span className={cn(SWAP, 'text-xs text-muted-foreground')}>Limit of {MAX_QTY} per order</span>
            )}
          </div>

          <div className="flex flex-col items-end gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={() => onRemove(item.id)}
              disabled={isLeaving || isDisabled}
              aria-label={`Remove ${item.name}`}
            >
              <X className="size-3.5" />
            </Button>
            <span className="text-sm font-medium tabular-nums">{usd(item.price * item.qty)}</span>
            {item.qty > 1 && (
              <span className="text-[10px] text-muted-foreground tabular-nums">{usd(item.price)} each</span>
            )}
          </div>
        </div>
      </div>
    </li>
  );
};

interface DiscountRowProps {
  discount: number;
  isDisabled: boolean;
  onRemove: () => void;
}

const DiscountRow = ({ discount, isDisabled, onRemove }: DiscountRowProps) => {
  return (
    <div className={cn(SWAP, SUMMARY_ROW)}>
      <span className="inline-flex items-center gap-2 text-muted-foreground">
        <span>Discount</span>
        <span className="text-xs uppercase">{PROMO_CODE}</span>
        <Button
          type="button"
          variant="outline"
          size="icon-xs"
          onClick={onRemove}
          disabled={isDisabled}
          aria-label="Remove promo code"
          className="size-4"
        >
          <X className="size-2.5" />
        </Button>
      </span>
      <span className="text-success tabular-nums">−{usd(discount)}</span>
    </div>
  );
};

interface PromoCodeFieldProps {
  promo: Pick<Promo, 'code' | 'hasError' | 'change' | 'apply'>;
  isDisabled: boolean;
}

const PromoCodeField = ({ promo, isDisabled }: PromoCodeFieldProps) => {
  return (
    <div className="flex flex-col gap-1.5">
      <InputGroup>
        <InputGroupInput
          value={promo.code}
          onChange={(event) => promo.change(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') promo.apply();
          }}
          placeholder="Promo code"
          aria-label="Promo code"
          aria-invalid={promo.hasError}
          aria-describedby="ecommerce-02-promo-help"
          disabled={isDisabled}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="sm" onClick={promo.apply} disabled={isDisabled}>
            Apply
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <p
        id="ecommerce-02-promo-help"
        key={promo.hasError ? 'error' : 'help'}
        className={cn(SWAP, 'text-xs', promo.hasError ? 'text-destructive' : 'text-muted-foreground')}
      >
        {promo.hasError ? <>That code isn&apos;t recognized. Try {PROMO_CODE}.</> : <>Try {PROMO_CODE} for 10% off</>}
      </p>
    </div>
  );
};

interface CheckoutButtonProps {
  total: number;
  isPending: boolean;
  isDisabled: boolean;
  onPlaceOrder: () => void;
}

const CheckoutButton = ({ total, isPending, isDisabled, onPlaceOrder }: CheckoutButtonProps) => {
  return (
    <Button
      data-slot="ecommerce-checkout"
      className="group mt-1 w-full"
      onClick={onPlaceOrder}
      disabled={isDisabled}
      aria-busy={isPending || undefined}
    >
      {isPending ? (
        <span key="pending" className={cn(SWAP, 'inline-flex items-center gap-2')}>
          <Spinner aria-hidden className="motion-reduce:animate-none" />
          Placing order…
        </span>
      ) : (
        <span key="idle" className="inline-flex items-center gap-2">
          Checkout
          <span className="tabular-nums">{usd(total)}</span>
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
          />
        </span>
      )}
    </Button>
  );
};

const SummaryPerks = () => {
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs text-muted-foreground uppercase">
      <span>Free returns</span>
      <span aria-hidden className="text-border">
        |
      </span>
      <span>2-year warranty</span>
      <span aria-hidden className="text-border">
        |
      </span>
      <span>Secure checkout</span>
    </p>
  );
};

interface OrderSummaryProps {
  totals: Pick<CartTotals, 'subtotal' | 'discount' | 'shipping' | 'total'>;
  promo: Pick<Promo, 'code' | 'isApplied' | 'hasError' | 'change' | 'apply' | 'remove'>;
  isPending: boolean;
  hasItems: boolean;
  onPlaceOrder: () => void;
}

const OrderSummary = ({ totals, promo, isPending, hasItems, onPlaceOrder }: OrderSummaryProps) => {
  const { subtotal, discount, shipping, total } = totals;

  return (
    <Card data-slot="ecommerce-summary" style={stagger(0, 0, 320)} className={cn(ENTER, 'h-fit lg:sticky lg:top-6')}>
      <CardHeader>
        <CardDescription>Order summary</CardDescription>
        <CardTitle className="sr-only">Order summary</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3">
          <div className={SUMMARY_ROW}>
            <span className="text-muted-foreground">Subtotal</span>
            <span className="tabular-nums">{usd(subtotal)}</span>
          </div>
          <div className={SUMMARY_ROW}>
            <span className="text-muted-foreground">Shipping</span>
            {shipping === 0 ? (
              <span className="text-xs text-success uppercase">Free</span>
            ) : (
              <span className="tabular-nums">{usd(shipping)}</span>
            )}
          </div>
          {promo.isApplied && <DiscountRow discount={discount} isDisabled={isPending} onRemove={promo.remove} />}
          {shipping > 0 && (
            <p className="text-xs text-muted-foreground">
              {usd(FREE_SHIPPING_OVER - (subtotal - discount))} away from free shipping
            </p>
          )}

          <Separator className="my-1" />

          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium">Total</span>
            <span className="text-xl font-semibold tracking-[-0.02em] tabular-nums">{usd(total)}</span>
          </div>

          {!promo.isApplied && <PromoCodeField promo={promo} isDisabled={isPending} />}

          <CheckoutButton
            total={total}
            isPending={isPending}
            isDisabled={isPending || !hasItems}
            onPlaceOrder={onPlaceOrder}
          />
          <SummaryPerks />
        </div>
      </CardContent>
    </Card>
  );
};

interface CartBodyProps {
  checkout: CheckoutState;
  cart: Pick<Cart, 'items' | 'removing' | 'setQuantity' | 'remove' | 'restore'>;
  placedTotal: number;
  summary: React.ReactNode;
  onStartOver: () => void;
}

const CartBody = ({ checkout, cart, placedTotal, summary, onStartOver }: CartBodyProps) => {
  if (checkout === 'placed') {
    return (
      <div
        data-slot="ecommerce-order-placed"
        role="status"
        className={cn(SWAP, 'flex max-w-xl flex-col gap-6 border-t border-border pt-8')}
      >
        <OrderPlacedDetails total={placedTotal} onStartOver={onStartOver} />
      </div>
    );
  }

  if (cart.items.length === 0) return <EmptyCart onRestore={cart.restore} />;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
      <ul data-slot="ecommerce-cart-items" className="flex flex-col border-t border-border lg:col-span-2">
        {cart.items.map((item, index) => (
          <CartItemRow
            key={item.id}
            item={item}
            index={index}
            isLeaving={cart.removing.includes(item.id)}
            isDisabled={checkout === 'pending'}
            onQuantityChange={cart.setQuantity}
            onRemove={cart.remove}
          />
        ))}
      </ul>

      {summary}
    </div>
  );
};

const Ecommerce02 = () => {
  const { later } = useTimers();
  const cart = useCart(later);
  const promo = usePromo();
  const [checkout, setCheckout] = React.useState<CheckoutState>('idle');
  const [placedTotal, setPlacedTotal] = React.useState(0);

  const totals = calculateTotals(cart.active, promo.isApplied);

  const handlePlaceOrder = () => {
    if (checkout !== 'idle' || cart.active.length === 0) return;

    setCheckout('pending');
    later(() => {
      setPlacedTotal(totals.total);
      setCheckout('placed');
    }, CHECKOUT_MS);
  };

  const handleStartOver = () => {
    cart.restore();
    promo.clear();
    setCheckout('idle');
  };

  return (
    <section data-slot="ecommerce" className="bg-background py-20 sm:py-28">
      <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-10 px-4">
        <CartHeader isPlaced={checkout === 'placed'} itemCount={totals.count} />

        <CartBody
          checkout={checkout}
          cart={cart}
          placedTotal={placedTotal}
          summary={
            <OrderSummary
              totals={totals}
              promo={promo}
              isPending={checkout === 'pending'}
              hasItems={cart.active.length > 0}
              onPlaceOrder={handlePlaceOrder}
            />
          }
          onStartOver={handleStartOver}
        />
      </div>
    </section>
  );
};

export default Ecommerce02;
