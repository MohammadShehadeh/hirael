'use client';

import * as React from 'react';
import { CircleCheck, Minus, Plus } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { Separator } from '@/registry/hirael/bases/radix/ui/separator';
import { Toggle } from '@/registry/hirael/bases/radix/ui/toggle';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in slide-in-from-bottom-2 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

type Diet = 'vegetarian' | 'vegan' | 'gluten-free';

const DIET_LABELS: Record<Diet, string> = {
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  'gluten-free': 'Gluten free',
};

interface Dish {
  id: string;
  name: string;
  description: string;
  price: number;
  diets: Diet[];
}

interface Course {
  id: string;
  title: string;
  dishes: Dish[];
}

const COURSES: Course[] = [
  {
    id: 'small-plates',
    title: 'Small plates',
    dishes: [
      {
        id: 'hummus',
        name: 'Warm hummus',
        description: 'Brown butter, pine nuts, flatbread from the oven.',
        price: 9,
        diets: ['vegetarian'],
      },
      {
        id: 'fattoush',
        name: 'Fattoush',
        description: 'Purslane, radish, sumac, crisp pita.',
        price: 11,
        diets: ['vegan'],
      },
      {
        id: 'halloumi',
        name: 'Grilled halloumi',
        description: 'Charred lemon, honey, oregano.',
        price: 12,
        diets: ['vegetarian', 'gluten-free'],
      },
      {
        id: 'kibbeh',
        name: 'Lamb kibbeh',
        description: 'Bulgur shell, spiced lamb, yogurt with mint.',
        price: 13,
        diets: [],
      },
    ],
  },
  {
    id: 'mains',
    title: 'Mains',
    dishes: [
      {
        id: 'chicken',
        name: 'Charcoal chicken',
        description: 'Half bird, garlic toum, pickled turnip, fries.',
        price: 24,
        diets: ['gluten-free'],
      },
      {
        id: 'mansaf',
        name: 'Mansaf',
        description: 'Slow-cooked lamb, jameed sauce, saffron rice, almonds.',
        price: 28,
        diets: ['gluten-free'],
      },
      {
        id: 'maqluba',
        name: 'Cauliflower maqluba',
        description: 'Upside-down rice, fried aubergine, tahini.',
        price: 21,
        diets: ['vegan', 'gluten-free'],
      },
      {
        id: 'seabass',
        name: 'Whole sea bass',
        description: 'Tahini sauce, chili, coriander, onions.',
        price: 32,
        diets: ['gluten-free'],
      },
    ],
  },
  {
    id: 'desserts',
    title: 'Desserts',
    dishes: [
      {
        id: 'knafeh',
        name: 'Knafeh',
        description: 'Hot cheese pastry, orange blossom syrup, pistachio.',
        price: 10,
        diets: ['vegetarian'],
      },
      {
        id: 'mouhalabieh',
        name: 'Mouhalabieh',
        description: 'Milk pudding, rose water, crushed pistachio.',
        price: 8,
        diets: ['vegetarian', 'gluten-free'],
      },
      {
        id: 'sorbet',
        name: 'Lemon mint sorbet',
        description: 'Two scoops, made in house every morning.',
        price: 7,
        diets: ['vegan', 'gluten-free'],
      },
    ],
  },
  {
    id: 'drinks',
    title: 'Drinks',
    dishes: [
      {
        id: 'lemonade',
        name: 'Mint lemonade',
        description: 'Frozen, with fresh mint.',
        price: 5,
        diets: ['vegan', 'gluten-free'],
      },
      {
        id: 'tea',
        name: 'Sage tea',
        description: 'A pot for two, with sugar on the side.',
        price: 4,
        diets: ['vegan', 'gluten-free'],
      },
      {
        id: 'coffee',
        name: 'Cardamom coffee',
        description: 'Arabic coffee, light roast.',
        price: 4,
        diets: ['vegan', 'gluten-free'],
      },
    ],
  },
];

const DISHES = new Map(COURSES.flatMap((course) => course.dishes.map((dish) => [dish.id, dish])));
const SERVICE_RATE = 0.1;

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const DIETS: Diet[] = ['vegetarian', 'vegan', 'gluten-free'];

type Order = Record<string, number>;

interface OrderLine {
  dish: Dish;
  quantity: number;
}

const orderLines = (order: Order): OrderLine[] =>
  Object.entries(order).flatMap(([id, quantity]) => {
    const dish = DISHES.get(id);

    return dish && quantity > 0 ? [{ dish, quantity }] : [];
  });

const firstVisible = (entries: IntersectionObserverEntry[]) =>
  entries
    .filter((entry) => entry.isIntersecting)
    .toSorted((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];

/** The course whose heading sits near the top of the viewport, for highlighting its tab. */
const useActiveCourse = (listRef: React.RefObject<HTMLDivElement | null>) => {
  const [activeCourse, setActiveCourse] = React.useState(COURSES[0].id);

  React.useEffect(() => {
    const root = listRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = firstVisible(entries);
        if (visible) setActiveCourse(visible.target.id.replace('menu-', ''));
      },
      { rootMargin: '-20% 0px -60% 0px' },
    );
    root.querySelectorAll('[data-slot="menu-course"]').forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [listRef]);

  return activeCourse;
};

interface MenuFiltersProps {
  activeCourse: string;
  diets: Diet[];
  onDietToggle: (diet: Diet, isPressed: boolean) => void;
}

const MenuFilters = ({ activeCourse, diets, onDietToggle }: MenuFiltersProps) => (
  <div
    style={stagger(3)}
    className={cn(
      ENTER,
      'sticky top-0 z-10 -mx-4 flex flex-col gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0',
    )}
  >
    <nav aria-label="Courses" className="flex [scrollbar-width:none] gap-1 overflow-x-auto">
      {COURSES.map((course) => (
        <a
          key={course.id}
          href={`#menu-${course.id}`}
          aria-current={activeCourse === course.id ? 'true' : undefined}
          className={cn(
            'shrink-0 rounded-full px-3 py-1.5 text-sm whitespace-nowrap transition-colors',
            activeCourse === course.id
              ? 'bg-foreground text-background'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          {course.title}
        </a>
      ))}
    </nav>
    <div role="group" aria-label="Dietary filters" className="flex flex-wrap gap-2">
      {DIETS.map((diet) => (
        <Toggle
          key={diet}
          size="sm"
          variant="outline"
          pressed={diets.includes(diet)}
          onPressedChange={(isPressed) => onDietToggle(diet, isPressed)}
        >
          {DIET_LABELS[diet]}
        </Toggle>
      ))}
    </div>
  </div>
);

interface QuantityProps {
  dish: Dish;
  quantity: number;
  onChange: (id: string, delta: number) => void;
}

const DishQuantity = ({ dish, quantity, onChange }: QuantityProps) => {
  if (quantity === 0) {
    return (
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label={`Add ${dish.name}`}
        onClick={() => onChange(dish.id, 1)}
      >
        <Plus />
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label={`Remove one ${dish.name}`}
        onClick={() => onChange(dish.id, -1)}
      >
        <Minus />
      </Button>
      <span className="w-5 text-center text-sm tabular-nums" aria-live="polite">
        {quantity}
      </span>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label={`Add another ${dish.name}`}
        onClick={() => onChange(dish.id, 1)}
      >
        <Plus />
      </Button>
    </div>
  );
};

const DishRow = ({ dish, quantity, onChange }: QuantityProps) => (
  <li className="flex gap-4 border-b border-border py-4">
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-medium">{dish.name}</span>
        <span className="shrink-0 text-sm tabular-nums">{money.format(dish.price)}</span>
      </div>
      <p className="text-sm text-muted-foreground">{dish.description}</p>
      {dish.diets.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1">
          {dish.diets.map((diet) => (
            <Badge key={diet} variant="outline">
              {DIET_LABELS[diet]}
            </Badge>
          ))}
        </div>
      )}
    </div>
    <div className="flex shrink-0 flex-col items-end justify-center">
      <DishQuantity dish={dish} quantity={quantity} onChange={onChange} />
    </div>
  </li>
);

interface CourseSectionProps {
  course: Course;
  order: Order;
  onChange: (id: string, delta: number) => void;
}

const CourseSection = ({ course, order, onChange }: CourseSectionProps) => (
  <section
    id={`menu-${course.id}`}
    data-slot="menu-course"
    aria-labelledby={`menu-${course.id}-title`}
    className="flex scroll-mt-32 flex-col gap-4"
  >
    <h3 id={`menu-${course.id}-title`} className="text-lg font-semibold tracking-tight">
      {course.title}
    </h3>
    {course.dishes.length === 0 && (
      <p className="text-sm text-muted-foreground">Nothing in this course matches your filters.</p>
    )}
    {course.dishes.length > 0 && (
      <ul className="grid gap-x-10 sm:grid-cols-2">
        {course.dishes.map((dish) => (
          <DishRow key={dish.id} dish={dish} quantity={order[dish.id] ?? 0} onChange={onChange} />
        ))}
      </ul>
    )}
  </section>
);

interface OrderLinesProps {
  lines: OrderLine[];
}

const OrderBreakdown = ({ lines }: OrderLinesProps) => {
  const subtotal = lines.reduce((sum, line) => sum + line.dish.price * line.quantity, 0);
  const service = Math.round(subtotal * SERVICE_RATE * 100) / 100;

  return (
    <>
      <ul className="flex flex-col gap-2 text-sm">
        {lines.map(({ dish, quantity }) => (
          <li key={dish.id} className="flex justify-between gap-3">
            <span className="min-w-0">
              <span className="text-muted-foreground tabular-nums">{quantity} x </span>
              {dish.name}
            </span>
            <span className="shrink-0 tabular-nums">{money.format(dish.price * quantity)}</span>
          </li>
        ))}
      </ul>
      <Separator />
      <dl className="flex flex-col gap-1.5 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{money.format(subtotal)}</dd>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <dt>Service (10%)</dt>
          <dd className="tabular-nums">{money.format(service)}</dd>
        </div>
        <div className="flex justify-between font-medium">
          <dt>Total</dt>
          <dd className="tabular-nums">{money.format(subtotal + service)}</dd>
        </div>
      </dl>
    </>
  );
};

interface OrderBodyProps extends OrderLinesProps {
  placed: string | null;
}

const OrderBody = ({ placed, lines }: OrderBodyProps) => {
  if (placed) {
    return (
      <div key={placed} className={cn(SWAP, 'flex flex-col items-start gap-2 py-4')}>
        <CircleCheck aria-hidden className="size-5 text-success" />
        <p className="font-medium">Order {placed} is in</p>
        <p className="text-sm text-muted-foreground">We’ll have it ready for pickup in about 25 minutes.</p>
      </div>
    );
  }
  if (lines.length === 0) {
    return (
      <p className="py-6 text-sm text-muted-foreground">Add dishes with the plus buttons and they’ll show up here.</p>
    );
  }

  return <OrderBreakdown lines={lines} />;
};

interface OrderSummaryProps extends OrderBodyProps {
  onPlace: () => void;
}

const OrderSummary = ({ placed, lines, onPlace }: OrderSummaryProps) => {
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <aside
      data-slot="menu-order"
      aria-label="Your order"
      style={stagger(4)}
      className={cn(
        ENTER,
        'flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground lg:sticky lg:top-6',
      )}
    >
      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold">Your order</h3>
        <span className="text-sm text-muted-foreground tabular-nums">
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
      </div>
      <OrderBody placed={placed} lines={lines} />
      <Button type="button" disabled={lines.length === 0} onClick={onPlace}>
        Place order for pickup
      </Button>
    </aside>
  );
};

const Menu01 = () => {
  const [diets, setDiets] = React.useState<Diet[]>([]);
  const [order, setOrder] = React.useState<Order>({});
  const [placed, setPlaced] = React.useState<string | null>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const activeCourse = useActiveCourse(listRef);

  const courses = COURSES.map((course) => ({
    ...course,
    dishes: course.dishes.filter((dish) => diets.every((diet) => dish.diets.includes(diet))),
  }));
  const lines = orderLines(order);

  const handleQuantityChange = (id: string, delta: number) => {
    setPlaced(null);
    setOrder((current) => ({ ...current, [id]: Math.max(0, (current[id] ?? 0) + delta) }));
  };

  const handleDietToggle = (diet: Diet, isPressed: boolean) =>
    setDiets((current) => (isPressed ? [...current, diet] : current.filter((item) => item !== diet)));

  const handlePlace = () => {
    const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
    setPlaced(`#${1040 + itemCount * 7}`);
    setOrder({});
  };

  return (
    <section data-slot="menu" className="bg-background px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
        <div data-slot="menu-header" className="flex max-w-2xl flex-col gap-3">
          <p className={cn(ENTER, 'text-sm text-muted-foreground')}>Hirael Kitchen, Amman</p>
          <h2
            style={stagger(1)}
            className={cn(ENTER, 'text-3xl font-semibold tracking-tight text-balance sm:text-4xl')}
          >
            Dinner menu
          </h2>
          <p style={stagger(2)} className={cn(ENTER, 'text-base text-pretty text-muted-foreground')}>
            Served from 6 pm to 11 pm. Order at the table or ahead for pickup, and tell us about any allergies.
          </p>
        </div>
        <div className="grid gap-10 lg:grid-cols-[1fr_20rem] lg:items-start">
          <div className="flex min-w-0 flex-col gap-6">
            <MenuFilters activeCourse={activeCourse} diets={diets} onDietToggle={handleDietToggle} />
            <div ref={listRef} className="flex flex-col gap-12">
              {courses.map((course) => (
                <CourseSection key={course.id} course={course} order={order} onChange={handleQuantityChange} />
              ))}
            </div>
          </div>
          <OrderSummary placed={placed} lines={lines} onPlace={handlePlace} />
        </div>
      </div>
    </section>
  );
};

export default Menu01;
