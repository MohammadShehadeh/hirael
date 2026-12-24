'use client';

import * as React from 'react';
import Image from 'next/image';
import { Check, ChevronLeft, ChevronRight, Eye, Minus, Plus, ShoppingBag } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Rating } from '@/registry/hirael/bases/radix/components/rating';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/registry/hirael/bases/radix/ui/dialog';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/registry/hirael/bases/radix/ui/input-group';
import { RadioGroup, RadioGroupItem } from '@/registry/hirael/bases/radix/ui/radio-group';
import { ToggleGroup, ToggleGroupItem } from '@/registry/hirael/bases/radix/ui/toggle-group';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in zoom-in-95 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

interface Colour {
  value: string;
  label: string;
  /** Product finishes are catalogue data, so they stay the same in both themes. */
  swatch: string;
}

interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  compareAt?: number;
  rating: number;
  reviews: number;
  badge?: string;
  image: string;
  colours: readonly Colour[];
  /** Empty for one-size products. */
  sizes: readonly string[];
  /** Units left by colour, then by size (`one` for one-size products). */
  stock: Readonly<Record<string, Readonly<Record<string, number>>>>;
}

const ONE_SIZE = 'one';

// Placeholder photos served from hirael.com. Swap them for your own assets, or
// add the host to `images.remotePatterns` in next.config to keep them.
const PRODUCTS: readonly Product[] = [
  {
    id: 'atlas-headphones',
    name: 'Atlas Over-Ear Headphones',
    category: 'Audio',
    description: 'Active noise cancelling, 32 hours per charge, and two devices paired at once.',
    price: 249,
    rating: 4.8,
    reviews: 1204,
    badge: 'Bestseller',
    image: '/media/blocks/ecommerce-07/atlas-headphones.jpg',
    colours: [
      { value: 'graphite', label: 'Graphite', swatch: 'oklch(0.3 0.01 260)' },
      { value: 'sand', label: 'Sand', swatch: 'oklch(0.84 0.035 80)' },
      { value: 'sage', label: 'Sage', swatch: 'oklch(0.68 0.045 150)' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: {
      graphite: { S: 12, M: 3, L: 8, XL: 0 },
      sand: { S: 0, M: 6, L: 2, XL: 5 },
      sage: { S: 4, M: 0, L: 0, XL: 9 },
    },
  },
  {
    id: 'meridian-watch',
    name: 'Meridian Chrono Watch',
    category: 'Wearables',
    description: 'Sapphire glass, a 42-hour power reserve and water resistance to 100 m.',
    price: 389,
    compareAt: 460,
    rating: 4.9,
    reviews: 318,
    badge: 'Save $71',
    image: '/media/blocks/ecommerce-07/meridian-watch.jpg',
    colours: [
      { value: 'steel', label: 'Silver', swatch: 'oklch(0.86 0.005 250)' },
      { value: 'black', label: 'Black', swatch: 'oklch(0.22 0 0)' },
    ],
    sizes: ['36 mm', '40 mm', '42 mm'],
    stock: {
      steel: { '36 mm': 2, '40 mm': 7, '42 mm': 4 },
      black: { '36 mm': 0, '40 mm': 1, '42 mm': 6 },
    },
  },
  {
    id: 'hydra-bottle',
    name: 'Hydra Steel Bottle',
    category: 'Everyday',
    description: 'Double-walled steel that keeps water cold for 24 hours. The cap seals, so it can ride in a bag.',
    price: 32,
    rating: 4.6,
    reviews: 1870,
    badge: 'New',
    image: '/media/blocks/ecommerce-07/hydra-bottle.jpg',
    colours: [
      { value: 'forest', label: 'Forest', swatch: 'oklch(0.45 0.07 150)' },
      { value: 'chalk', label: 'Chalk', swatch: 'oklch(0.95 0.01 90)' },
      { value: 'black', label: 'Black', swatch: 'oklch(0.22 0 0)' },
    ],
    sizes: ['500 ml', '750 ml', '1 l'],
    stock: {
      forest: { '500 ml': 14, '750 ml': 2, '1 l': 0 },
      chalk: { '500 ml': 0, '750 ml': 9, '1 l': 5 },
      black: { '500 ml': 6, '750 ml': 11, '1 l': 3 },
    },
  },
  {
    id: 'carryall-pack',
    name: 'Carryall Day Pack',
    category: 'Travel',
    description: '22 litres, a padded sleeve for a 16-inch laptop and a water-resistant base.',
    price: 96,
    rating: 4.7,
    reviews: 566,
    image: '/media/blocks/ecommerce-07/carryall-pack.jpg',
    colours: [
      { value: 'navy', label: 'Navy', swatch: 'oklch(0.32 0.06 260)' },
      { value: 'olive', label: 'Olive', swatch: 'oklch(0.5 0.06 120)' },
      { value: 'stone', label: 'Stone', swatch: 'oklch(0.75 0.02 70)' },
    ],
    sizes: [],
    stock: {
      navy: { [ONE_SIZE]: 9 },
      olive: { [ONE_SIZE]: 2 },
      stone: { [ONE_SIZE]: 0 },
    },
  },
];

const LOW_STOCK = 3;
const MAX_WITHOUT_SIZE = 10;
const ADDED_MS = 900;

const usdFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const usd = (n: number) => usdFormat.format(n);

const countFormat = new Intl.NumberFormat('en-US');

const unitsLeft = (product: Product, colour: string) =>
  Object.values(product.stock[colour] ?? {}).reduce((sum, units) => sum + units, 0);

const firstInStockColour = (product: Product) =>
  product.colours.find((colour) => unitsLeft(product, colour.value) > 0)?.value ?? product.colours[0].value;

interface Selection {
  colour: string;
  size: string;
  quantity: number;
}

const startSelection = (product: Product): Selection => ({
  colour: firstInStockColour(product),
  size: product.sizes.length === 0 ? ONE_SIZE : '',
  quantity: 1,
});

interface QuickViewProps {
  product: Product;
  index: number;
  onStep: (direction: 1 | -1) => void;
  onAdd: (product: Product, selection: Selection) => void;
}

const QuickView = ({ product, index, onStep, onAdd }: QuickViewProps) => {
  const [selection, setSelection] = React.useState<Selection>(() => startSelection(product));
  const [added, setAdded] = React.useState(false);

  const { colour, size, quantity } = selection;
  const colourLabel = product.colours.find((c) => c.value === colour)?.label ?? '';
  const hasSizes = product.sizes.length > 0;
  const stock = size ? (product.stock[colour]?.[size] ?? 0) : MAX_WITHOUT_SIZE;
  const soldOutColour = unitsLeft(product, colour) === 0;
  const clamped = Math.min(Math.max(quantity, 1), Math.max(stock, 1));
  const canAdd = !soldOutColour && size !== '' && stock > 0 && !added;

  const update = (patch: Partial<Selection>) => setSelection((prev) => ({ ...prev, ...patch }));

  const handleColour = (next: unknown) => {
    const match = product.colours.find((c) => c.value === next);
    if (!match) return;
    const keepSize = size && (product.stock[match.value]?.[size] ?? 0) > 0;
    const unchosenSize = hasSizes ? '' : ONE_SIZE;
    update({ colour: match.value, size: keepSize ? size : unchosenSize });
  };

  const handleAdd = () => {
    if (!canAdd) return;
    setAdded(true);
    onAdd(product, { colour, size, quantity: clamped });
  };

  const addLabel = size === '' ? 'Choose a size' : `Add to bag, ${usd(product.price * clamped)}`;
  const buttonLabel = soldOutColour ? `Sold out in ${colourLabel}` : addLabel;

  return (
    <div data-slot="quick-view" className="grid gap-6 md:grid-cols-2">
      <div className="relative aspect-square overflow-hidden rounded-md border border-border bg-muted md:aspect-auto">
        <Image
          key={product.id}
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 768px) 384px, 100vw"
          className={cn(SWAP, 'object-cover')}
        />
        {product.badge && (
          <Badge variant="secondary" className="absolute start-3 top-3">
            {product.badge}
          </Badge>
        )}
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 pe-8">
          <span className="text-xs text-muted-foreground uppercase">{product.category}</span>
          <DialogTitle>{product.name}</DialogTitle>
          <div className="flex items-center gap-2 text-sm">
            <Rating
              value={product.rating}
              step={0.5}
              readOnly
              size="sm"
              aria-label={`Rated ${product.rating} out of 5`}
            />
            <span className="text-muted-foreground tabular-nums">({countFormat.format(product.reviews)})</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-semibold tabular-nums">{usd(product.price)}</span>
            {product.compareAt && (
              <span className="text-sm text-muted-foreground tabular-nums line-through">
                <span className="sr-only">Was </span>
                {usd(product.compareAt)}
              </span>
            )}
          </div>
          <DialogDescription>{product.description}</DialogDescription>
        </div>

        <div className="flex flex-col gap-5 border-t border-border pt-6">
          <div data-slot="quick-view-colour" className="flex flex-col gap-3">
            <p id={`${product.id}-colour`} className="text-sm font-medium">
              Colour{' '}
              <span className="font-normal text-muted-foreground">
                {colourLabel}
                {soldOutColour && ', sold out'}
              </span>
            </p>
            <RadioGroup
              aria-labelledby={`${product.id}-colour`}
              value={colour}
              onValueChange={handleColour}
              className="flex"
            >
              {product.colours.map((option) => {
                const out = unitsLeft(product, option.value) === 0;

                return (
                  <RadioGroupItem
                    key={option.value}
                    value={option.value}
                    aria-label={out ? `${option.label}, sold out` : option.label}
                    style={{ backgroundColor: option.swatch }}
                    className="size-8"
                  />
                );
              })}
            </RadioGroup>
          </div>

          {hasSizes && (
            <div data-slot="quick-view-size" className="flex flex-col gap-3">
              <p id={`${product.id}-size`} className="text-sm font-medium">
                Size
              </p>
              <ToggleGroup
                type="single"
                variant="outline"
                spacing={2}
                aria-labelledby={`${product.id}-size`}
                value={size}
                onValueChange={(next) => {
                  if (product.sizes.includes(next)) update({ size: next });
                }}
                className="flex flex-wrap"
              >
                {product.sizes.map((option) => {
                  const out = (product.stock[colour]?.[option] ?? 0) === 0;

                  return (
                    <ToggleGroupItem
                      key={option}
                      value={option}
                      disabled={out}
                      aria-label={out ? `${option}, sold out in ${colourLabel}` : option}
                      className="h-9 min-w-12"
                    >
                      {option}
                    </ToggleGroupItem>
                  );
                })}
              </ToggleGroup>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <InputGroup className="w-28">
              <InputGroupAddon>
                <InputGroupButton
                  size="icon-xs"
                  aria-label="Decrease quantity"
                  disabled={clamped <= 1}
                  onClick={() => update({ quantity: clamped - 1 })}
                >
                  <Minus />
                </InputGroupButton>
              </InputGroupAddon>
              <InputGroupInput
                inputMode="numeric"
                aria-label="Quantity"
                value={clamped}
                onChange={(event) => {
                  const next = Number.parseInt(event.target.value, 10);
                  if (!Number.isNaN(next)) update({ quantity: next });
                }}
                className="text-center"
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  aria-label="Increase quantity"
                  disabled={clamped >= stock}
                  onClick={() => update({ quantity: clamped + 1 })}
                >
                  <Plus />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {size && stock > 0 && stock <= LOW_STOCK && (
              <span key={`${colour}-${size}`} className={cn(SWAP, 'text-sm text-warning')}>
                Only {stock} left
              </span>
            )}
          </div>

          <Button type="button" size="lg" disabled={!canAdd && !added} onClick={handleAdd}>
            {added ? (
              <span key="added" className={cn(SWAP, 'inline-flex items-center gap-2')}>
                <Check />
                Added to bag
              </span>
            ) : (
              <span key="add" className={cn(SWAP, 'inline-flex items-center gap-2 tabular-nums')}>
                <ShoppingBag />
                {buttonLabel}
              </span>
            )}
          </Button>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
          <a
            href="#"
            className="text-sm text-muted-foreground underline-offset-4 transition-colors duration-150 hover:text-foreground hover:underline"
          >
            View full details
          </a>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Previous product"
              onClick={() => onStep(-1)}
            >
              <ChevronLeft className="rtl:rotate-180" />
            </Button>
            <span dir="ltr" className="text-xs text-muted-foreground tabular-nums">
              {index + 1} / {PRODUCTS.length}
            </span>
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Next product" onClick={() => onStep(1)}>
              <ChevronRight className="rtl:rotate-180" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Ecommerce07 = () => {
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const [bag, setBag] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState('');
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // The dialog has no trigger, so Radix has nothing to hand focus back to on close.
  const opener = React.useRef<HTMLButtonElement | null>(null);

  React.useEffect(() => () => clearTimeout(closeTimer.current), []);

  const product = PRODUCTS[active];

  const openProduct = (index: number, event: React.MouseEvent<HTMLButtonElement>) => {
    opener.current = event.currentTarget;
    clearTimeout(closeTimer.current);
    setActive(index);
    setOpen(true);
  };

  const handleStep = (direction: 1 | -1) => setActive((prev) => (prev + direction + PRODUCTS.length) % PRODUCTS.length);

  const handleAdd = (item: Product, selection: Selection) => {
    setBag((prev) => prev + selection.quantity);
    const colour = item.colours.find((c) => c.value === selection.colour)?.label;
    const size = selection.size === ONE_SIZE ? '' : `, ${selection.size}`;
    setAnnouncement(`Added ${selection.quantity} ${item.name}, ${colour}${size}, to your bag`);
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), ADDED_MS);
  };

  return (
    <section data-slot="ecommerce" className="bg-background py-20 sm:py-28">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 md:px-10">
        <div data-slot="ecommerce-header" className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-3">
            <span className={cn(ENTER, 'text-xs text-muted-foreground uppercase')}>New this week</span>
            <h2 style={stagger(1)} className={cn(ENTER, 'text-3xl font-semibold tracking-tight sm:text-4xl')}>
              Pick a colour, check your size.
            </h2>
          </div>
          <p
            data-slot="ecommerce-bag"
            style={stagger(2)}
            className={cn(ENTER, 'inline-flex items-center gap-2 text-sm text-muted-foreground')}
          >
            <ShoppingBag aria-hidden className="size-4" />
            <span key={bag} className={cn(bag > 0 && SWAP, 'tabular-nums', bag > 0 && 'text-foreground')}>
              {bag} in bag
            </span>
          </p>
        </div>

        <ul data-slot="ecommerce-grid" className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
          {PRODUCTS.map((item, index) => (
            <li
              key={item.id}
              data-slot="ecommerce-product"
              style={stagger(index, 60, 200)}
              className={cn(ENTER, 'group flex flex-col')}
            >
              <div className="relative aspect-square overflow-hidden rounded-md border border-border bg-muted">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transition-none"
                />
                {item.badge && (
                  <Badge variant="secondary" className="absolute start-2.5 top-2.5">
                    {item.badge}
                  </Badge>
                )}
                <div className="absolute inset-x-2.5 bottom-2.5 transition-[opacity,translate] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none md:translate-y-2 md:opacity-0">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    aria-label={`Quick view, ${item.name}`}
                    onClick={(event) => openProduct(index, event)}
                    className="w-full"
                  >
                    <Eye />
                    Quick view
                  </Button>
                </div>
              </div>
              <div className="flex flex-col gap-1 pt-3">
                <span className="text-xs text-muted-foreground uppercase">{item.category}</span>
                <h3 className="text-sm font-medium text-pretty">{item.name}</h3>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-baseline gap-1.5">
                    <span className="text-sm font-semibold tabular-nums">{usd(item.price)}</span>
                    {item.compareAt && (
                      <span className="text-xs text-muted-foreground tabular-nums line-through">
                        {usd(item.compareAt)}
                      </span>
                    )}
                  </span>
                  <span className="flex gap-1">
                    <span className="sr-only">{item.colours.length} colours</span>
                    {item.colours.map((colour) => (
                      <span
                        key={colour.value}
                        aria-hidden
                        style={{ backgroundColor: colour.swatch }}
                        className="size-3 rounded-full border border-border"
                      />
                    ))}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-3xl"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener.current?.focus();
          }}
        >
          <QuickView key={product.id} product={product} index={active} onStep={handleStep} onAdd={handleAdd} />
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default Ecommerce07;
