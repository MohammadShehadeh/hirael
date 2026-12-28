'use client';

import * as React from 'react';
import { Check, ChevronDown, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/hirael/bases/radix/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/registry/hirael/bases/radix/ui/command';
import { Spinner } from '@/registry/hirael/bases/radix/ui/spinner';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

export interface LazySelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface Ctx {
  value: string | undefined;
  setValue: (next: string | undefined, option?: LazySelectOption) => void;
  selectedLabel: string | undefined;
  options: LazySelectOption[];
  open: boolean;
  setOpen: (next: boolean) => void;
  search: string;
  setSearch: (next: string) => void;
  loading?: boolean;
  loadingMore?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  error?: boolean;
  onRetry?: () => void;
  disabled?: boolean;
  clearable: boolean;
  listboxId: string;
}

const LazySelectContext = React.createContext<Ctx | null>(null);

const useLazySelect = () => {
  const ctx = React.useContext(LazySelectContext);
  if (!ctx) {
    throw new Error('LazySelect compound parts must be used inside <LazySelect>');
  }

  return ctx;
};

export interface LazySelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string | undefined) => void;
  options?: LazySelectOption[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSearchChange?: (search: string) => void;
  /** Called when the list is scrolled near the bottom and more pages exist. */
  onLoadMore?: () => void;
  /** The first page, or the first page of a new search, is loading. */
  loading?: boolean;
  /** A subsequent page is being appended. */
  loadingMore?: boolean;
  /** Whether another page is available to lazy-load. */
  hasMore?: boolean;
  /** The last request failed. Shows a message, and a retry button when `onRetry` is set. */
  error?: boolean;
  onRetry?: () => void;
  disabled?: boolean;
  /** Shows a clear button in the trigger. */
  clearable?: boolean;
  name?: string;
  children?: React.ReactNode;
}

const NO_OPTIONS: LazySelectOption[] = [];

const LazySelect = ({
  value: valueProp,
  defaultValue,
  onValueChange,
  options = NO_OPTIONS,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onSearchChange,
  onLoadMore,
  loading,
  loadingMore,
  hasMore,
  error,
  onRetry,
  disabled,
  clearable = true,
  name,
  children,
}: LazySelectProps) => {
  const [value, setControlledValue] = useControllableState<string | undefined>({
    prop: valueProp,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const [labelCache, setLabelCache] = React.useState<Record<string, string>>({});
  let pendingLabels: Record<string, string> | null = null;
  for (const option of options) {
    if (labelCache[option.value] === option.label) continue;
    if (!pendingLabels) pendingLabels = { ...labelCache };
    pendingLabels[option.value] = option.label;
  }
  if (pendingLabels) setLabelCache(pendingLabels);

  const setValue = (next: string | undefined, option?: LazySelectOption) => {
    if (option) {
      setLabelCache((prev) => (prev[option.value] === option.label ? prev : { ...prev, [option.value]: option.label }));
    }
    setControlledValue(next);
  };

  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });

  const [search, setSearchState] = React.useState('');
  const setSearch = (next: string) => {
    setSearchState(next);
    onSearchChange?.(next);
  };

  const listboxId = React.useId();

  // Own keys only: a value like "constructor" must not read an inherited Object.prototype member.
  const selectedLabel = value !== undefined && Object.hasOwn(labelCache, value) ? labelCache[value] : value;

  const ctx: Ctx = {
    value,
    setValue,
    selectedLabel,
    options,
    open,
    setOpen,
    search,
    setSearch,
    loading,
    loadingMore,
    hasMore,
    onLoadMore,
    error,
    onRetry,
    disabled,
    clearable,
    listboxId,
  };

  return (
    <LazySelectContext.Provider value={ctx}>
      <Popover open={open} onOpenChange={setOpen}>
        {children}
      </Popover>
      {name && <input type="hidden" name={name} value={value ?? ''} />}
    </LazySelectContext.Provider>
  );
};

interface LazySelectTriggerProps extends Omit<React.ComponentProps<'button'>, 'children'> {
  placeholder?: string;
  /** Accessible name of the clear button. */
  clearLabel?: string;
}

const LazySelectTrigger = ({
  placeholder = 'Select…',
  clearLabel = 'Clear',
  className,
  ...props
}: LazySelectTriggerProps) => {
  const ctx = useLazySelect();
  const showClear = ctx.clearable && ctx.value !== undefined && !ctx.disabled;

  return (
    <div data-slot="lazy-select-trigger-wrapper" className="relative w-full">
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-controls={ctx.listboxId}
          aria-expanded={ctx.open}
          aria-haspopup="listbox"
          disabled={ctx.disabled}
          data-slot="lazy-select-trigger"
          className={cn('w-full justify-between font-normal', className)}
          {...props}
        >
          <span
            className={cn(
              'min-w-0 flex-1 truncate text-start',
              ctx.selectedLabel === undefined && 'text-muted-foreground',
              showClear && 'pe-7',
            )}
          >
            {ctx.selectedLabel ?? placeholder}
          </span>
          <ChevronDown
            className={cn(
              'text-muted-foreground transition-transform duration-150 motion-reduce:transition-none',
              ctx.open && 'rotate-180',
            )}
          />
        </Button>
      </PopoverTrigger>
      {showClear && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={clearLabel}
          data-slot="lazy-select-clear"
          onClick={(e) => {
            e.stopPropagation();
            ctx.setValue(undefined);
          }}
          className="absolute end-8 top-1/2 -translate-y-1/2 text-muted-foreground"
        >
          <X />
        </Button>
      )}
    </div>
  );
};

interface LazySelectContentProps extends React.ComponentProps<typeof PopoverContent> {
  searchPlaceholder?: string;
  emptyMessage?: string;
  loadingMessage?: string;
  loadingMoreMessage?: string;
  endMessage?: string;
  errorMessage?: string;
  retryLabel?: string;
}

interface LazySelectItemProps extends Omit<
  React.ComponentProps<typeof CommandItem>,
  'value' | 'onSelect' | 'children'
> {
  option: LazySelectOption;
  children?: React.ReactNode;
}

const LazySelectItem = ({ option, children, className, ...props }: LazySelectItemProps) => {
  const ctx = useLazySelect();
  const selected = ctx.value === option.value;

  return (
    <CommandItem
      value={option.value}
      disabled={option.disabled}
      onSelect={() => {
        if (!selected) ctx.setValue(option.value, option);
        ctx.setOpen(false);
      }}
      data-slot="lazy-select-item"
      className={cn('justify-between', className)}
      {...props}
    >
      <span className="min-w-0 truncate">{children ?? option.label}</span>
      {selected && <Check className="size-3.5 text-foreground" strokeWidth={3} />}
    </CommandItem>
  );
};

interface LazySelectErrorProps {
  message: string;
  retryLabel: string;
}

const LazySelectError = ({ message, retryLabel }: LazySelectErrorProps) => {
  const { onRetry } = useLazySelect();

  return (
    <div
      role="alert"
      data-slot="lazy-select-error"
      className="flex flex-col items-center gap-2 py-4 text-center text-xs text-muted-foreground"
    >
      {message}
      {onRetry && (
        <Button type="button" variant="outline" size="xs" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
};

const LazySelectContent = ({
  className,
  searchPlaceholder = 'Search…',
  emptyMessage = 'Nothing found.',
  loadingMessage = 'Loading…',
  loadingMoreMessage = 'Loading more…',
  endMessage,
  errorMessage = 'Could not load.',
  retryLabel = 'Try again',
  children,
  ...props
}: LazySelectContentProps) => {
  const ctx = useLazySelect();
  const sentinelRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const onLoadMore = ctx.onLoadMore;

  React.useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !ctx.open || !ctx.hasMore || !onLoadMore) return;
    const root = el.closest("[data-slot='command-list']");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) onLoadMore();
      },
      { root, rootMargin: '80px' },
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, [ctx.open, ctx.hasMore, ctx.loading, ctx.loadingMore, ctx.options.length, onLoadMore]);

  return (
    <PopoverContent
      align="start"
      sideOffset={6}
      data-slot="lazy-select-content"
      className={cn('w-(--radix-popover-trigger-width) min-w-56 p-0', className)}
      onOpenAutoFocus={(e) => {
        e.preventDefault();
        inputRef.current?.focus();
      }}
      {...props}
    >
      <Command shouldFilter={false} loop>
        <CommandInput ref={inputRef} placeholder={searchPlaceholder} value={ctx.search} onValueChange={ctx.setSearch} />
        <CommandList id={ctx.listboxId}>
          {ctx.loading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-xs text-muted-foreground">
              <Spinner aria-hidden className="size-3.5" />
              {loadingMessage}
            </div>
          ) : (
            <>
              {!ctx.error && <CommandEmpty>{emptyMessage}</CommandEmpty>}
              <div className="p-1">
                {children ?? ctx.options.map((opt) => <LazySelectItem key={opt.value} option={opt} />)}
              </div>
              {ctx.error && <LazySelectError message={errorMessage} retryLabel={retryLabel} />}
              {ctx.hasMore && !ctx.error ? (
                <div
                  ref={sentinelRef}
                  data-slot="lazy-select-loader"
                  className="flex items-center justify-center gap-2 py-3 text-xs text-muted-foreground"
                >
                  <Spinner aria-hidden className="size-3.5" />
                  {loadingMoreMessage}
                </div>
              ) : (
                endMessage &&
                !ctx.error &&
                ctx.options.length > 0 && (
                  <div className="py-3 text-center text-xs text-muted-foreground uppercase">{endMessage}</div>
                )
              )}
            </>
          )}
        </CommandList>
      </Command>
    </PopoverContent>
  );
};

export interface LazyPage<T> {
  items: T[];
  hasMore: boolean;
}

interface LazySelectLoaderParams {
  query: string;
  page: number;
}

interface UseLazySelectOptionsOptions {
  debounce?: number;
  enabled?: boolean;
}

/** Fetches nothing until `enabled`; wire it to the open state to load on open. */
export const useLazySelectOptions = <T,>(
  loader: (params: LazySelectLoaderParams) => Promise<LazyPage<T>>,
  map: (item: T) => LazySelectOption,
  { debounce = 250, enabled = true }: UseLazySelectOptionsOptions = {},
) => {
  const [query, setQueryState] = React.useState('');
  const [options, setOptions] = React.useState<LazySelectOption[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const [hasMore, setHasMore] = React.useState(false);
  const [error, setError] = React.useState<unknown>(null);
  const [attempt, setAttempt] = React.useState(0);

  const reqId = React.useRef(0);
  const pageRef = React.useRef(0);
  const loadingRef = React.useRef(false);
  const loadingMoreRef = React.useRef(false);
  const hasMoreRef = React.useRef(false);
  const queryRef = React.useRef(query);

  const loaderRef = React.useRef(loader);
  const mapRef = React.useRef(map);
  React.useEffect(() => {
    loaderRef.current = loader;
    mapRef.current = map;
  });

  const setLoadingBoth = (next: boolean) => {
    loadingRef.current = next;
    setLoading(next);
  };
  const setHasMoreBoth = (next: boolean) => {
    hasMoreRef.current = next;
    setHasMore(next);
  };

  // Clear the old results as soon as the query changes, so the sentinel can't
  // fetch the old query's next page during the debounce.
  const setQuery = (next: string) => {
    if (next === queryRef.current) return;
    queryRef.current = next;
    setQueryState(next);
    if (!enabled) return;
    reqId.current += 1;
    pageRef.current = 0;
    setLoadingBoth(true);
    setHasMoreBoth(false);
    setOptions([]);
  };

  const loadFirstPage = React.useEffectEvent(async (id: number, forQuery: string) => {
    setLoadingBoth(true);
    setError(null);
    try {
      const res = await loaderRef.current({ query: forQuery, page: 0 });
      if (id !== reqId.current) return;
      setOptions(res.items.map(mapRef.current));
      pageRef.current = 0;
      setHasMoreBoth(res.hasMore);
    } catch (e) {
      if (id === reqId.current) setError(e);
    }
    if (id === reqId.current) setLoadingBoth(false);
  });

  React.useEffect(() => {
    if (!enabled) return;
    const id = ++reqId.current;
    const t = setTimeout(() => void loadFirstPage(id, query), debounce);

    return () => clearTimeout(t);
  }, [query, enabled, debounce, attempt]);

  const loadMore = async () => {
    if (!enabled || loadingRef.current || loadingMoreRef.current || !hasMoreRef.current) {
      return;
    }
    const id = reqId.current;
    const nextPage = pageRef.current + 1;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    setError(null);
    try {
      const res = await loaderRef.current({ query: queryRef.current, page: nextPage });
      if (id === reqId.current) {
        setOptions((prev) => [...prev, ...res.items.map(mapRef.current)]);
        pageRef.current = nextPage;
        setHasMoreBoth(res.hasMore);
      }
    } catch (e) {
      if (id === reqId.current) {
        setError(e);
        // The end of the list is still on screen, so leaving this on would ask again at once, forever.
        setHasMoreBoth(false);
      }
    }
    loadingMoreRef.current = false;
    setLoadingMore(false);
  };

  /** Repeats the request that failed: the first page, or the one after those already loaded. */
  const retry = () => {
    if (options.length > 0) {
      setHasMoreBoth(true);
      void loadMore();

      return;
    }
    setLoadingBoth(true);
    setError(null);
    setAttempt((current) => current + 1);
  };

  return {
    query,
    setQuery,
    options,
    loading,
    loadingMore,
    hasMore,
    error,
    loadMore,
    retry,
  };
};

export { LazySelect, LazySelectTrigger, LazySelectContent, LazySelectItem };
