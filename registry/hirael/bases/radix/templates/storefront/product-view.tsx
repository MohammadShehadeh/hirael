'use client';

import * as React from 'react';
import Image from 'next/image';
import { Check, RotateCcw, ShieldCheck, Truck } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@/registry/hirael/bases/radix/components/number-field';
import { Rating } from '@/registry/hirael/bases/radix/components/rating';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/registry/hirael/bases/radix/ui/accordion';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/registry/hirael/bases/radix/ui/breadcrumb';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

import { CATEGORIES, FREE_SHIPPING_FROM, money, PRODUCTS, reviewsFor, variantOf, type Product } from './data';
import { ProductCard } from './product-card';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-2 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const CHOICE =
  'flex h-9 min-w-12 cursor-pointer items-center justify-center gap-2 rounded-md border px-3 text-sm transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring';
const CHOICE_ON = 'border-foreground bg-foreground text-background';
const CHOICE_OFF = 'border-border hover:border-foreground/40';
const ADDED_MS = 1600;

interface ChoiceGroupProps {
  legend: React.ReactNode;
  name: string;
  options: string[];
  value: string | undefined;
  swatches?: Record<string, string>;
  onValueChange: (value: string) => void;
}

const ChoiceGroup = ({ legend, name, options, value, swatches, onValueChange }: ChoiceGroupProps) => (
  <fieldset className="flex flex-col gap-2">
    <legend className="mb-2 text-sm">{legend}</legend>
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <label key={option} className={cn(CHOICE, value === option ? CHOICE_ON : CHOICE_OFF)}>
          <input
            type="radio"
            name={name}
            value={option}
            checked={value === option}
            onChange={() => onValueChange(option)}
            className="sr-only"
          />
          {swatches && (
            <span
              aria-hidden
              className="size-3.5 rounded-full border border-current/30"
              style={{ backgroundColor: swatches[option] }}
            />
          )}
          {option}
        </label>
      ))}
    </div>
  </fieldset>
);

interface ProductSectionProps {
  product: Product;
}

const ProductReviews = ({ product }: ProductSectionProps) => {
  const reviews = reviewsFor(product.id);

  return (
    <section aria-labelledby="storefront-reviews" className="flex flex-col gap-6 border-t border-border pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="storefront-reviews" className="text-xl font-semibold tracking-tight">
            Reviews
          </h2>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Rating value={product.rating} step={0.5} readOnly size="sm" aria-label={`Rated ${product.rating} of 5`} />
            <span className="tabular-nums">
              {product.rating} from {product.reviews} reviews
            </span>
          </div>
        </div>
      </div>
      {reviews.length === 0 && <p className="text-sm text-muted-foreground">No written reviews yet.</p>}
      <ul className="grid gap-6 md:grid-cols-2">
        {reviews.map((review) => (
          <li key={review.id} className="flex flex-col gap-2 rounded-xl border border-border p-5">
            <Rating value={review.rating} readOnly size="sm" aria-label={`Rated ${review.rating} of 5`} />
            <p className="font-medium">{review.title}</p>
            <p className="text-sm text-pretty text-muted-foreground">{review.body}</p>
            <p className="text-xs text-muted-foreground">
              {review.author}, {review.date}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
};

interface RelatedProductsProps {
  product: Product;
  onOpen: (id: string) => void;
}

const RelatedProducts = ({ product, onOpen }: RelatedProductsProps) => {
  const related = PRODUCTS.filter((item) => item.id !== product.id && item.category === product.category).slice(0, 4);
  if (related.length === 0) return null;

  return (
    <section aria-labelledby="storefront-related" className="flex flex-col gap-6 border-t border-border pt-10">
      <h2 id="storefront-related" className="text-xl font-semibold tracking-tight">
        You might also like
      </h2>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
        {related.map((item) => (
          <li key={item.id}>
            <ProductCard product={item} onOpen={onOpen} />
          </li>
        ))}
      </ul>
    </section>
  );
};

const ProductAccordion = ({ product }: ProductSectionProps) => (
  <Accordion type="single" collapsible defaultValue="details">
    <AccordionItem value="details">
      <AccordionTrigger>Details</AccordionTrigger>
      <AccordionContent>
        <ul className="flex flex-col gap-2">
          {product.details.map((detail) => (
            <li key={detail} className="flex items-center gap-2">
              <Check aria-hidden className="size-4 text-muted-foreground" />
              {detail}
            </li>
          ))}
        </ul>
      </AccordionContent>
    </AccordionItem>
    <AccordionItem value="shipping">
      <AccordionTrigger>Shipping and returns</AccordionTrigger>
      <AccordionContent>
        Standard shipping is free over {money.format(FREE_SHIPPING_FROM)} and takes 3 to 5 business days. Send it back
        within 30 days for a full refund; return labels are free.
      </AccordionContent>
    </AccordionItem>
    <AccordionItem value="warranty">
      <AccordionTrigger>Warranty</AccordionTrigger>
      <AccordionContent>
        Two years against defects in materials and workmanship. Write to hello@hirael.com with your order number.
      </AccordionContent>
    </AccordionItem>
  </Accordion>
);

const ShippingPerks = () => (
  <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
    <li className="flex items-center gap-2">
      <Truck aria-hidden className="size-4" />
      Free standard shipping over {money.format(FREE_SHIPPING_FROM)}
    </li>
    <li className="flex items-center gap-2">
      <RotateCcw aria-hidden className="size-4" />
      Free returns for 30 days
    </li>
    <li className="flex items-center gap-2">
      <ShieldCheck aria-hidden className="size-4" />
      Two-year warranty
    </li>
  </ul>
);

interface PurchasePanelProps {
  product: Product;
  color: string;
  onColorChange: (color: string) => void;
  onAdd: (color: string, size: string | undefined, quantity: number) => void;
}

const PurchasePanel = ({ product, color, onColorChange, onAdd }: PurchasePanelProps) => {
  const [size, setSize] = React.useState<string | undefined>(undefined);
  const [quantity, setQuantity] = React.useState<number | null>(1);
  const [isSizeMissing, setIsSizeMissing] = React.useState(false);
  const [isAdded, setIsAdded] = React.useState(false);
  const swatches = Object.fromEntries(product.variants.map((variant) => [variant.color, variant.swatch]));

  const handleAdd = () => {
    if (product.sizes && !size) {
      setIsSizeMissing(true);

      return;
    }

    onAdd(color, size, quantity ?? 1);
    setIsAdded(true);
    window.setTimeout(() => setIsAdded(false), ADDED_MS);
  };

  return (
    <div className="flex flex-col gap-6">
      <ChoiceGroup
        legend={`Colour: ${color}`}
        name="storefront-color"
        options={product.variants.map((variant) => variant.color)}
        value={color}
        swatches={swatches}
        onValueChange={onColorChange}
      />
      {product.sizes && (
        <ChoiceGroup
          legend={
            <>Size {isSizeMissing && !size && <span className="text-destructive">: pick one to continue</span>}</>
          }
          name="storefront-size"
          options={product.sizes}
          value={size}
          onValueChange={setSize}
        />
      )}
      <div className="flex gap-3">
        <div className="w-32 shrink-0">
          <NumberField value={quantity} onValueChange={setQuantity} min={1} max={10} precision={0}>
            <NumberFieldGroup>
              <NumberFieldDecrement aria-label="One fewer" />
              <NumberFieldInput aria-label="Quantity" />
              <NumberFieldIncrement aria-label="One more" />
            </NumberFieldGroup>
          </NumberField>
        </div>
        <Button type="button" className="flex-1" onClick={handleAdd}>
          {isAdded && <Check />}
          {isAdded ? 'Added to bag' : `Add to bag, ${money.format(product.price * (quantity ?? 1))}`}
        </Button>
      </div>
      <ShippingPerks />
    </div>
  );
};

interface ProductViewProps {
  product: Product;
  onBack: () => void;
  onOpen: (id: string) => void;
  onAdd: (color: string, size: string | undefined, quantity: number) => void;
}

const ProductSummary = ({ product }: ProductSectionProps) => (
  <div className="flex flex-col gap-3">
    <div className="flex gap-1.5">
      {product.isNew && <Badge>New</Badge>}
      {product.compareAt && <Badge variant="secondary">Sale</Badge>}
    </div>
    <h1 className="text-3xl font-semibold tracking-tight text-balance">{product.name}</h1>
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className="text-xl font-medium tabular-nums">{money.format(product.price)}</span>
      {product.compareAt && (
        <span className="text-muted-foreground tabular-nums line-through">{money.format(product.compareAt)}</span>
      )}
      <span className="flex items-center gap-1.5 text-muted-foreground">
        <Rating value={product.rating} step={0.5} readOnly size="sm" aria-label={`Rated ${product.rating} of 5`} />
        <span className="tabular-nums">({product.reviews})</span>
      </span>
    </div>
    <p className="text-pretty text-muted-foreground">{product.description}</p>
  </div>
);

export const ProductView = ({ product, onBack, onOpen, onAdd }: ProductViewProps) => {
  const [color, setColor] = React.useState(product.variants[0].color);
  const categoryLabel = CATEGORIES.find((category) => category.id === product.category)?.label;

  return (
    <div
      data-slot="storefront-product"
      className={cn(ENTER, 'mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8 sm:px-6')}
    >
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <button type="button" onClick={onBack}>
                Shop
              </button>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="rtl:rotate-180" />
          <BreadcrumbItem>{categoryLabel}</BreadcrumbItem>
          <BreadcrumbSeparator className="rtl:rotate-180" />
          <BreadcrumbItem>
            <BreadcrumbPage>{product.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
          <Image
            key={color}
            src={variantOf(product, color).image}
            alt={`${product.name} in ${color}`}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="animate-in object-cover duration-300 fade-in motion-reduce:animate-none"
          />
        </div>
        <div className="flex flex-col gap-6">
          <ProductSummary product={product} />
          <PurchasePanel product={product} color={color} onColorChange={setColor} onAdd={onAdd} />
          <ProductAccordion product={product} />
        </div>
      </div>
      <ProductReviews product={product} />
      <RelatedProducts product={product} onOpen={onOpen} />
    </div>
  );
};
