'use client';

import * as React from 'react';
import { CircleCheck, ShoppingBag } from 'lucide-react';

import { cn } from '@/lib/utils';
import { AnnouncementBar, AnnouncementBarLink } from '@/registry/hirael/bases/radix/components/announcement-bar';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

import { Cart, cartTotals, STANDARD_SHIPPING } from './cart';
import { Catalog } from './catalog';
import { Checkout } from './checkout';
import { CATEGORIES, findProduct, PROMO, type CartLine, type CategoryFilter } from './data';
import { ProductView } from './product-view';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-2 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const CONTAINER = 'mx-auto w-full max-w-6xl px-4 sm:px-6';

type Page =
  | { name: 'catalog' }
  | { name: 'product'; productId: string }
  | { name: 'checkout' }
  | { name: 'done'; orderNumber: string; email: string };

interface FooterColumn {
  title: string;
  links: string[];
}

const FOOTER: readonly FooterColumn[] = [
  { title: 'Shop', links: ['New arrivals', 'Best sellers', 'Gift cards'] },
  { title: 'Help', links: ['Shipping', 'Returns', 'Warranty', 'Contact us'] },
  { title: 'Company', links: ['About Hirael', 'Journal', 'Stores'] },
];

const addLine = (lines: CartLine[], next: CartLine) => {
  if (!lines.some((line) => line.key === next.key)) return [...lines, next];

  return lines.map((line) => (line.key === next.key ? { ...line, quantity: line.quantity + next.quantity } : line));
};

const setLineQuantity = (lines: CartLine[], key: string, quantity: number) => {
  if (quantity <= 0) return lines.filter((line) => line.key !== key);

  return lines.map((line) => (line.key === key ? { ...line, quantity } : line));
};

interface HeaderProps {
  count: number;
  onHome: () => void;
  onCategory: (category: CategoryFilter) => void;
  onBag: () => void;
}

const Header = ({ count, onHome, onCategory, onBag }: HeaderProps) => (
  <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
    <div className={cn(CONTAINER, 'flex h-14 items-center gap-4')}>
      <button type="button" onClick={onHome} className="text-base font-semibold tracking-tight">
        Hirael Goods
      </button>
      <nav aria-label="Categories" className="hidden flex-1 items-center gap-1 md:flex">
        {CATEGORIES.slice(1).map((item) => (
          <a
            key={item.id}
            href="#storefront-products"
            onClick={() => onCategory(item.id)}
            className="rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            {item.label}
          </a>
        ))}
      </nav>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="ms-auto"
        aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}`}
        onClick={onBag}
      >
        <ShoppingBag />
        {count > 0 && <Badge>{count}</Badge>}
      </Button>
    </div>
  </header>
);

const Footer = () => (
  <footer className="border-t border-border">
    <div className={cn(CONTAINER, 'grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4')}>
      <div className="flex flex-col gap-2">
        <span className="font-semibold tracking-tight">Hirael Goods</span>
        <p className="text-sm text-muted-foreground">Everyday things, made to last. Shipped from Amman.</p>
      </div>
      {FOOTER.map((column) => (
        <nav key={column.title} aria-label={column.title} className="flex flex-col gap-2 text-sm">
          <span className="font-medium">{column.title}</span>
          {column.links.map((link) => (
            <a key={link} href="#" className="text-muted-foreground transition-colors hover:text-foreground">
              {link}
            </a>
          ))}
        </nav>
      ))}
    </div>
    <div
      className={cn(
        CONTAINER,
        'flex flex-wrap justify-between gap-4 border-t border-border py-6 text-sm text-muted-foreground',
      )}
    >
      <span>© 2027 Hirael Goods</span>
      <span>Prices in US dollars</span>
    </div>
  </footer>
);

interface OrderPlacedProps {
  orderNumber: string;
  email: string;
  onContinue: () => void;
}

const OrderPlaced = ({ orderNumber, email, onContinue }: OrderPlacedProps) => (
  <div className={cn(ENTER, 'mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center')}>
    <CircleCheck aria-hidden className="size-10 text-success" />
    <h1 className="text-2xl font-semibold tracking-tight">Thanks, your order is in</h1>
    <p className="text-muted-foreground">
      Order {orderNumber} is confirmed. In a real store, a receipt and tracking link would go to {email}.
    </p>
    <Button type="button" variant="outline" onClick={onContinue}>
      Continue shopping
    </Button>
  </div>
);

/** Cart lines, the promo code and the bag drawer, shared by every page of the store. */
const useBag = () => {
  const [lines, setLines] = React.useState<CartLine[]>([]);
  const [isPromoApplied, setIsPromoApplied] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);

  const handleAdd = (productId: string, color: string, size: string | undefined, quantity: number) =>
    setLines((current) =>
      addLine(current, { key: `${productId}:${color}:${size ?? ''}`, productId, color, size, quantity }),
    );

  const handleQuantityChange = (key: string, quantity: number) =>
    setLines((current) => setLineQuantity(current, key, quantity));

  const clear = () => {
    setLines([]);
    setIsPromoApplied(false);
  };

  return {
    lines,
    isPromoApplied,
    isOpen,
    setIsOpen,
    handleAdd,
    handleQuantityChange,
    handlePromoApply: () => setIsPromoApplied(true),
    clear,
  };
};

interface PageContentProps {
  page: Page;
  category: CategoryFilter;
  bag: ReturnType<typeof useBag>;
  onNavigate: (page: Page) => void;
  onCategoryChange: (category: CategoryFilter) => void;
}

const PageContent = ({ page, category, bag, onNavigate, onCategoryChange }: PageContentProps) => {
  const handleOpen = (productId: string) => onNavigate({ name: 'product', productId });
  const handleHome = () => onNavigate({ name: 'catalog' });

  if (page.name === 'done')
    return <OrderPlaced orderNumber={page.orderNumber} email={page.email} onContinue={handleHome} />;
  if (page.name === 'checkout') {
    return (
      <Checkout
        lines={bag.lines}
        isPromoApplied={bag.isPromoApplied}
        onBack={handleHome}
        onPlaceOrder={(email) => {
          onNavigate({ name: 'done', orderNumber: `HR-${20418 + bag.lines.length}`, email });
          bag.clear();
        }}
      />
    );
  }
  const product = page.name === 'product' ? findProduct(page.productId) : undefined;
  if (product) {
    return (
      <ProductView
        key={product.id}
        product={product}
        onBack={handleHome}
        onOpen={handleOpen}
        onAdd={(color, size, quantity) => bag.handleAdd(product.id, color, size, quantity)}
      />
    );
  }

  return <Catalog category={category} onCategoryChange={onCategoryChange} onOpen={handleOpen} />;
};

const Storefront = () => {
  const [page, setPage] = React.useState<Page>({ name: 'catalog' });
  const [category, setCategory] = React.useState<CategoryFilter>('all');
  const bag = useBag();
  const topRef = React.useRef<HTMLDivElement>(null);
  const { count } = cartTotals(bag.lines, bag.isPromoApplied, STANDARD_SHIPPING);

  const handleNavigate = (next: Page) => {
    setPage(next);
    topRef.current?.scrollIntoView({ block: 'start' });
  };

  const handleCategory = (next: CategoryFilter) => {
    setCategory(next);
    setPage({ name: 'catalog' });
  };

  return (
    <div ref={topRef} data-slot="storefront" className="min-h-svh bg-background text-foreground">
      <AnnouncementBar tone="muted">
        <span>
          Use {PROMO.code} for {PROMO.percentOff}% off your first order.
        </span>
        <AnnouncementBarLink href="#storefront-products">Shop now</AnnouncementBarLink>
      </AnnouncementBar>
      <Header
        count={count}
        onHome={() => handleNavigate({ name: 'catalog' })}
        onCategory={handleCategory}
        onBag={() => bag.setIsOpen(true)}
      />
      <main key={page.name === 'product' ? page.productId : page.name}>
        <PageContent
          page={page}
          category={category}
          bag={bag}
          onNavigate={handleNavigate}
          onCategoryChange={setCategory}
        />
      </main>
      <Footer />
      <Cart
        isOpen={bag.isOpen}
        onOpenChange={bag.setIsOpen}
        lines={bag.lines}
        isPromoApplied={bag.isPromoApplied}
        onPromoApply={bag.handlePromoApply}
        onQuantityChange={bag.handleQuantityChange}
        onCheckout={() => {
          bag.setIsOpen(false);
          handleNavigate({ name: 'checkout' });
        }}
      />
    </div>
  );
};

export default Storefront;
