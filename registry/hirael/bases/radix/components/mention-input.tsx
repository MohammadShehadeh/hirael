'use client';

import * as React from 'react';

import { cn } from '@/lib/utils';
import { Spinner } from '@/registry/hirael/bases/radix/ui/spinner';
import { composeRefs } from '@/registry/hirael/lib/compose-refs';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

export interface MentionItem {
  id: string;
  /** Inserted after the trigger; keep it free of spaces so the token stays one mention. */
  label: string;
  description?: string;
}

interface ActiveMention {
  start: number;
  trigger: string;
  query: string;
}

const MIRROR_PROPS = [
  'box-sizing',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'border-top-width',
  'border-right-width',
  'border-bottom-width',
  'border-left-width',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'letter-spacing',
  'line-height',
  'text-transform',
  'word-spacing',
  'text-indent',
  'tab-size',
  'direction',
] as const;

// `.` and `-` may join name parts but never end one, so "Thanks @john." mentions `john`.
const MENTION_NAME = String.raw`[\p{L}\p{N}_]+(?:[.\-][\p{L}\p{N}_]+)*`;

const triggerCharClass = (triggers: string[]) => {
  return triggers.map((ch) => ch.replace(/[\\\]^-]/g, '\\$&')).join('');
};

export const getMentions = (value: string, trigger: string | string[] = '@'): string[] => {
  const triggers = Array.isArray(trigger) ? trigger : [trigger];
  const re = new RegExp(`(?:^|\\s)[${triggerCharClass(triggers)}](${MENTION_NAME})`, 'gu');
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(value)) !== null) out.push(m[1]);

  return out;
};

const getActiveMention = (text: string, caret: number, triggers: string[]): ActiveMention | null => {
  for (let i = caret - 1; i >= 0; i--) {
    const ch = text[i];
    if (/\s/.test(ch)) return null;
    if (triggers.includes(ch)) {
      if (i === 0 || /\s/.test(text[i - 1])) {
        return { start: i, trigger: ch, query: text.slice(i + 1, caret) };
      }

      return null;
    }
  }

  return null;
};

const ZERO_WIDTH_SPACE = '\u200B';

const measureCaret = (textarea: HTMLTextAreaElement, index: number) => {
  const style = window.getComputedStyle(textarea);
  const mirror = document.createElement('div');
  for (const prop of MIRROR_PROPS) {
    mirror.style.setProperty(prop, style.getPropertyValue(prop));
  }
  mirror.style.position = 'absolute';
  mirror.style.top = '0';
  mirror.style.left = '0';
  mirror.style.visibility = 'hidden';
  mirror.style.whiteSpace = 'pre-wrap';
  mirror.style.overflowWrap = 'break-word';
  mirror.style.width = `${textarea.offsetWidth}px`;
  mirror.textContent = textarea.value.slice(0, index);
  const marker = document.createElement('span');
  marker.textContent = ZERO_WIDTH_SPACE;
  mirror.appendChild(marker);
  (textarea.parentElement ?? document.body).appendChild(mirror);
  const rect = {
    top: marker.offsetTop,
    left: marker.offsetLeft,
    height: parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2,
  };
  mirror.remove();

  return rect;
};

interface Segment {
  text: string;
  mention: boolean;
}

const segmentValue = (value: string, triggers: string[], known: Set<string>): Segment[] => {
  const re = new RegExp(`(^|\\s)([${triggerCharClass(triggers)}]${MENTION_NAME})`, 'gu');
  const segments: Segment[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(value)) !== null) {
    const start = m.index + m[1].length;
    const token = m[2];
    if (!known.has(token.slice(1).toLowerCase())) continue;
    if (start > last) segments.push({ text: value.slice(last, start), mention: false });
    segments.push({ text: token, mention: true });
    last = start + token.length;
  }
  if (last < value.length) segments.push({ text: value.slice(last), mention: false });

  return segments;
};

const metrics = 'min-h-16 w-full rounded-sm border px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words';

interface MentionPosition {
  top: number;
  left: number;
}

interface MentionInputCtx {
  id: string;
  listboxId: string;
  open: boolean;
  loading: boolean;
  filteredItems: MentionItem[];
  activeIndex: number;
  activeTrigger: string | undefined;
  pos: MentionPosition;
  value: string;
  segments: Segment[];
  disabled?: boolean;
  placeholder?: string;
  name?: string;
  emptyMessage: string;
  loadingMessage: string;
  listLabel: string;
  popupRef: React.RefObject<HTMLDivElement | null>;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  backdropRef: React.RefObject<HTMLDivElement | null>;
  select: (item: MentionItem) => void;
  setActiveIndex: (index: number) => void;
  textareaProps: Pick<React.ComponentProps<'textarea'>, 'onChange' | 'onSelect' | 'onScroll' | 'onKeyDown' | 'onBlur'>;
}

const MentionInputContext = React.createContext<MentionInputCtx | null>(null);

export const useMentionInput = () => {
  const ctx = React.useContext(MentionInputContext);
  if (!ctx) {
    throw new Error('MentionInput compound parts must be used inside <MentionInput>');
  }

  return ctx;
};

const optionId = (id: string, index: number) => `${id}-option-${index}`;

/** The consumer's handler runs first; the part's own is skipped once the event is default-prevented. */
const runHandlers = <E extends React.SyntheticEvent>(
  event: E,
  theirs: ((event: E) => void) | undefined,
  ours: ((event: E) => void) | undefined,
) => {
  theirs?.(event);
  if (!event.defaultPrevented) ours?.(event);
};

interface MentionHighlightsProps {
  className?: string;
}

/** A textarea cannot style part of its text, so the highlights are painted on a copy of it laid underneath. */
const MentionHighlights = ({ className }: MentionHighlightsProps) => {
  const { backdropRef, segments } = useMentionInput();

  return (
    <div
      ref={backdropRef}
      aria-hidden
      data-slot="mention-input-backdrop"
      className={cn(
        metrics,
        className,
        'pointer-events-none absolute inset-0 overflow-hidden border-transparent text-transparent',
      )}
    >
      {segments.map((seg, i) => (
        <span
          key={i}
          data-slot={seg.mention ? 'mention-input-mention' : undefined}
          className={cn(seg.mention && 'rounded-[3px] bg-primary/15 box-decoration-clone')}
        >
          {seg.text}
        </span>
      ))}
      {ZERO_WIDTH_SPACE}
    </div>
  );
};

type MentionInputTextareaProps = Omit<
  React.ComponentProps<'textarea'>,
  'value' | 'defaultValue' | 'name' | 'placeholder' | 'disabled'
>;

const MentionInputTextarea = ({
  className,
  ref,
  onChange,
  onSelect,
  onScroll,
  onKeyDown,
  onBlur,
  ...props
}: MentionInputTextareaProps) => {
  const ctx = useMentionInput();
  const composedRef = composeRefs(ctx.textareaRef, ref);

  return (
    <>
      <MentionHighlights className={className} />
      <textarea
        ref={composedRef}
        rows={1}
        name={ctx.name}
        value={ctx.value}
        placeholder={ctx.placeholder}
        disabled={ctx.disabled}
        role="combobox"
        aria-expanded={ctx.open}
        aria-haspopup="listbox"
        aria-autocomplete="list"
        aria-controls={ctx.listboxId}
        aria-activedescendant={
          ctx.open && ctx.filteredItems[ctx.activeIndex] ? optionId(ctx.id, ctx.activeIndex) : undefined
        }
        data-slot="mention-input-textarea"
        {...props}
        onChange={(event) => runHandlers(event, onChange, ctx.textareaProps.onChange)}
        onSelect={(event) => runHandlers(event, onSelect, ctx.textareaProps.onSelect)}
        onScroll={(event) => runHandlers(event, onScroll, ctx.textareaProps.onScroll)}
        onKeyDown={(event) => runHandlers(event, onKeyDown, ctx.textareaProps.onKeyDown)}
        onBlur={(event) => runHandlers(event, onBlur, ctx.textareaProps.onBlur)}
        className={cn(
          metrics,
          'relative resize-none border-input bg-transparent transition-colors outline-none',
          'placeholder:text-muted-foreground',
          'focus-visible:border-ring',
          'disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
      />
    </>
  );
};

interface MentionInputItemProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  item: MentionItem;
  index: number;
  children?: React.ReactNode;
}

const MentionInputItem = ({
  item,
  index,
  className,
  children,
  onMouseDown,
  onClick,
  onMouseMove,
  ...props
}: MentionInputItemProps) => {
  const ctx = useMentionInput();
  const active = index === ctx.activeIndex;

  return (
    <div
      id={optionId(ctx.id, index)}
      role="option"
      aria-selected={active}
      data-slot="mention-input-item"
      data-active={active || undefined}
      onMouseDown={(event) => runHandlers(event, onMouseDown, (e) => e.preventDefault())}
      onClick={(event) => runHandlers(event, onClick, () => ctx.select(item))}
      onMouseMove={(event) => runHandlers(event, onMouseMove, () => ctx.setActiveIndex(index))}
      className={cn(
        'flex cursor-default flex-col gap-0.5 rounded-sm px-2 py-1.5',
        active && 'bg-accent text-accent-foreground',
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <bdi className="text-sm leading-none">
            {ctx.activeTrigger}
            {item.label}
          </bdi>
          {item.description && <span className="truncate text-xs text-muted-foreground">{item.description}</span>}
        </>
      )}
    </div>
  );
};

const MentionSuggestions = () => {
  const ctx = useMentionInput();

  if (ctx.loading) {
    return (
      <div
        data-slot="mention-input-loading"
        className="flex items-center gap-2 px-2 py-2 text-xs text-muted-foreground"
      >
        <Spinner />
        {ctx.loadingMessage}
      </div>
    );
  }

  if (ctx.filteredItems.length === 0) {
    return (
      <div data-slot="mention-input-empty" className="px-2 py-2 text-xs text-muted-foreground">
        {ctx.emptyMessage}
      </div>
    );
  }

  return ctx.filteredItems.map((item, i) => <MentionInputItem key={item.id} item={item} index={i} />);
};

const MentionInputList = ({ className, style, children, ref, ...props }: React.ComponentProps<'div'>) => {
  const ctx = useMentionInput();
  const composedRef = composeRefs(ctx.popupRef, ref);

  if (!ctx.open) return null;

  return (
    <div
      ref={composedRef}
      id={ctx.listboxId}
      role="listbox"
      aria-label={ctx.listLabel}
      data-slot="mention-input-list"
      style={{ ...style, top: ctx.pos.top, left: ctx.pos.left }}
      className={cn(
        'absolute z-50 max-h-60 w-64 overflow-y-auto rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md',
        className,
      )}
      {...props}
    >
      {children ?? <MentionSuggestions />}
    </div>
  );
};

export interface MentionInputProps extends Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  items?: MentionItem[];
  onSearch?: (query: string, trigger: string) => Promise<MentionItem[]>;
  trigger?: string | string[];
  placeholder?: string;
  disabled?: boolean;
  maxRows?: number;
  onMention?: (item: MentionItem) => void;
  emptyMessage?: string;
  loadingMessage?: string;
  listLabel?: string;
  name?: string;
}

const NO_ITEMS: MentionItem[] = [];

type SetMention = React.Dispatch<React.SetStateAction<ActiveMention | null>>;

/** Focuses the textarea with the caret at a position on the next frame. A newer request replaces a pending one. */
const useCaretFocus = () => {
  const focusFrameRef = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (focusFrameRef.current !== null) cancelAnimationFrame(focusFrameRef.current);
    },
    [],
  );

  return (textarea: HTMLTextAreaElement, position: number) => {
    if (focusFrameRef.current !== null) cancelAnimationFrame(focusFrameRef.current);
    focusFrameRef.current = requestAnimationFrame(() => {
      focusFrameRef.current = null;
      textarea.focus();
      textarea.setSelectionRange(position, position);
    });
  };
};

const matchingItems = (items: MentionItem[], query: string) => {
  const q = query.toLowerCase();

  return items.filter((it) => it.label.toLowerCase().includes(q) || it.description?.toLowerCase().includes(q));
};

/** The items for the mention being typed: `items` filtered here, or what a debounced `onSearch` resolves to. */
const useMentionSearch = (
  mention: ActiveMention | null,
  items: MentionItem[],
  onSearch: MentionInputProps['onSearch'],
) => {
  const [asyncItems, setAsyncItems] = React.useState<MentionItem[]>([]);
  const [loading, setLoading] = React.useState(false);

  const activeQuery = mention?.query;
  const activeTrigger = mention?.trigger;

  const onSearchRef = React.useRef(onSearch);
  React.useEffect(() => {
    onSearchRef.current = onSearch;
  });

  React.useEffect(() => {
    if (!onSearchRef.current || activeQuery === undefined || activeTrigger === undefined) {
      return;
    }
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(() => {
      const search = onSearchRef.current;
      if (!search) return;
      void search(activeQuery, activeTrigger)
        .catch(() => [])
        .then((res) => {
          if (cancelled) return;
          setAsyncItems(res);
          setLoading(false);
        });
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [activeQuery, activeTrigger]);

  let filteredItems = asyncItems;
  if (!onSearch) filteredItems = mention ? matchingItems(items, mention.query) : [];

  return { filteredItems, loading };
};

/** Picked labels are remembered so a mention found through `onSearch` still highlights, until the text drops it. */
const useSelectedLabels = (value: string, triggers: string[]) => {
  const [selectedLabels, setSelectedLabels] = React.useState<string[]>([]);

  const [lastText, setLastText] = React.useState(value);
  if (value !== lastText) {
    setLastText(value);
    setSelectedLabels((prev) => {
      if (prev.length === 0) return prev;
      const present = new Set(getMentions(value, triggers).map((m) => m.toLowerCase()));
      const next = prev.filter((label) => present.has(label.toLowerCase()));

      return next.length === prev.length ? prev : next;
    });
  }

  const addSelectedLabel = (label: string) => {
    setSelectedLabels((prev) => (prev.includes(label) ? prev : [...prev, label]));
  };

  return [selectedLabels, addSelectedLabel] as const;
};

const knownLabels = (items: MentionItem[], selectedLabels: string[]) => {
  const known = new Set<string>();
  for (const it of items) known.add(it.label.toLowerCase());
  for (const label of selectedLabels) known.add(label.toLowerCase());

  return known;
};

const syncBackdropScroll = (textarea: HTMLTextAreaElement, backdrop: HTMLDivElement | null) => {
  if (!backdrop) return;
  backdrop.scrollTop = textarea.scrollTop;
  backdrop.scrollLeft = textarea.scrollLeft;
};

interface AutosizeTextareaOptions {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  backdropRef: React.RefObject<HTMLDivElement | null>;
  value: string;
  maxRows: number | undefined;
}

const useAutosizeTextarea = ({ textareaRef, backdropRef, value, maxRows }: AutosizeTextareaOptions) => {
  React.useLayoutEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    const style = window.getComputedStyle(ta);
    const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
    const borders = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
    const max = maxRows
      ? lineHeight * maxRows + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + borders
      : Infinity;
    ta.style.height = `${Math.min(ta.scrollHeight + borders, max)}px`;
    ta.style.overflowY = ta.scrollHeight + borders > max ? 'auto' : 'hidden';
    syncBackdropScroll(ta, backdropRef.current);
  }, [textareaRef, backdropRef, value, maxRows]);
};

/** Under the caret, or above it when the popup would run past the bottom of the window and fits above. */
const popupPosition = (
  textarea: HTMLTextAreaElement,
  wrapper: HTMLDivElement,
  popup: HTMLDivElement,
  index: number,
): MentionPosition => {
  const caret = measureCaret(textarea, index);
  const caretTop = caret.top - textarea.scrollTop;
  const caretLeft = caret.left - textarea.scrollLeft;
  const popRect = popup.getBoundingClientRect();
  const wrapRect = wrapper.getBoundingClientRect();
  let top = caretTop + caret.height + 4;
  const spaceBelow = window.innerHeight - (wrapRect.top + top);
  if (popRect.height > spaceBelow && wrapRect.top + caretTop - popRect.height - 4 > 0) {
    top = caretTop - popRect.height - 4;
  }

  return { top, left: Math.max(0, Math.min(caretLeft, wrapper.clientWidth - popRect.width)) };
};

interface PopupPositionOptions {
  mention: ActiveMention | null;
  count: number;
  loading: boolean;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  popupRef: React.RefObject<HTMLDivElement | null>;
}

const usePopupPosition = ({ mention, count, loading, textareaRef, wrapperRef, popupRef }: PopupPositionOptions) => {
  const [pos, setPos] = React.useState<MentionPosition>({ top: 0, left: 0 });

  // The result count and the loading row change the popup's size, so both measure again.
  React.useLayoutEffect(() => {
    if (!mention) return;
    const ta = textareaRef.current;
    const wrap = wrapperRef.current;
    const pop = popupRef.current;
    if (!ta || !wrap || !pop) return;
    setPos(popupPosition(ta, wrap, pop, mention.start));
  }, [mention, count, loading, textareaRef, wrapperRef, popupRef]);

  return pos;
};

const useCloseOnResize = (open: boolean, setMention: SetMention) => {
  React.useEffect(() => {
    if (!open) return;
    const close = () => setMention(null);
    window.addEventListener('resize', close);

    return () => window.removeEventListener('resize', close);
  }, [open, setMention]);
};

interface ActiveOptionOptions {
  id: string;
  open: boolean;
  mention: ActiveMention | null;
  count: number;
}

/** The highlighted option: back to the first when the query changes, kept in range, and scrolled into view. */
const useActiveOption = ({ id, open, mention, count }: ActiveOptionOptions) => {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const active = Math.min(activeIndex, Math.max(count - 1, 0));

  const queryKey = `${mention?.trigger ?? ''}\u0000${mention?.query ?? ''}`;
  const [lastQueryKey, setLastQueryKey] = React.useState(queryKey);
  if (lastQueryKey !== queryKey) {
    setLastQueryKey(queryKey);
    setActiveIndex(0);
  }

  React.useEffect(() => {
    if (!open) return;
    const el = document.getElementById(optionId(id, active));
    el?.scrollIntoView({ block: 'nearest' });
  }, [open, active, id]);

  return [active, setActiveIndex] as const;
};

/** The text with the mention being typed replaced by the picked label, and where the caret goes after it. */
const withMentionInserted = (value: string, mention: ActiveMention, label: string, caret: number) => {
  const inserted = `${mention.trigger}${label} `;

  return {
    text: value.slice(0, mention.start) + inserted + value.slice(caret),
    caret: mention.start + inserted.length,
  };
};

const isSameMention = (a: ActiveMention | null, b: ActiveMention | null) => {
  if (a === null || b === null) return a === b;

  return a.start === b.start && a.trigger === b.trigger && a.query === b.query;
};

/** One step from `current`, wrapping at both ends. */
const nextOptionIndex = (current: number, step: 1 | -1, count: number) => {
  return count ? (current + step + count) % count : 0;
};

interface TextareaHandlersOptions {
  open: boolean;
  triggers: string[];
  filteredItems: MentionItem[];
  activeIndex: number;
  backdropRef: React.RefObject<HTMLDivElement | null>;
  setActiveIndex: (index: number) => void;
  setMention: SetMention;
  setValue: (value: string) => void;
  select: (item: MentionItem) => void;
}

const useTextareaHandlers = ({
  open,
  triggers,
  filteredItems,
  activeIndex,
  backdropRef,
  setActiveIndex,
  setMention,
  setValue,
  select,
}: TextareaHandlersOptions): MentionInputCtx['textareaProps'] => {
  const dismissedRef = React.useRef(false);

  const detect = (text: string, caret: number) => {
    const next = dismissedRef.current ? null : getActiveMention(text, caret, triggers);
    setMention((prev) => (isSameMention(prev, next) ? prev : next));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!open) return;
    // Enter confirming an IME composition must not pick a suggestion.
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(nextOptionIndex(activeIndex, e.key === 'ArrowDown' ? 1 : -1, filteredItems.length));
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      const item = filteredItems[activeIndex];
      if (item) {
        e.preventDefault();
        select(item);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      dismissedRef.current = true;
      setMention(null);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    dismissedRef.current = false;
    setValue(e.target.value);
    detect(e.target.value, e.target.selectionStart);
  };

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    syncBackdropScroll(e.currentTarget, backdropRef.current);
    if (open) setMention(null);
  };

  return {
    onChange: handleChange,
    onSelect: (e) => detect(e.currentTarget.value, e.currentTarget.selectionStart),
    onScroll: handleScroll,
    onKeyDown: handleKeyDown,
    onBlur: () => setMention(null),
  };
};

const MentionInput = ({
  value: valueProp,
  defaultValue,
  onValueChange,
  items = NO_ITEMS,
  onSearch,
  trigger = '@',
  placeholder,
  disabled,
  maxRows,
  onMention,
  emptyMessage = 'No results.',
  loadingMessage = 'Searching…',
  listLabel = 'Mention suggestions',
  name,
  className,
  children,
  ref,
  ...props
}: MentionInputProps) => {
  const id = React.useId();
  const listboxId = `${id}-listbox`;
  const triggers = Array.isArray(trigger) ? trigger : [trigger];

  const [value, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue ?? '',
    onChange: onValueChange,
  });
  const [mention, setMention] = React.useState<ActiveMention | null>(null);
  const open = mention !== null && !disabled;

  const wrapperRef = React.useRef<HTMLDivElement | null>(null);
  const composedWrapperRef = composeRefs(wrapperRef, ref);
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const backdropRef = React.useRef<HTMLDivElement | null>(null);
  const popupRef = React.useRef<HTMLDivElement | null>(null);

  const focusCaretAt = useCaretFocus();
  const { filteredItems, loading } = useMentionSearch(mention, items, onSearch);
  const [selectedLabels, addSelectedLabel] = useSelectedLabels(value, triggers);
  const segments = segmentValue(value, triggers, knownLabels(items, selectedLabels));

  useAutosizeTextarea({ textareaRef, backdropRef, value, maxRows });
  const pos = usePopupPosition({ mention, count: filteredItems.length, loading, textareaRef, wrapperRef, popupRef });
  useCloseOnResize(open, setMention);
  const [activeIndex, setActiveIndex] = useActiveOption({ id, open, mention, count: filteredItems.length });

  const select = (item: MentionItem) => {
    const ta = textareaRef.current;
    if (!ta || !mention) return;
    const next = withMentionInserted(value, mention, item.label, ta.selectionStart);
    setValue(next.text);
    addSelectedLabel(item.label);
    onMention?.(item);
    setMention(null);
    focusCaretAt(ta, next.caret);
  };

  const textareaProps = useTextareaHandlers({
    open,
    triggers,
    filteredItems,
    activeIndex,
    backdropRef,
    setActiveIndex,
    setMention,
    setValue,
    select,
  });

  const ctx: MentionInputCtx = {
    id,
    listboxId,
    open,
    loading,
    filteredItems,
    activeIndex,
    activeTrigger: mention?.trigger,
    pos,
    value,
    segments,
    disabled,
    placeholder,
    name,
    emptyMessage,
    loadingMessage,
    listLabel,
    popupRef,
    textareaRef,
    backdropRef,
    select,
    setActiveIndex,
    textareaProps,
  };

  return (
    <MentionInputContext.Provider value={ctx}>
      <div
        ref={composedWrapperRef}
        data-slot="mention-input"
        data-disabled={disabled || undefined}
        className={cn('relative w-full', className)}
        {...props}
      >
        {children ?? (
          <>
            <MentionInputTextarea />
            <MentionInputList />
          </>
        )}
      </div>
    </MentionInputContext.Provider>
  );
};

export { MentionInput, MentionInputTextarea, MentionInputList, MentionInputItem };
