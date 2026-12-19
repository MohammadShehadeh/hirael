'use client';

import * as React from 'react';
import { ChevronRight } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/registry/hirael/bases/radix/ui/command';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/registry/hirael/bases/radix/ui/dialog';
import { Kbd } from '@/registry/hirael/bases/radix/ui/kbd';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

export interface CommandPaletteRecent {
  id: string;
  label: string;
}

const NEVER_CHANGES = () => () => {};

const useIsApple = () =>
  React.useSyncExternalStore(
    NEVER_CHANGES,
    () => /mac|iphone|ipad|ipod/i.test(navigator.userAgent),
    () => false,
  );

const NO_RECENTS: CommandPaletteRecent[] = [];

const isEditableTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;

  return target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])') !== null;
};

const parseRecents = (raw: string | null): CommandPaletteRecent[] => {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return NO_RECENTS;

    return parsed.filter(
      (entry): entry is CommandPaletteRecent =>
        typeof entry === 'object' &&
        entry !== null &&
        'id' in entry &&
        typeof entry.id === 'string' &&
        'label' in entry &&
        typeof entry.label === 'string',
    );
  } catch {
    return NO_RECENTS;
  }
};

// Cached per raw string: useSyncExternalStore needs a stable snapshot for an unchanged value.
const recentsListeners = new Set<() => void>();
interface RecentsCacheEntry {
  raw: string | null;
  value: CommandPaletteRecent[];
}

const recentsCache = new Map<string, RecentsCacheEntry>();

// Answers for keys localStorage refused to write (private mode), so recents still last the visit.
const recentsMemory = new Map<string, CommandPaletteRecent[]>();

const subscribeRecents = (onStoreChange: () => void) => {
  recentsListeners.add(onStoreChange);
  window.addEventListener('storage', onStoreChange);

  return () => {
    recentsListeners.delete(onStoreChange);
    window.removeEventListener('storage', onStoreChange);
  };
};

const emitRecents = () => {
  for (const listener of recentsListeners) listener();
};

const recentsSnapshot = (key: string): CommandPaletteRecent[] => {
  const remembered = recentsMemory.get(key);
  if (remembered) return remembered;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {}
  const cached = recentsCache.get(key);
  if (cached && cached.raw === raw) return cached.value;
  const value = parseRecents(raw);
  recentsCache.set(key, { raw, value });

  return value;
};

interface CommandPaletteContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  query: string;
  setQuery: (query: string) => void;
  pages: string[];
  activePage: string | null;
  pushPage: (page: string) => void;
  popPage: () => void;
  recents: CommandPaletteRecent[];
  recordRecent: (entry: CommandPaletteRecent) => void;
  clearRecents: () => void;
  shortcutLabel: string;
}

const CommandPaletteContext = React.createContext<CommandPaletteContextValue | null>(null);

const usePalette = () => {
  const ctx = React.useContext(CommandPaletteContext);
  if (!ctx) {
    throw new Error('CommandPalette compound parts must be used inside <CommandPalette>');
  }

  return ctx;
};

/** `null` is the top level. */
const PageContext = React.createContext<string | null>(null);

const RecentsContext = React.createContext(false);

export interface CommandPaletteProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Key that opens the palette with the platform modifier. `null` binds nothing. */
  shortcut?: string | null;
  /** localStorage key for recently chosen items. Omit to keep no history. */
  recentsKey?: string;
  maxRecents?: number;
  children?: React.ReactNode;
}

const CommandPalette = ({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  shortcut = 'k',
  recentsKey,
  maxRecents = 5,
  children,
}: CommandPaletteProps) => {
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });

  const [query, setQuery] = React.useState('');
  const [pages, setPages] = React.useState<string[]>([]);

  // Keyed off the value itself, so a controlled close resets too.
  const [prevOpen, setPrevOpen] = React.useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (!open) {
      setQuery('');
      setPages([]);
    }
  }

  const isApple = useIsApple();

  const recents = React.useSyncExternalStore(
    subscribeRecents,
    () => (recentsKey ? recentsSnapshot(recentsKey) : NO_RECENTS),
    () => NO_RECENTS,
  );

  React.useEffect(() => {
    if (!shortcut) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.key.toLowerCase() !== shortcut.toLowerCase()) return;
      if ((!event.metaKey && !event.ctrlKey) || event.shiftKey || event.altKey) return;
      if (!open && isEditableTarget(event.target)) return;
      event.preventDefault();
      setOpen(!open);
    };
    document.addEventListener('keydown', onKeyDown);

    return () => document.removeEventListener('keydown', onKeyDown);
  }, [shortcut, open, setOpen]);

  const pushPage = (page: string) => {
    setPages((prev) => [...prev, page]);
    setQuery('');
  };

  const popPage = () => {
    setPages((prev) => prev.slice(0, -1));
  };

  const recordRecent = (entry: CommandPaletteRecent) => {
    if (!recentsKey) return;
    const current = recentsSnapshot(recentsKey);
    const next = [entry, ...current.filter((r) => r.id !== entry.id)].slice(0, maxRecents);
    try {
      window.localStorage.setItem(recentsKey, JSON.stringify(next));
    } catch {
      recentsMemory.set(recentsKey, next);
    }
    emitRecents();
  };

  const clearRecents = () => {
    if (!recentsKey) return;
    recentsMemory.delete(recentsKey);
    try {
      window.localStorage.removeItem(recentsKey);
    } catch {}
    emitRecents();
  };

  const ctx: CommandPaletteContextValue = {
    open,
    setOpen,
    query,
    setQuery,
    pages,
    activePage: pages[pages.length - 1] ?? null,
    pushPage,
    popPage,
    recents,
    recordRecent,
    clearRecents,
    shortcutLabel: shortcut ? `${isApple ? '⌘' : 'Ctrl '}${shortcut.toUpperCase()}` : '',
  };

  return <CommandPaletteContext.Provider value={ctx}>{children}</CommandPaletteContext.Provider>;
};

const CommandPaletteTrigger = ({ className, children, onClick, ...props }: React.ComponentProps<'button'>) => {
  const ctx = usePalette();

  return (
    <Button
      type="button"
      variant="outline"
      data-slot="command-palette-trigger"
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        ctx.setOpen(true);
      }}
      className={cn('w-full max-w-xs justify-start font-normal text-muted-foreground', className)}
      {...props}
    >
      {children ?? <span>Search</span>}
      {ctx.shortcutLabel && (
        <Kbd data-slot="command-palette-kbd" className="ms-auto">
          {ctx.shortcutLabel}
        </Kbd>
      )}
    </Button>
  );
};

export interface CommandPaletteDialogProps extends Omit<
  React.ComponentProps<typeof Dialog>,
  'open' | 'onOpenChange' | 'children'
> {
  /** Announced to screen readers when the palette opens. */
  title?: string;
  /** Announced after the title. */
  description?: string;
  className?: string;
  showCloseButton?: boolean;
  children?: React.ReactNode;
}

// Newer shadcn styles dropped the Command root from CommandDialog, so the palette renders its own
// and works whichever style the consumer installed.
const CommandPaletteDialog = ({
  title = 'Command Palette',
  description = 'Search for a command to run...',
  className,
  showCloseButton = false,
  children,
  ...props
}: CommandPaletteDialogProps) => {
  const ctx = usePalette();

  return (
    <Dialog open={ctx.open} onOpenChange={ctx.setOpen} {...props}>
      <DialogHeader className="sr-only">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogContent className={cn('overflow-hidden p-0', className)} showCloseButton={showCloseButton}>
        <Command className="**:data-[slot=command-input-wrapper]:h-12 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]]:px-2 [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  );
};

const CommandPaletteBack = ({ className, onClick, ...props }: React.ComponentProps<'button'>) => {
  const ctx = usePalette();
  if (ctx.pages.length === 0) return null;

  return (
    <button
      type="button"
      data-slot="command-palette-back"
      aria-label="Back"
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-[3px] bg-accent px-2 py-1 text-xs text-accent-foreground',
        className,
      )}
      {...props}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) ctx.popPage();
      }}
    >
      {ctx.pages[ctx.pages.length - 1]}
      <ChevronRight className="size-3 rtl:rotate-180" />
    </button>
  );
};

const CommandPaletteInput = ({
  className,
  placeholder = 'Type a command or search…',
  onKeyDown,
  ...props
}: Omit<React.ComponentProps<typeof CommandInput>, 'value' | 'onValueChange'>) => {
  const ctx = usePalette();

  return (
    <div
      data-slot="command-palette-input"
      className={cn(
        'flex items-center gap-2 border-b ps-3',
        '[&_[data-slot=command-input-wrapper]]:flex-1 [&_[data-slot=command-input-wrapper]]:border-b-0 [&_[data-slot=command-input-wrapper]]:ps-0',
      )}
    >
      <CommandPaletteBack />
      <CommandInput
        value={ctx.query}
        onValueChange={ctx.setQuery}
        placeholder={placeholder}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented) return;
          if (e.key === 'Backspace' && ctx.query === '' && ctx.pages.length > 0) {
            e.preventDefault();
            ctx.popPage();
          }
        }}
        className={className}
        {...props}
      />
    </div>
  );
};

export interface CommandPalettePageProps {
  name: string;
  children?: React.ReactNode;
}

const CommandPalettePage = ({ name, children }: CommandPalettePageProps) => {
  const ctx = usePalette();
  if (ctx.activePage !== name) return null;

  return <PageContext.Provider value={name}>{children}</PageContext.Provider>;
};

const CommandPaletteGroup = ({ className, ...props }: React.ComponentProps<typeof CommandGroup>) => {
  const ctx = usePalette();
  const page = React.useContext(PageContext);
  if (ctx.activePage !== page) return null;

  return <CommandGroup data-slot="command-palette-group" className={className} {...props} />;
};

export interface CommandPaletteItemProps extends Omit<React.ComponentProps<typeof CommandItem>, 'onSelect'> {
  /** Stable id, used for recents. Omit for an item you never want remembered. */
  recentId?: string;
  /** @deprecated Use `recentId`. Still read as the recents id when `recentId` is absent; always forwarded to the DOM. */
  id?: string;
  label: string;
  /**
   * What the list matches and keys on. Defaults to the label, scoped by the
   * page or recents group the item sits in.
   */
  value?: string;
  /** Opens a `<CommandPalettePage>` with this name instead of running an action. */
  page?: string;
  /** Hint rendered at the end of the row, e.g. `⌘N`. */
  shortcut?: string;
  onSelect?: () => void;
  /** Closes the palette after running. Off automatically when `page` is set. */
  closeOnSelect?: boolean;
}

const CommandPaletteItem = ({
  recentId: recentIdProp,
  id,
  label,
  value,
  page,
  shortcut,
  onSelect,
  closeOnSelect = true,
  className,
  children,
  ...props
}: CommandPaletteItemProps) => {
  const ctx = usePalette();
  const scope = React.useContext(PageContext);
  const inRecents = React.useContext(RecentsContext);
  const itemValue = value ?? [inRecents ? 'recent' : scope, label].filter(Boolean).join(' ');
  const recentId = recentIdProp ?? id;

  return (
    <CommandItem
      id={id}
      data-slot="command-palette-item"
      value={itemValue}
      onSelect={() => {
        if (recentId) ctx.recordRecent({ id: recentId, label });
        onSelect?.();
        if (page) ctx.pushPage(page);
        else if (closeOnSelect) ctx.setOpen(false);
      }}
      className={cn('gap-2', className)}
      {...props}
    >
      {children ?? label}
      {page && (
        <CommandShortcut>
          <ChevronRight className="size-3.5 text-muted-foreground rtl:rotate-180" />
        </CommandShortcut>
      )}
      {shortcut && !page && (
        <CommandShortcut>
          <Kbd>{shortcut}</Kbd>
        </CommandShortcut>
      )}
    </CommandItem>
  );
};

export interface CommandPaletteRecentsProps {
  heading?: React.ReactNode;
  children: (recent: CommandPaletteRecent) => React.ReactNode;
}

/** Newest first. The child is a function because only the caller knows what a re-picked id does. */
const CommandPaletteRecents = ({ heading = 'Recent', children }: CommandPaletteRecentsProps) => {
  const ctx = usePalette();
  const page = React.useContext(PageContext);
  if (ctx.activePage !== page || ctx.recents.length === 0) return null;

  return (
    <>
      <CommandGroup heading={heading} data-slot="command-palette-recents">
        <RecentsContext.Provider value>
          {ctx.recents.map((recent) => (
            <React.Fragment key={recent.id}>{children(recent)}</React.Fragment>
          ))}
        </RecentsContext.Provider>
      </CommandGroup>
      <CommandSeparator />
    </>
  );
};

export {
  CommandPalette,
  CommandPaletteTrigger,
  CommandPaletteDialog,
  CommandPaletteInput,
  CommandPaletteBack,
  CommandPalettePage,
  CommandPaletteGroup,
  CommandPaletteItem,
  CommandPaletteRecents,
  CommandEmpty as CommandPaletteEmpty,
  CommandList as CommandPaletteList,
  usePalette as useCommandPalette,
};
