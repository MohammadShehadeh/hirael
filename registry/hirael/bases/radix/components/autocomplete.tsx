'use client';

import * as React from 'react';
import { Autocomplete as AutocompletePrimitive } from '@base-ui/react/autocomplete';

import { cn } from '@/lib/utils';
import { composeRefs } from '@/registry/hirael/lib/compose-refs';
import {
  ComboboxContent,
  ComboboxGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from '@/registry/hirael/bases/radix/ui/combobox';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/hirael/bases/radix/ui/input-group';
import { Spinner } from '@/registry/hirael/bases/radix/ui/spinner';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

export interface AutocompleteOption {
  /** The text written into the input when the suggestion is picked. */
  value: string;
  /** Secondary line shown under the suggestion. */
  description?: string;
  /** Suggestions sharing a group render under one heading, in first-seen order. */
  group?: string;
  /** Shown but can't be highlighted or picked. */
  disabled?: boolean;
}

export type AutocompleteStatus = 'idle' | 'loading' | 'empty' | 'error';

interface AutocompleteEntry {
  option: AutocompleteOption;
  index: number;
}

interface AutocompleteGroupData {
  label?: string;
  entries: AutocompleteEntry[];
}

interface SearchResult {
  query: string;
  options: AutocompleteOption[];
  error: boolean;
}

/** Prefix matches first, then matches anywhere in the value, case-insensitive. */
export const filterAutocompleteOptions = (options: AutocompleteOption[], query: string) => {
  const q = query.toLowerCase();
  const starts: AutocompleteOption[] = [];
  const contains: AutocompleteOption[] = [];
  for (const option of options) {
    const value = option.value.toLowerCase();
    if (value.startsWith(q)) starts.push(option);
    else if (value.includes(q)) contains.push(option);
  }

  return [...starts, ...contains];
};

const groupOptions = (options: AutocompleteOption[]) => {
  const groups: AutocompleteGroupData[] = [];
  const byLabel = new Map<string | undefined, AutocompleteGroupData>();
  for (const option of options) {
    let group = byLabel.get(option.group);
    if (!group) {
      group = { label: option.group, entries: [] };
      byLabel.set(option.group, group);
      groups.push(group);
    }
    group.entries.push({ option, index: -1 });
  }
  // Indexes follow the rendered order, so arrow keys walk the list top to bottom.
  let index = 0;
  for (const group of groups) {
    for (const entry of group.entries) entry.index = index++;
  }

  return groups;
};

const completionFor = (option: AutocompleteOption | undefined, typed: string) =>
  option &&
  !option.disabled &&
  typed &&
  option.value.length > typed.length &&
  option.value.toLowerCase().startsWith(typed.toLowerCase())
    ? option.value.slice(typed.length)
    : '';

interface AutocompleteContextValue {
  id: string;
  listboxId: string;
  value: string;
  query: string;
  options: AutocompleteOption[];
  groups: AutocompleteGroupData[];
  activeIndex: number;
  visible: boolean;
  status: AutocompleteStatus;
  loading: boolean;
  completion: string;
  inlineComplete: boolean;
  disabled?: boolean;
  name?: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
  select: (option: AutocompleteOption) => void;
  inputHandlers: Pick<React.ComponentProps<'input'>, 'onKeyDown' | 'onFocus' | 'onBlur'>;
}

const AutocompleteContext = React.createContext<AutocompleteContextValue | null>(null);

export const useAutocomplete = () => {
  const ctx = React.useContext(AutocompleteContext);
  if (!ctx) {
    throw new Error('Autocomplete compound parts must be used inside <Autocomplete>');
  }

  return ctx;
};

type AutocompleteSearch = (query: string, signal: AbortSignal) => Promise<AutocompleteOption[]>;

/** The latest settled search. A `null` query means nothing should be loading. */
const useSearchResult = (onSearch: AutocompleteSearch | undefined, searchQuery: string | null, debounce: number) => {
  const [result, setResult] = React.useState<SearchResult | null>(null);

  const onSearchRef = React.useRef(onSearch);
  React.useEffect(() => {
    onSearchRef.current = onSearch;
  });

  React.useEffect(() => {
    if (searchQuery === null) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      onSearchRef.current?.(searchQuery, controller.signal).then(
        (options) => {
          if (!controller.signal.aborted) setResult({ query: searchQuery, options, error: false });
        },
        () => {
          if (!controller.signal.aborted) setResult({ query: searchQuery, options: [], error: true });
        },
      );
    }, debounce);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, debounce]);

  return result;
};

export interface AutocompleteProps extends Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange' | 'onSelect'> {
  /** The typed text. Any text is valid; suggestions only help fill it in. */
  value?: string;
  /** Initial text when uncontrolled. */
  defaultValue?: string;
  /** Called on every keystroke and when a suggestion is picked. */
  onValueChange?: (value: string) => void;
  /** Called with the final text when a suggestion is picked or Enter is pressed. */
  onValueCommit?: (value: string) => void;
  /** Called with the full suggestion when one is picked. */
  onOptionSelect?: (option: AutocompleteOption) => void;
  /** Local suggestions, filtered as you type. Ignored when `onSearch` is set. */
  items?: AutocompleteOption[];
  /** Loads suggestions for a query. The signal aborts when a newer query replaces it. */
  onSearch?: AutocompleteSearch;
  /** Replaces the default prefix-first filter for local `items`. */
  filter?: (options: AutocompleteOption[], query: string) => AutocompleteOption[];
  /** Milliseconds to wait after the last keystroke before calling `onSearch`. */
  debounce?: number;
  /** Characters needed before suggestions appear. */
  minLength?: number;
  /** Most local suggestions or recent entries to show. */
  limit?: number;
  /** Shows the rest of the top match as ghost text; Tab or the forward arrow key accepts it. */
  inlineComplete?: boolean;
  /** Earlier entries, shown when the input is empty. */
  recent?: string[];
  /** Heading above the recent entries. */
  recentLabel?: string;
  disabled?: boolean;
  /** Submits the typed text with a form. */
  name?: string;
}

const SUBMIT_BUTTON = 'button:not([type="button"], [type="reset"]), input[type="submit"], input[type="image"]';
const TEXT_FIELD =
  'input:not([aria-hidden="true"], [type="hidden"], [type="checkbox"], [type="radio"], [type="file"], [type="range"], [type="color"], [type="button"], [type="reset"])';

// Browsers submit a form that has no submit button on Enter only when it holds a single text field.
// The primitive adds a hidden autofill input that counts as a second one, so that case is submitted here.
const submitLoneField = (input: HTMLInputElement) => {
  const form = input.form;
  if (!form || form.querySelector(SUBMIT_BUTTON)) return;
  if (form.querySelectorAll(TEXT_FIELD).length === 1) form.requestSubmit();
};

const NO_OPTIONS: AutocompleteOption[] = [];
const NO_RECENT: string[] = [];

const Autocomplete = ({
  value: valueProp,
  defaultValue,
  onValueChange,
  onValueCommit,
  onOptionSelect,
  items = NO_OPTIONS,
  onSearch,
  filter = filterAutocompleteOptions,
  debounce = 250,
  minLength = 1,
  limit = 8,
  inlineComplete = false,
  recent = NO_RECENT,
  recentLabel = 'Recent',
  disabled,
  name,
  className,
  children,
  ...props
}: AutocompleteProps) => {
  const id = React.useId();
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const [value, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue ?? '',
    onChange: onValueChange,
  });
  const [open, setOpen] = React.useState(false);
  const [highlighted, setHighlighted] = React.useState(-1);

  const query = value.trim();
  const showRecent = query.length === 0 && recent.length > 0;
  const searchable = query.length >= minLength;
  const searchQuery = onSearch && open && !disabled && searchable ? query : null;
  const result = useSearchResult(onSearch, searchQuery, debounce);
  const loading = searchQuery !== null && result?.query !== searchQuery;

  let options: AutocompleteOption[];
  if (showRecent) options = recent.slice(0, limit).map((entry) => ({ value: entry, group: recentLabel }));
  else if (!searchable) options = NO_OPTIONS;
  // Stale results stay up while the next query loads, so the list doesn't flicker.
  else if (onSearch) options = result?.options ?? NO_OPTIONS;
  else options = filter(items, query).slice(0, limit);

  const groups = groupOptions(options);
  const ordered = groups.flatMap((group) => group.entries.map((entry) => entry.option));

  let status: AutocompleteStatus = 'idle';
  if (!showRecent && searchable) {
    if (loading) status = 'loading';
    else if (onSearch && result?.error) status = 'error';
    else if (ordered.length === 0) status = 'empty';
  }

  const visible = open && !disabled && (ordered.length > 0 || status !== 'idle');
  const active = visible && highlighted < ordered.length ? highlighted : -1;

  const candidate = active >= 0 ? ordered[active] : ordered.find((option) => completionFor(option, value));
  const completion = inlineComplete && visible ? completionFor(candidate, value) : '';

  const select = (option: AutocompleteOption) => {
    if (option.disabled) return;
    setValue(option.value);
    setOpen(false);
    onOptionSelect?.(option);
    onValueCommit?.(option.value);
  };

  // The primitive moves the highlight, picks it on Enter and closes or clears on Escape.
  // What is left here is the free-text commit and accepting the ghost text.
  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    // Enter confirming an IME composition must not commit the text.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    const input = event.currentTarget;
    const forward = getComputedStyle(input).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const caretAtEnd = input.selectionStart === input.selectionEnd && input.selectionEnd === input.value.length;
    const acceptsCompletion = (event.key === 'Tab' && !event.shiftKey) || (event.key === forward && caretAtEnd);

    if (event.key === 'Enter' && active < 0) {
      if (query) onValueCommit?.(value);
      submitLoneField(input);
    }
    if (!acceptsCompletion || !completion || !candidate) return;

    event.preventDefault();
    select(candidate);
  };

  const onFocus = () => {
    if (!value) setOpen(true);
  };

  const ctx: AutocompleteContextValue = {
    id,
    listboxId: `${id}-listbox`,
    value,
    query,
    options: ordered,
    groups,
    activeIndex: active,
    visible,
    status,
    loading,
    completion,
    inlineComplete,
    disabled,
    name,
    inputRef,
    select,
    inputHandlers: { onKeyDown, onFocus, onBlur: () => setOpen(false) },
  };

  return (
    <AutocompleteContext.Provider value={ctx}>
      <AutocompletePrimitive.Root<AutocompleteOption>
        id={id}
        name={name}
        disabled={disabled}
        value={value}
        onValueChange={(next, details) => {
          // A picked suggestion goes through `select`, which also reports it.
          if (details.reason === 'item-press') return;
          setValue(next);
          if (details.reason === 'input-change') setOpen(true);
        }}
        open={visible}
        onOpenChange={(next, details) => {
          // Clearing the text keeps the list up, so recent entries can show.
          if (!next && details.reason === 'input-clear') return;
          setOpen(next);
        }}
        onItemHighlighted={(option, details) => setHighlighted(option === undefined ? -1 : details.index)}
      >
        <div data-slot="autocomplete" className={cn('w-full', className)} {...props}>
          {children}
        </div>
      </AutocompletePrimitive.Root>
    </AutocompleteContext.Provider>
  );
};

/**
 * The consumer's handler runs first; the part's own is skipped once that handler prevents default.
 * An event that arrived already prevented (a popover's document listener) still reaches the part.
 */
const runHandlers = <E extends React.SyntheticEvent>(
  event: E,
  theirs: ((event: E) => void) | undefined,
  ours: ((event: E) => void) | undefined,
) => {
  const arrivedPrevented = event.defaultPrevented;
  theirs?.(event);
  if (arrivedPrevented || !event.defaultPrevented) ours?.(event);
};

interface AutocompleteInputProps extends Omit<React.ComponentProps<'input'>, 'value' | 'defaultValue' | 'name'> {
  /** Classes for the `<input>` itself; `className` goes on the surrounding group. */
  inputClassName?: string;
  /** Addons such as a leading icon, rendered inside the input group. */
  children?: React.ReactNode;
}

const AutocompleteInput = ({
  className,
  inputClassName,
  children,
  disabled,
  ref,
  onKeyDown,
  onFocus,
  onBlur,
  ...props
}: AutocompleteInputProps) => {
  const { value, completion, inlineComplete, loading, inputRef, inputHandlers } = useAutocomplete();
  const ghostRef = React.useRef<HTMLDivElement>(null);
  const composedRef = composeRefs(inputRef, ref);

  // The ghost copies the input's measured box, so it lines up whatever padding the input group applies.
  React.useLayoutEffect(() => {
    const input = inputRef.current;
    const ghost = ghostRef.current;
    if (!input || !ghost) return;
    const style = getComputedStyle(input);
    ghost.style.left = `${input.offsetLeft}px`;
    ghost.style.top = `${input.offsetTop}px`;
    ghost.style.width = `${input.offsetWidth}px`;
    ghost.style.height = `${input.offsetHeight}px`;
    ghost.style.lineHeight = `${input.offsetHeight}px`;
    ghost.style.paddingLeft = `${parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth)}px`;
    ghost.style.paddingRight = `${parseFloat(style.paddingRight) + parseFloat(style.borderRightWidth)}px`;
    ghost.style.fontFamily = style.fontFamily;
    ghost.style.fontSize = style.fontSize;
    ghost.style.fontWeight = style.fontWeight;
    ghost.style.letterSpacing = style.letterSpacing;
    // Once the text scrolls inside the input the overlay can't line up, so it steps aside.
    ghost.style.visibility = input.scrollLeft === 0 ? '' : 'hidden';
  });

  return (
    <AutocompletePrimitive.InputGroup render={<InputGroup data-slot="autocomplete-control" className={className} />}>
      {children}
      {completion && (
        <div
          ref={ghostRef}
          aria-hidden
          dir="auto"
          data-slot="autocomplete-ghost"
          className="pointer-events-none absolute overflow-hidden text-sm whitespace-pre text-muted-foreground"
        >
          <span className="invisible">{value}</span>
          {completion}
        </div>
      )}
      <AutocompletePrimitive.Input
        ref={composedRef}
        render={<InputGroupInput className={inputClassName} />}
        aria-autocomplete={inlineComplete ? 'both' : 'list'}
        // Ghost text only lines up when the input and overlay share the typed text's direction.
        dir={inlineComplete && value ? 'auto' : undefined}
        disabled={disabled}
        {...props}
        onKeyDown={(event) => runHandlers(event, onKeyDown, inputHandlers.onKeyDown)}
        onFocus={(event) => runHandlers(event, onFocus, inputHandlers.onFocus)}
        onBlur={(event) => runHandlers(event, onBlur, inputHandlers.onBlur)}
      />
      {loading && (
        <InputGroupAddon align="inline-end" data-slot="autocomplete-spinner">
          <Spinner aria-hidden />
        </InputGroupAddon>
      )}
    </AutocompletePrimitive.InputGroup>
  );
};

interface AutocompleteContentProps extends Omit<React.ComponentProps<typeof ComboboxContent>, 'children'> {
  /** Accessible name for the suggestion list. */
  label?: string;
  /** Shown when nothing matches the typed text. */
  emptyMessage?: React.ReactNode;
  /** Shown while `onSearch` is loading and there is nothing to show yet. */
  loadingMessage?: React.ReactNode;
  /** Shown when `onSearch` rejects. */
  errorMessage?: React.ReactNode;
  /** Renders a suggestion's content. Defaults to the value with the match in bold, plus its description. */
  renderOption?: (option: AutocompleteOption) => React.ReactNode;
}

interface AutocompleteItemProps extends Omit<React.ComponentProps<'div'>, 'children' | 'id'> {
  option: AutocompleteOption;
  /** Position in the rendered list, used for keyboard highlight. */
  index: number;
  children?: React.ReactNode;
}

interface AutocompleteHighlightProps extends Omit<React.ComponentProps<'span'>, 'children'> {
  /** The full text to render. */
  text: string;
  /** The part to emphasize. Defaults to the typed text. */
  query?: string;
}

const AutocompleteHighlight = ({ text, query, className, ...props }: AutocompleteHighlightProps) => {
  const ctx = React.useContext(AutocompleteContext);
  const needle = (query ?? ctx?.query ?? '').toLowerCase();
  const at = needle ? text.toLowerCase().indexOf(needle) : -1;

  return (
    <span data-slot="autocomplete-highlight" className={cn('truncate', className)} {...props}>
      {at < 0 ? (
        text
      ) : (
        <>
          {text.slice(0, at)}
          <mark data-slot="autocomplete-match" className="bg-transparent font-semibold text-current">
            {text.slice(at, at + needle.length)}
          </mark>
          {text.slice(at + needle.length)}
        </>
      )}
    </span>
  );
};

const AutocompleteItem = ({ option, index, className, children, onClick, ...props }: AutocompleteItemProps) => {
  const ctx = useAutocomplete();

  return (
    <ComboboxItem
      value={option}
      index={index}
      disabled={option.disabled}
      // Nothing stays selected in a free-text field, so the highlight is what gets announced.
      aria-selected={index === ctx.activeIndex}
      data-slot="autocomplete-item"
      className={cn('flex-col items-start gap-0.5 pr-2', className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) ctx.select(option);
      }}
      {...props}
    >
      {children ?? (
        <>
          <AutocompleteHighlight text={option.value} />
          {option.description && (
            <span data-slot="autocomplete-item-description" className="truncate text-xs text-muted-foreground">
              {option.description}
            </span>
          )}
        </>
      )}
    </ComboboxItem>
  );
};

const AutocompleteContent = ({
  className,
  label = 'Suggestions',
  emptyMessage = 'No suggestions.',
  loadingMessage = 'Searching…',
  errorMessage = 'Could not load suggestions.',
  renderOption,
  ...props
}: AutocompleteContentProps) => {
  const ctx = useAutocomplete();
  const message = { idle: null, loading: loadingMessage, empty: emptyMessage, error: errorMessage }[ctx.status];
  const renderEntries = (entries: AutocompleteEntry[]) =>
    entries.map(({ option, index }) => (
      <AutocompleteItem key={`${index}-${option.value}`} option={option} index={index}>
        {renderOption?.(option)}
      </AutocompleteItem>
    ));

  return (
    <ComboboxContent
      data-slot="autocomplete-content"
      className={cn('min-w-48', className)}
      {...props}
      // A press on a heading or the scrollbar must not blur the input, which would close the list.
      onMouseDown={(event) => event.preventDefault()}
    >
      <ComboboxList id={ctx.listboxId} aria-label={label} data-slot="autocomplete-list">
        {ctx.groups.map((group, groupIndex) =>
          group.label ? (
            <ComboboxGroup key={`${groupIndex}-${group.label}`} data-slot="autocomplete-group">
              <ComboboxLabel data-slot="autocomplete-group-label">{group.label}</ComboboxLabel>
              {renderEntries(group.entries)}
            </ComboboxGroup>
          ) : (
            renderEntries(group.entries)
          ),
        )}
      </ComboboxList>
      {ctx.options.length === 0 && message && (
        <div
          role="status"
          data-slot="autocomplete-status"
          data-status={ctx.status}
          className="flex items-center justify-center gap-2 px-2 py-5 text-sm text-muted-foreground"
        >
          {ctx.status === 'loading' && <Spinner aria-hidden />}
          {message}
        </div>
      )}
    </ComboboxContent>
  );
};

export { Autocomplete, AutocompleteInput, AutocompleteContent, AutocompleteItem, AutocompleteHighlight };
