'use client';

import * as React from 'react';
import Image from 'next/image';
import { Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';

import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { FieldError } from '@/registry/hirael/bases/radix/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/registry/hirael/bases/radix/ui/input-group';
import { Progress } from '@/registry/hirael/bases/radix/ui/progress';
import { Separator } from '@/registry/hirael/bases/radix/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/registry/hirael/bases/radix/ui/sheet';

import {
  findProduct,
  FREE_SHIPPING_FROM,
  money,
  PROMO,
  SHIPPING_METHODS,
  variantOf,
  type CartLine,
  type ShippingMethod,
} from './data';

export interface CartTotals {
  count: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}

/** Standard shipping is free once the discounted subtotal reaches the threshold; express is always paid. */
export const cartTotals = (lines: CartLine[], isPromoApplied: boolean, method: ShippingMethod): CartTotals => {
  const subtotal = lines.reduce((sum, line) => sum + (findProduct(line.productId)?.price ?? 0) * line.quantity, 0);
  const discount = isPromoApplied ? Math.round(subtotal * PROMO.percentOff) / 100 : 0;
  const isFreeShipping = subtotal === 0 || (method.id === 'standard' && subtotal - discount >= FREE_SHIPPING_FROM);
  const shipping = isFreeShipping ? 0 : method.price;
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);

  return { count, subtotal, discount, shipping, total: subtotal - discount + shipping };
};

export const STANDARD_SHIPPING = SHIPPING_METHODS[0];

interface TotalsListProps {
  totals: CartTotals;
}

export const TotalsList = ({ totals }: TotalsListProps) => (
  <dl className="flex flex-col gap-1.5 text-sm">
    <div className="flex justify-between text-muted-foreground">
      <dt>Subtotal</dt>
      <dd className="tabular-nums">{money.format(totals.subtotal)}</dd>
    </div>
    {totals.discount > 0 && (
      <div className="flex justify-between text-success">
        <dt>{PROMO.code}</dt>
        <dd className="tabular-nums">-{money.format(totals.discount)}</dd>
      </div>
    )}
    <div className="flex justify-between text-muted-foreground">
      <dt>Shipping</dt>
      <dd className="tabular-nums">{totals.shipping === 0 ? 'Free' : money.format(totals.shipping)}</dd>
    </div>
    <div className="flex justify-between font-medium">
      <dt>Total</dt>
      <dd className="tabular-nums">{money.format(totals.total)}</dd>
    </div>
  </dl>
);

interface PromoFieldProps {
  isApplied: boolean;
  onApply: () => void;
}

const PromoField = ({ isApplied, onApply }: PromoFieldProps) => {
  const [code, setCode] = React.useState('');
  const [isInvalid, setIsInvalid] = React.useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (code.trim().toUpperCase() !== PROMO.code) return setIsInvalid(true);

    onApply();
  };

  if (isApplied) {
    return (
      <p className="flex items-center gap-2 text-sm text-success">
        <Tag aria-hidden className="size-4" />
        {PROMO.code} applied, {PROMO.percentOff}% off
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-1.5">
      <InputGroup>
        <InputGroupInput
          aria-label="Promo code"
          aria-invalid={isInvalid || undefined}
          placeholder={`Promo code, try ${PROMO.code}`}
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
            setIsInvalid(false);
          }}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton type="submit">Apply</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {isInvalid && <FieldError>That code isn’t valid.</FieldError>}
    </form>
  );
};

interface CartLineRowProps {
  line: CartLine;
  onQuantityChange: (key: string, quantity: number) => void;
}

const CartLineRow = ({ line, onQuantityChange }: CartLineRowProps) => {
  const product = findProduct(line.productId);
  if (!product) return null;

  return (
    <li className="flex gap-3">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
        <Image
          src={variantOf(product, line.color).image}
          alt={product.name}
          fill
          sizes="80px"
          className="object-cover"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex justify-between gap-2 text-sm">
          <span className="truncate font-medium">{product.name}</span>
          <span className="shrink-0 tabular-nums">{money.format(product.price * line.quantity)}</span>
        </div>
        <span className="text-xs text-muted-foreground">
          {line.color}
          {line.size && `, size ${line.size}`}
        </span>
        <div className="mt-auto flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={line.quantity === 1 ? `Remove ${product.name}` : `One fewer ${product.name}`}
            onClick={() => onQuantityChange(line.key, line.quantity - 1)}
          >
            {line.quantity === 1 ? <Trash2 /> : <Minus />}
          </Button>
          <span className="w-6 text-center text-sm tabular-nums">{line.quantity}</span>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={`One more ${product.name}`}
            onClick={() => onQuantityChange(line.key, line.quantity + 1)}
          >
            <Plus />
          </Button>
        </div>
      </div>
    </li>
  );
};

interface EmptyBagProps {
  onClose: () => void;
}

const EmptyBag = ({ onClose }: EmptyBagProps) => (
  <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
    <ShoppingBag aria-hidden className="size-8 text-muted-foreground" />
    <p className="text-sm text-muted-foreground">Add something you like and it will wait for you here.</p>
    <Button type="button" variant="outline" onClick={onClose}>
      Keep shopping
    </Button>
  </div>
);

interface CartProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  lines: CartLine[];
  isPromoApplied: boolean;
  onPromoApply: () => void;
  onQuantityChange: (key: string, quantity: number) => void;
  onCheckout: () => void;
}

export const Cart = ({
  isOpen,
  onOpenChange,
  lines,
  isPromoApplied,
  onPromoApply,
  onQuantityChange,
  onCheckout,
}: CartProps) => {
  const totals = cartTotals(lines, isPromoApplied, STANDARD_SHIPPING);
  const toFreeShipping = Math.max(0, FREE_SHIPPING_FROM - (totals.subtotal - totals.discount));

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Your bag</SheetTitle>
          <SheetDescription>
            {totals.count === 0 ? 'Nothing here yet.' : `${totals.count} ${totals.count === 1 ? 'item' : 'items'}`}
          </SheetDescription>
        </SheetHeader>
        {lines.length === 0 && <EmptyBag onClose={() => onOpenChange(false)} />}
        {lines.length > 0 && (
          <>
            <div className="flex flex-col gap-2 px-4">
              <p className="text-sm">
                {toFreeShipping === 0
                  ? 'You get free standard shipping.'
                  : `${money.format(toFreeShipping)} more for free shipping.`}
              </p>
              <Progress
                value={Math.min(100, ((totals.subtotal - totals.discount) / FREE_SHIPPING_FROM) * 100)}
                aria-label="Progress to free shipping"
              />
            </div>
            <ul className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-2">
              {lines.map((line) => (
                <CartLineRow key={line.key} line={line} onQuantityChange={onQuantityChange} />
              ))}
            </ul>
            <SheetFooter>
              <PromoField isApplied={isPromoApplied} onApply={onPromoApply} />
              <Separator />
              <TotalsList totals={totals} />
              <Button type="button" onClick={onCheckout}>
                Check out
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};
