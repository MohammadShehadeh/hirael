'use client';

import Image from 'next/image';
import { Star } from 'lucide-react';

import { Badge } from '@/registry/hirael/bases/radix/ui/badge';

import { money, type Product } from './data';

interface ProductCardProps {
  product: Product;
  onOpen: (id: string) => void;
}

export const ProductCard = ({ product, onOpen }: ProductCardProps) => (
  <button
    type="button"
    onClick={() => onOpen(product.id)}
    className="group flex w-full flex-col gap-3 text-start outline-none"
  >
    <span className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-muted group-focus-visible:ring-2 group-focus-visible:ring-ring">
      <Image
        src={product.variants[0].image}
        alt={product.name}
        fill
        sizes="(min-width: 1024px) 25vw, 50vw"
        className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transition-none"
      />
      <span className="absolute start-2 top-2 flex gap-1.5">
        {product.isNew && <Badge>New</Badge>}
        {product.compareAt && <Badge variant="secondary">Sale</Badge>}
      </span>
    </span>
    <span className="flex flex-col gap-0.5">
      <span className="flex justify-between gap-2 text-sm">
        <span className="font-medium">{product.name}</span>
        <span className="flex shrink-0 items-baseline gap-1.5 tabular-nums">
          {product.compareAt && (
            <span className="text-xs text-muted-foreground line-through">{money.format(product.compareAt)}</span>
          )}
          {money.format(product.price)}
        </span>
      </span>
      <span className="flex items-center gap-1 text-xs text-muted-foreground">
        <Star aria-hidden className="size-3 fill-current text-warning" />
        <span className="tabular-nums">{product.rating}</span>
        <span>
          ({product.reviews}),{' '}
          {product.variants.length > 1 ? `${product.variants.length} colours` : product.variants[0].color}
        </span>
      </span>
    </span>
  </button>
);
