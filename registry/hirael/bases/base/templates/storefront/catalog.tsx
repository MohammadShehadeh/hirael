'use client';

import * as React from 'react';
import Image from 'next/image';
import { ArrowRight, Check, RotateCcw, Search, ShieldCheck, Truck } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Rating } from '@/registry/hirael/bases/base/components/rating';
import { Button } from '@/registry/hirael/bases/base/ui/button';
import { Input } from '@/registry/hirael/bases/base/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/hirael/bases/base/ui/input-group';
import { NativeSelect, NativeSelectOption } from '@/registry/hirael/bases/base/ui/native-select';
import { ToggleGroup, ToggleGroupItem } from '@/registry/hirael/bases/base/ui/toggle-group';

import {
  CATEGORIES,
  findProduct,
  FREE_SHIPPING_FROM,
  isCategoryFilter,
  money,
  PRODUCTS,
  REVIEWS,
  type Category,
  type CategoryFilter,
  type Product,
} from './data';
import { ProductCard } from './product-card';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-2 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const CONTAINER = 'mx-auto w-full max-w-6xl px-4 sm:px-6';

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'rating';

interface SortOption {
  id: Sort;
  label: string;
}

const SORTS: readonly SortOption[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price, low to high' },
  { id: 'price-desc', label: 'Price, high to low' },
  { id: 'rating', label: 'Top rated' },
];

const isSort = (value: string): value is Sort => SORTS.some((option) => option.id === value);

const compareProducts = (a: Product, b: Product, sort: Sort) => {
  if (sort === 'price-asc') return a.price - b.price;
  if (sort === 'price-desc') return b.price - a.price;
  if (sort === 'rating') return b.rating - a.rating;

  return 0;
};

interface CategoryTile {
  id: Category;
  label: string;
  productId: string;
}

const TILES: readonly CategoryTile[] = [
  { id: 'audio', label: 'Audio', productId: 'atlas' },
  { id: 'wearables', label: 'Wearables', productId: 'meridian' },
  { id: 'everyday', label: 'Everyday', productId: 'volt' },
  { id: 'travel', label: 'Travel', productId: 'ridge' },
];

interface Perk {
  icon: React.ReactNode;
  title: string;
  body: string;
}

const PERKS: readonly Perk[] = [
  {
    icon: <Truck aria-hidden className="size-5" />,
    title: 'Free shipping',
    body: `On orders over ${money.format(FREE_SHIPPING_FROM)}, delivered in 3 to 5 days.`,
  },
  { icon: <RotateCcw aria-hidden className="size-5" />, title: 'Free returns', body: 'Send it back within 30 days.' },
  {
    icon: <ShieldCheck aria-hidden className="size-5" />,
    title: 'Two-year warranty',
    body: 'Repaired or replaced, no questions.',
  },
];

interface OpenProductProps {
  onOpen: (id: string) => void;
}

const Hero = ({ onOpen }: OpenProductProps) => (
  <section className="border-b border-border">
    <div className={cn(CONTAINER, 'grid items-center gap-8 py-12 md:grid-cols-2 md:py-16')}>
      <div className={cn(ENTER, 'flex flex-col items-start gap-4')}>
        <p className="text-sm text-muted-foreground">Winter edit</p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Things you’ll use every day</h1>
        <p className="max-w-md text-pretty text-muted-foreground">
          Ten pieces we use ourselves, from headphones to hiking boots. Free shipping over{' '}
          {money.format(FREE_SHIPPING_FROM)} and free returns for 30 days.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => onOpen('atlas')}>
            Shop the headphones
          </Button>
          <Button variant="outline" render={<a href="#storefront-products" />} nativeButton={false}>
            Browse everything
          </Button>
        </div>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
        <Image
          src="/media/blocks/ecommerce-01/atlas-headphones.jpg"
          alt="Atlas Headphones on a yellow background"
          fill
          priority
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
    </div>
  </section>
);

interface CategoryTilesProps {
  onPick: (category: Category) => void;
}

const CategoryTiles = ({ onPick }: CategoryTilesProps) => (
  <section aria-labelledby="storefront-categories" className={cn(CONTAINER, 'flex flex-col gap-6 pt-12')}>
    <h2 id="storefront-categories" className="text-2xl font-semibold tracking-tight">
      Shop by category
    </h2>
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {TILES.map((tile) => (
        <li key={tile.id}>
          <a
            href="#storefront-products"
            onClick={() => onPick(tile.id)}
            className="group relative flex aspect-[4/3] items-end overflow-hidden rounded-xl bg-muted p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Image
              src={findProduct(tile.productId)?.variants[0].image ?? ''}
              alt=""
              fill
              sizes="(min-width: 768px) 25vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
            />
            <span className="relative flex items-center gap-1.5 rounded-md bg-background/90 px-2.5 py-1 text-sm font-medium backdrop-blur-sm">
              {tile.label}
              <ArrowRight aria-hidden className="size-3.5 rtl:rotate-180" />
            </span>
          </a>
        </li>
      ))}
    </ul>
  </section>
);

interface ProductFiltersProps {
  category: CategoryFilter;
  query: string;
  sort: Sort;
  onCategoryChange: (category: CategoryFilter) => void;
  onQueryChange: (query: string) => void;
  onSortChange: (sort: Sort) => void;
}

const ProductFilters = (props: ProductFiltersProps) => (
  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
    <ToggleGroup
      variant="outline"
      size="sm"
      aria-label="Category"
      value={[props.category]}
      onValueChange={([next]) => next !== undefined && isCategoryFilter(next) && props.onCategoryChange(next)}
    >
      {CATEGORIES.map((item) => (
        <ToggleGroupItem key={item.id} value={item.id}>
          {item.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
    <div className="flex flex-wrap items-center gap-2">
      <InputGroup className="w-48">
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupInput
          aria-label="Search products"
          placeholder="Search"
          value={props.query}
          onChange={(event) => props.onQueryChange(event.target.value)}
        />
      </InputGroup>
      <NativeSelect
        aria-label="Sort by"
        value={props.sort}
        onChange={(event) => isSort(event.target.value) && props.onSortChange(event.target.value)}
      >
        {SORTS.map((item) => (
          <NativeSelectOption key={item.id} value={item.id}>
            {item.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  </div>
);

interface ProductGridProps extends OpenProductProps {
  category: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
}

const ProductGrid = ({ category, onCategoryChange, onOpen }: ProductGridProps) => {
  const [sort, setSort] = React.useState<Sort>('featured');
  const [query, setQuery] = React.useState('');
  const needle = query.trim().toLowerCase();
  const products = PRODUCTS.filter(
    (item) =>
      (category === 'all' || item.category === category) && (!needle || item.name.toLowerCase().includes(needle)),
  ).toSorted((a, b) => compareProducts(a, b, sort));

  return (
    <section
      id="storefront-products"
      aria-labelledby="storefront-products-title"
      className={cn(CONTAINER, 'flex scroll-mt-20 flex-col gap-6 py-12')}
    >
      <h2 id="storefront-products-title" className="text-2xl font-semibold tracking-tight">
        {category === 'all' ? 'All products' : CATEGORIES.find((item) => item.id === category)?.label}
      </h2>
      <ProductFilters
        category={category}
        query={query}
        sort={sort}
        onCategoryChange={onCategoryChange}
        onQueryChange={setQuery}
        onSortChange={setSort}
      />
      {products.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
          <p className="font-medium">No products match</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setQuery('');
              onCategoryChange('all');
            }}
          >
            Clear filters
          </Button>
        </div>
      )}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
        {products.map((item, index) => (
          <li key={item.id} style={{ animationDelay: `${index * 40}ms` }} className={ENTER}>
            <ProductCard product={item} onOpen={onOpen} />
          </li>
        ))}
      </ul>
    </section>
  );
};

const Perks = () => (
  <section aria-label="Why shop with us" className="border-y border-border bg-muted/40">
    <ul className={cn(CONTAINER, 'grid gap-6 py-10 sm:grid-cols-3')}>
      {PERKS.map((perk) => (
        <li key={perk.title} className="flex gap-3">
          <span className="text-muted-foreground">{perk.icon}</span>
          <span className="flex flex-col gap-0.5">
            <span className="font-medium">{perk.title}</span>
            <span className="text-sm text-muted-foreground">{perk.body}</span>
          </span>
        </li>
      ))}
    </ul>
  </section>
);

const CustomerReviews = ({ onOpen }: OpenProductProps) => (
  <section aria-labelledby="storefront-loved" className={cn(CONTAINER, 'flex flex-col gap-6 py-12')}>
    <h2 id="storefront-loved" className="text-2xl font-semibold tracking-tight">
      What customers say
    </h2>
    <ul className="grid gap-4 md:grid-cols-3">
      {REVIEWS.slice(0, 3).map((review) => (
        <li key={review.id} className="flex flex-col gap-3 rounded-xl border border-border p-5">
          <Rating value={review.rating} readOnly size="sm" aria-label={`Rated ${review.rating} of 5`} />
          <p className="font-medium">{review.title}</p>
          <p className="flex-1 text-sm text-pretty text-muted-foreground">{review.body}</p>
          <p className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>{review.author}</span>
            <Button type="button" variant="link" size="sm" onClick={() => onOpen(review.productId)}>
              {findProduct(review.productId)?.name}
            </Button>
          </p>
        </li>
      ))}
    </ul>
  </section>
);

const Newsletter = () => {
  const [isSubscribed, setIsSubscribed] = React.useState(false);

  return (
    <section aria-labelledby="storefront-newsletter" className="border-t border-border">
      <div
        className={cn(
          CONTAINER,
          'flex flex-col items-start gap-4 py-12 md:flex-row md:items-center md:justify-between',
        )}
      >
        <div className="flex flex-col gap-1">
          <h2 id="storefront-newsletter" className="text-xl font-semibold tracking-tight">
            New arrivals, once a month
          </h2>
          <p className="text-sm text-muted-foreground">No sales spam. Unsubscribe in one click.</p>
        </div>
        {isSubscribed && (
          <p className="flex items-center gap-2 text-sm">
            <Check aria-hidden className="size-4 text-success" />
            You’re on the list.
          </p>
        )}
        {!isSubscribed && (
          <form
            className="flex w-full max-w-sm gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              setIsSubscribed(true);
            }}
          >
            <Input type="email" required aria-label="Email" placeholder="you@example.com" />
            <Button type="submit">Subscribe</Button>
          </form>
        )}
      </div>
    </section>
  );
};

export const Catalog = ({ category, onCategoryChange, onOpen }: ProductGridProps) => (
  <div className="flex flex-col">
    <Hero onOpen={onOpen} />
    <CategoryTiles onPick={onCategoryChange} />
    <ProductGrid category={category} onCategoryChange={onCategoryChange} onOpen={onOpen} />
    <Perks />
    <CustomerReviews onOpen={onOpen} />
    <Newsletter />
  </div>
);
