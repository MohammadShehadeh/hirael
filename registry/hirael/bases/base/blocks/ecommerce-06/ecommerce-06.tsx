'use client';

import * as React from 'react';
import Image from 'next/image';
import { BadgeCheck, PenLine, Star, ThumbsDown, ThumbsUp, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Rating } from '@/registry/hirael/bases/base/components/rating';
import { Button } from '@/registry/hirael/bases/base/ui/button';
import { Checkbox } from '@/registry/hirael/bases/base/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/registry/hirael/bases/base/ui/dialog';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/registry/hirael/bases/base/ui/field';
import { Input } from '@/registry/hirael/bases/base/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/registry/hirael/bases/base/ui/select';
import { Textarea } from '@/registry/hirael/bases/base/ui/textarea';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in slide-in-from-bottom-2 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

// Placeholder photo served from hirael.com. Swap it for your own asset, or
// add the host to `images.remotePatterns` in next.config to keep it.
const PHOTO = '/media/blocks/ecommerce-06/atlas-headphones.jpg';

interface Review {
  id: string;
  author: string;
  verified: boolean;
  /** ISO date, `YYYY-MM-DD`. */
  date: string;
  rating: number;
  title: string;
  body: string;
  variant: string;
  recommends: boolean;
  helpful: number;
  unhelpful: number;
}

const REVIEWS: readonly Review[] = [
  {
    id: 'r1',
    author: 'Jane Doe',
    verified: true,
    date: '2026-11-28',
    rating: 5,
    title: 'Quiet enough for an open office',
    body: 'Noise cancelling takes out the air conditioning and most of the chatter around me. I wear them for six hours a day and the cushions stay comfortable. Battery lasts the whole week of work.',
    variant: 'Graphite, M',
    recommends: true,
    helpful: 48,
    unhelpful: 2,
  },
  {
    id: 'r2',
    author: 'Taro Yamada',
    verified: true,
    date: '2026-11-19',
    rating: 5,
    title: 'Two devices at once actually works',
    body: 'Laptop for calls, phone for music, and it switches between them without me touching anything. The mic is clear enough that nobody has asked me to repeat myself.',
    variant: 'Sand, L',
    recommends: true,
    helpful: 31,
    unhelpful: 1,
  },
  {
    id: 'r3',
    author: 'Erika Mustermann',
    verified: true,
    date: '2026-11-07',
    rating: 4,
    title: 'Great sound, tight at first',
    body: 'The headband pressed on my temples for the first week. It loosened up and now I barely notice it. Sound is warm without being muddy. Size up if you wear glasses.',
    variant: 'Sage, M',
    recommends: true,
    helpful: 27,
    unhelpful: 3,
  },
  {
    id: 'r4',
    author: 'John Doe',
    verified: false,
    date: '2026-10-30',
    rating: 2,
    title: 'Transparency mode sounds hollow',
    body: 'Music and calls are good. Transparency mode makes my own voice sound like I am in a tin can, which is the mode I wanted them for. Returning them was easy at least.',
    variant: 'Graphite, L',
    recommends: false,
    helpful: 19,
    unhelpful: 6,
  },
  {
    id: 'r5',
    author: 'Maria Rossi',
    verified: true,
    date: '2026-10-22',
    rating: 5,
    title: 'Survived two long-haul flights',
    body: 'Fourteen hours to Tokyo and back on one charge with noise cancelling on the whole time. The case fits in the seat pocket. Engine drone is basically gone.',
    variant: 'Graphite, S',
    recommends: true,
    helpful: 22,
    unhelpful: 0,
  },
  {
    id: 'r6',
    author: 'Kari Nordmann',
    verified: true,
    date: '2026-10-11',
    rating: 3,
    title: 'Good, not great, for the gym',
    body: 'They stay put on a bike or a treadmill but get warm fast. The protein leather is not made for sweat. I keep them for the commute now and use earbuds to train.',
    variant: 'Sand, M',
    recommends: false,
    helpful: 14,
    unhelpful: 2,
  },
  {
    id: 'r7',
    author: 'Hanako Yamada',
    verified: true,
    date: '2026-09-29',
    rating: 5,
    title: 'Fast charge is the real feature',
    body: 'I forget to charge everything. Ten minutes on the cable while I make coffee gets me through the morning. The app is simple and the EQ presets are usable.',
    variant: 'Sage, S',
    recommends: true,
    helpful: 12,
    unhelpful: 1,
  },
  {
    id: 'r8',
    author: 'Joe Bloggs',
    verified: true,
    date: '2026-09-16',
    rating: 4,
    title: 'Controls take a day to learn',
    body: 'Physical buttons instead of touch, which I prefer, but the layout is not obvious. After a day I stopped reaching for the wrong one. Everything else is excellent.',
    variant: 'Graphite, XL',
    recommends: true,
    helpful: 9,
    unhelpful: 1,
  },
  {
    id: 'r9',
    author: 'Marie Dupont',
    verified: true,
    date: '2026-09-02',
    rating: 5,
    title: 'Replaced my studio pair for editing',
    body: 'Flat enough with the EQ off that I trust them for rough mixes on the train. Not a replacement for monitors, but close enough to catch problems early.',
    variant: 'Sand, M',
    recommends: true,
    helpful: 8,
    unhelpful: 0,
  },
  {
    id: 'r10',
    author: 'Jan Kowalski',
    verified: true,
    date: '2026-08-21',
    rating: 5,
    title: 'Comfortable with a big head',
    body: 'XL fits me with room to spare, which never happens. Clamping force is light and they do not slide off when I look down.',
    variant: 'Graphite, XL',
    recommends: true,
    helpful: 6,
    unhelpful: 0,
  },
  {
    id: 'r11',
    author: 'Mary Major',
    verified: false,
    date: '2026-08-09',
    rating: 4,
    title: 'Case is bulkier than expected',
    body: 'The headphones fold flat but the case is wide and eats half my backpack. Sound and battery are both great, so it is a small complaint.',
    variant: 'Sage, M',
    recommends: true,
    helpful: 4,
    unhelpful: 1,
  },
  {
    id: 'r12',
    author: 'Richard Roe',
    verified: true,
    date: '2026-07-27',
    rating: 5,
    title: 'Support replaced a cushion for free',
    body: 'One cushion started peeling after four months. I sent a photo and they mailed a new pair the same week, no receipt needed.',
    variant: 'Graphite, M',
    recommends: true,
    helpful: 3,
    unhelpful: 0,
  },
];

type Sort = 'helpful' | 'newest' | 'highest' | 'lowest';

const SORTS: readonly { value: Sort; label: string }[] = [
  { value: 'helpful', label: 'Most helpful' },
  { value: 'newest', label: 'Newest' },
  { value: 'highest', label: 'Highest rated' },
  { value: 'lowest', label: 'Lowest rated' },
];

const isSort = (value: unknown): value is Sort => SORTS.some((option) => option.value === value);

const COMPARE: Record<Sort, (a: Review, b: Review) => number> = {
  helpful: (a, b) => b.helpful - a.helpful,
  newest: (a, b) => b.date.localeCompare(a.date),
  highest: (a, b) => b.rating - a.rating || b.helpful - a.helpful,
  lowest: (a, b) => a.rating - b.rating || b.helpful - a.helpful,
};

const STARS = [5, 4, 3, 2, 1] as const;
const PAGE_SIZE = 4;
const MIN_BODY = 20;

type Vote = 'up' | 'down';

// UTC so the server and the browser print the same day for a date-only string.
const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const formatDate = (iso: string) => dateFormat.format(new Date(`${iso}T00:00:00Z`));

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

interface Draft {
  rating: number;
  title: string;
  body: string;
  author: string;
  recommends: boolean;
}

const EMPTY_DRAFT: Draft = { rating: 0, title: '', body: '', author: '', recommends: true };

interface WriteReviewProps {
  onSubmit: (draft: Draft) => void;
}

const WriteReview = ({ onSubmit }: WriteReviewProps) => {
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState<Draft>(EMPTY_DRAFT);
  const [submitted, setSubmitted] = React.useState(false);

  const ratingError = submitted && draft.rating === 0;
  const bodyError = submitted && draft.body.trim().length < MIN_BODY;
  const authorError = submitted && !draft.author.trim();

  const update = (patch: Partial<Draft>) => setDraft((prev) => ({ ...prev, ...patch }));

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) return;
    setDraft(EMPTY_DRAFT);
    setSubmitted(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (draft.rating === 0 || draft.body.trim().length < MIN_BODY || !draft.author.trim()) return;
    onSubmit(draft);
    handleOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button type="button" variant="outline" className="w-full" />}>
        <PenLine />
        Write a review
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>Review the Atlas Wireless</DialogTitle>
            <DialogDescription>Say what you liked, what you didn&apos;t, and how you use them.</DialogDescription>
          </DialogHeader>
          <FieldGroup className="gap-5">
            <Field data-invalid={ratingError || undefined} className="gap-2">
              <FieldLabel id="ecommerce-06-draft-rating">Your rating</FieldLabel>
              <Rating
                aria-labelledby="ecommerce-06-draft-rating"
                value={draft.rating}
                onValueChange={(rating) => update({ rating })}
                size="lg"
              />
              {ratingError && <FieldError>Pick a star rating.</FieldError>}
            </Field>
            <Field className="gap-2">
              <FieldLabel htmlFor="ecommerce-06-draft-title">Title</FieldLabel>
              <Input
                id="ecommerce-06-draft-title"
                placeholder="Optional"
                maxLength={80}
                value={draft.title}
                onChange={(event) => update({ title: event.target.value })}
              />
            </Field>
            <Field data-invalid={bodyError || undefined} className="gap-2">
              <FieldLabel htmlFor="ecommerce-06-draft-body">Review</FieldLabel>
              <Textarea
                id="ecommerce-06-draft-body"
                rows={4}
                value={draft.body}
                aria-invalid={bodyError || undefined}
                onChange={(event) => update({ body: event.target.value })}
              />
              {bodyError ? (
                <FieldError>Write at least {MIN_BODY} characters.</FieldError>
              ) : (
                <FieldDescription>
                  {draft.body.trim().length < MIN_BODY ? (
                    <>
                      <span className="tabular-nums">{MIN_BODY - draft.body.trim().length}</span> more characters to go
                    </>
                  ) : (
                    'Looks good'
                  )}
                </FieldDescription>
              )}
            </Field>
            <Field data-invalid={authorError || undefined} className="gap-2">
              <FieldLabel htmlFor="ecommerce-06-draft-author">Display name</FieldLabel>
              <Input
                id="ecommerce-06-draft-author"
                autoComplete="name"
                value={draft.author}
                aria-invalid={authorError || undefined}
                onChange={(event) => update({ author: event.target.value })}
              />
              {authorError && <FieldError>Add the name to show with your review.</FieldError>}
            </Field>
            <Field orientation="horizontal" className="gap-3">
              <Checkbox
                id="ecommerce-06-draft-recommends"
                checked={draft.recommends}
                onCheckedChange={(checked) => update({ recommends: checked === true })}
              />
              <FieldLabel htmlFor="ecommerce-06-draft-recommends">I&apos;d recommend these to a friend</FieldLabel>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Post review</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const Ecommerce06 = () => {
  const [reviews, setReviews] = React.useState<readonly Review[]>(REVIEWS);
  const [stars, setStars] = React.useState<number | null>(null);
  const [sort, setSort] = React.useState<Sort>('helpful');
  const [shown, setShown] = React.useState(PAGE_SIZE);
  const [votes, setVotes] = React.useState<Readonly<Record<string, Vote>>>({});
  const [posted, setPosted] = React.useState<string | null>(null);

  const total = reviews.length;
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / total;
  const recommendShare = Math.round((reviews.filter((review) => review.recommends).length / total) * 100);
  const countFor = (value: number) => reviews.filter((review) => review.rating === value).length;
  const maxCount = Math.max(...STARS.map(countFor));

  const matching = (stars === null ? reviews : reviews.filter((review) => review.rating === stars)).toSorted(
    COMPARE[sort],
  );
  const visible = matching.slice(0, shown);

  const handleFilter = (value: number) => {
    setStars((prev) => (prev === value ? null : value));
    setShown(PAGE_SIZE);
  };

  const handleVote = (id: string, vote: Vote) =>
    setVotes((prev) => {
      const next = { ...prev };
      if (next[id] === vote) delete next[id];
      else next[id] = vote;

      return next;
    });

  const handlePost = (draft: Draft) => {
    const id = `new-${Date.now()}`;
    const review: Review = {
      id,
      author: draft.author.trim(),
      verified: false,
      date: new Date().toISOString().slice(0, 10),
      rating: draft.rating,
      title: draft.title.trim() || `${draft.rating} out of 5`,
      body: draft.body.trim(),
      variant: 'Reviewed just now',
      recommends: draft.recommends,
      helpful: 0,
      unhelpful: 0,
    };
    setReviews((prev) => [review, ...prev]);
    setStars(null);
    setSort('newest');
    setShown(PAGE_SIZE);
    setPosted(id);
  };

  return (
    <section id="reviews" data-slot="product-reviews" className="bg-background py-16 md:py-24">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 md:px-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.7fr)] lg:gap-16">
        <div data-slot="product-reviews-summary" className="flex flex-col gap-8 lg:sticky lg:top-8 lg:self-start">
          <div className="flex flex-col gap-4">
            <span className={cn(ENTER, 'text-xs text-muted-foreground uppercase')}>Reviews</span>
            <div style={stagger(1)} className={cn(ENTER, 'flex items-center gap-3')}>
              <div className="relative size-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                <Image src={PHOTO} alt="" fill sizes="48px" className="object-cover object-[70%_50%]" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-balance">Atlas Wireless Headphones</h2>
            </div>
          </div>

          <div style={stagger(2)} className={cn(ENTER, 'flex flex-col gap-2')}>
            <div className="flex items-end gap-3">
              <span className="text-5xl leading-none font-semibold tracking-tight tabular-nums">
                {average.toFixed(1)}
              </span>
              <div className="flex flex-col gap-1 pb-0.5">
                <Rating
                  value={Math.round(average * 2) / 2}
                  step={0.5}
                  readOnly
                  size="sm"
                  aria-label={`Rated ${average.toFixed(1)} out of 5`}
                />
                <span className="text-xs text-muted-foreground tabular-nums">Based on {plural(total, 'review')}</span>
              </div>
            </div>
          </div>

          <ul data-slot="product-reviews-breakdown" style={stagger(3)} className={cn(ENTER, 'flex flex-col gap-1')}>
            {STARS.map((value) => {
              const count = countFor(value);
              const active = stars === value;

              return (
                <li key={value}>
                  <button
                    type="button"
                    aria-pressed={active}
                    disabled={count === 0}
                    aria-label={`${plural(value, 'star')}, ${plural(count, 'review')}`}
                    onClick={() => handleFilter(value)}
                    className={cn(
                      'group/bar flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-sm transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
                      active ? 'bg-accent text-accent-foreground' : 'enabled:hover:bg-accent/60',
                    )}
                  >
                    <span className="inline-flex w-7 items-center gap-1 tabular-nums">
                      {value}
                      <Star aria-hidden className="size-3 fill-current" />
                    </span>
                    <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <span
                        className="absolute inset-y-0 start-0 rounded-full bg-primary transition-[width] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                        style={{ width: maxCount ? `${(count / maxCount) * 100}%` : 0 }}
                      />
                    </span>
                    <span className="w-6 text-end text-muted-foreground tabular-nums">{count}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div style={stagger(4)} className={cn(ENTER, 'flex flex-col gap-4 border-t border-border pt-6')}>
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground tabular-nums">{recommendShare}%</span> of reviewers would
              recommend them to a friend.
            </p>
            <WriteReview onSubmit={handlePost} />
          </div>
        </div>

        <div data-slot="product-reviews-list" className="flex flex-col gap-6">
          <div
            style={stagger(2)}
            className={cn(ENTER, 'flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4')}
          >
            <div className="flex flex-wrap items-center gap-2">
              <p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
                Showing {visible.length} of {plural(matching.length, 'review')}
              </p>
              {stars !== null && (
                <Button
                  key={stars}
                  type="button"
                  variant="secondary"
                  size="xs"
                  aria-label={`Clear the ${plural(stars, 'star')} filter`}
                  onClick={() => handleFilter(stars)}
                  className={SWAP}
                >
                  {plural(stars, 'star')}
                  <X />
                </Button>
              )}
            </div>
            <Select
              items={SORTS}
              value={sort}
              onValueChange={(next) => {
                if (isSort(next)) setSort(next);
              }}
            >
              <SelectTrigger size="sm" aria-label="Sort reviews">
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false} align="end">
                {SORTS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <ol key={`${stars}-${sort}`} className="flex flex-col">
            {visible.map((review, index) => {
              const vote = votes[review.id];

              return (
                <li
                  key={review.id}
                  data-slot="product-review"
                  style={index < PAGE_SIZE ? stagger(index, 70, 120) : undefined}
                  className={cn(
                    index < PAGE_SIZE ? ENTER : SWAP,
                    'flex flex-col gap-3 border-b border-border py-6 first:pt-0 last:border-b-0',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">{review.author}</span>
                      {review.verified && (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <BadgeCheck aria-hidden className="size-3.5 text-success" />
                          Verified buyer
                        </span>
                      )}
                      {posted === review.id && (
                        <span className={cn(SWAP, 'text-xs text-muted-foreground')}>Your review</span>
                      )}
                    </div>
                    <time dateTime={review.date} className="text-xs text-muted-foreground tabular-nums">
                      {formatDate(review.date)}
                    </time>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Rating value={review.rating} readOnly size="sm" aria-label={`Rated ${review.rating} out of 5`} />
                    <h3 className="font-medium text-pretty">{review.title}</h3>
                  </div>
                  <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">{review.body}</p>
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-1">
                    <span className="text-xs text-muted-foreground">{review.variant}</span>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <span className="me-1">Helpful?</span>
                      <Button
                        type="button"
                        variant={vote === 'up' ? 'secondary' : 'ghost'}
                        size="xs"
                        aria-pressed={vote === 'up'}
                        aria-label={`Helpful, ${review.helpful + (vote === 'up' ? 1 : 0)} votes`}
                        onClick={() => handleVote(review.id, 'up')}
                      >
                        <ThumbsUp />
                        <span className="tabular-nums">{review.helpful + (vote === 'up' ? 1 : 0)}</span>
                      </Button>
                      <Button
                        type="button"
                        variant={vote === 'down' ? 'secondary' : 'ghost'}
                        size="xs"
                        aria-pressed={vote === 'down'}
                        aria-label={`Not helpful, ${review.unhelpful + (vote === 'down' ? 1 : 0)} votes`}
                        onClick={() => handleVote(review.id, 'down')}
                      >
                        <ThumbsDown />
                        <span className="tabular-nums">{review.unhelpful + (vote === 'down' ? 1 : 0)}</span>
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {matching.length > visible.length && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setShown((prev) => prev + PAGE_SIZE)}
              className="self-center"
            >
              Show {Math.min(PAGE_SIZE, matching.length - visible.length)} more
            </Button>
          )}
        </div>
      </div>
    </section>
  );
};

export default Ecommerce06;
