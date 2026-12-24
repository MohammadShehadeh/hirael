'use client';

import * as React from 'react';
import { ArrowDown, ArrowUp, CornerDownLeft, FileText, History, Search, TrendingUp, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Kbd } from '@/registry/hirael/bases/radix/ui/kbd';
import { Avatar, AvatarFallback } from '@/registry/hirael/bases/radix/ui/avatar';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/registry/hirael/bases/radix/ui/input-group';

const EASE = 'ease-[cubic-bezier(0.22,1,0.36,1)]';
const ENTER = `animate-in fade-in slide-in-from-bottom-4 duration-500 ${EASE} fill-mode-both motion-reduce:animate-none`;
const SWAP = `animate-in fade-in slide-in-from-bottom-2 duration-300 ${EASE} fill-mode-both motion-reduce:animate-none`;

const stagger = (index: number, step = 60): React.CSSProperties => ({ animationDelay: `${index * step}ms` });

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const tokenize = (query: string) => query.toLowerCase().trim().split(/\s+/).filter(Boolean);

interface HighlightProps {
  text: string;
  query: string;
}

const Highlight = ({ text, query }: HighlightProps) => {
  // Longest first so a longer term wins over its own prefix inside the alternation.
  const terms = tokenize(query).sort((a, b) => b.length - a.length);
  if (terms.length === 0) return text;
  const parts = text.split(new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi'));

  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <mark key={index} data-slot="autocomplete-mark" className="rounded-sm bg-primary/15 text-foreground">
        {part}
      </mark>
    ) : (
      part
    ),
  );
};

type EntryKind = 'page' | 'person';

interface Entry {
  id: string;
  kind: EntryKind;
  label: string;
  /** Breadcrumb for pages, role for people. */
  detail: string;
  /** Extra words that match but aren't shown. */
  keywords: string;
}

const ENTRIES: readonly Entry[] = [
  { id: 'billing', kind: 'page', label: 'Billing', detail: 'Settings / Billing', keywords: 'plan payment card' },
  {
    id: 'invoices',
    kind: 'page',
    label: 'Invoices',
    detail: 'Settings / Billing / Invoices',
    keywords: 'receipts tax vat',
  },
  { id: 'usage', kind: 'page', label: 'Usage', detail: 'Settings / Billing / Usage', keywords: 'quota limits' },
  { id: 'api-keys', kind: 'page', label: 'API keys', detail: 'Settings / Developers', keywords: 'tokens secret' },
  { id: 'webhooks', kind: 'page', label: 'Webhooks', detail: 'Settings / Developers', keywords: 'events endpoints' },
  { id: 'audit-log', kind: 'page', label: 'Audit log', detail: 'Settings / Security', keywords: 'history events' },
  { id: 'sso', kind: 'page', label: 'Single sign-on', detail: 'Settings / Security', keywords: 'sso saml okta' },
  {
    id: 'two-factor',
    kind: 'page',
    label: 'Two-factor authentication',
    detail: 'Settings / Security',
    keywords: '2fa mfa',
  },
  {
    id: 'team-members',
    kind: 'page',
    label: 'Team members',
    detail: 'Settings / Workspace',
    keywords: 'invite people seats',
  },
  { id: 'domains', kind: 'page', label: 'Domains', detail: 'Settings / Workspace', keywords: 'dns verify' },
  { id: 'notifications', kind: 'page', label: 'Notifications', detail: 'Settings / Account', keywords: 'email alerts' },
  { id: 'integrations', kind: 'page', label: 'Integrations', detail: 'Apps', keywords: 'slack github linear' },
  { id: 'deployments', kind: 'page', label: 'Deployments', detail: 'Projects / Hirael API', keywords: 'releases' },
  {
    id: 'jane-doe',
    kind: 'person',
    label: 'Jane Doe',
    detail: 'Engineering manager',
    keywords: 'jane@hirael.com',
  },
  {
    id: 'richard-roe',
    kind: 'person',
    label: 'Richard Roe',
    detail: 'Staff engineer, Payments',
    keywords: 'richard@hirael.com billing',
  },
  { id: 'mary-major', kind: 'person', label: 'Mary Major', detail: 'Product designer', keywords: 'mary@hirael.com' },
  { id: 'joe-bloggs', kind: 'person', label: 'Joe Bloggs', detail: 'Support lead', keywords: 'joe@hirael.com' },
  {
    id: 'erika-mustermann',
    kind: 'person',
    label: 'Erika Mustermann',
    detail: 'Head of finance',
    keywords: 'erika@hirael.com invoices',
  },
  {
    id: 'juan-perez',
    kind: 'person',
    label: 'Juan Pérez',
    detail: 'Account executive',
    keywords: 'juan@hirael.com sales',
  },
  { id: 'kari-nordmann', kind: 'person', label: 'Kari Nordmann', detail: 'Data analyst', keywords: 'kari@hirael.com' },
  {
    id: 'maria-rossi',
    kind: 'person',
    label: 'Maria Rossi',
    detail: 'Security engineer',
    keywords: 'maria@hirael.com sso audit',
  },
  {
    id: 'jan-kowalski',
    kind: 'person',
    label: 'Jan Kowalski',
    detail: 'Developer advocate',
    keywords: 'jan@hirael.com api webhooks',
  },
  {
    id: 'ola-nordmann',
    kind: 'person',
    label: 'Ola Nordmann',
    detail: 'Site reliability engineer',
    keywords: 'ola@hirael.com deployments',
  },
];

const POPULAR: readonly string[] = ['invoices', 'api keys', 'sso'];

const MAX_RECENTS = 5;

type Option =
  | { key: string; type: 'recent'; entry: Entry }
  | { key: string; type: 'popular'; query: string }
  | { key: string; type: 'result'; entry: Entry };

type OptionGroupId = 'recent' | 'popular' | 'pages' | 'people';

interface OptionGroup {
  id: OptionGroupId;
  label: string;
  options: Option[];
}

const scoreEntry = (entry: Entry, terms: readonly string[]) => {
  const label = entry.label.toLowerCase();
  const rest = `${entry.detail} ${entry.keywords}`.toLowerCase();
  let score = 0;
  for (const term of terms) {
    if (label.startsWith(term) || label.includes(` ${term}`)) score += 4;
    else if (label.includes(term)) score += 2;
    else if (rest.includes(term)) score += 1;
    else return -1;
  }

  return score;
};

const matchKind = (kind: EntryKind, terms: readonly string[], limit: number) =>
  ENTRIES.filter((entry) => entry.kind === kind)
    .map((entry) => ({ entry, score: scoreEntry(entry, terms) }))
    .filter((match) => match.score >= 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ entry }): Option => ({ key: `result-${entry.id}`, type: 'result', entry }));

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);

const ICON_SLOT = 'flex size-6 shrink-0 items-center justify-center text-muted-foreground';

interface EntryMediaProps {
  entry: Entry;
}

const EntryMedia = ({ entry }: EntryMediaProps) =>
  entry.kind === 'person' ? (
    <Avatar size="sm">
      <AvatarFallback>{initials(entry.label)}</AvatarFallback>
    </Avatar>
  ) : (
    <span className={ICON_SLOT}>
      <FileText aria-hidden className="size-4" />
    </span>
  );

const OPTION_ICON = { popular: TrendingUp, recent: History } as const;

interface OptionMediaProps {
  option: Option;
}

const OptionMedia = ({ option }: OptionMediaProps) => {
  if (option.type === 'result') return <EntryMedia entry={option.entry} />;

  const Icon = OPTION_ICON[option.type];

  return (
    <span className={ICON_SLOT}>
      <Icon aria-hidden className="size-4" />
    </span>
  );
};

const buildSuggestionGroups = (terms: readonly string[], recents: readonly string[]) => {
  const groups: OptionGroup[] = [];

  if (terms.length > 0) {
    const pages = matchKind('page', terms, 5);
    const people = matchKind('person', terms, 4);
    if (pages.length > 0) groups.push({ id: 'pages', label: 'Pages', options: pages });
    if (people.length > 0) groups.push({ id: 'people', label: 'People', options: people });

    return groups;
  }

  const recentOptions = recents
    .map((id) => ENTRIES.find((entry) => entry.id === id))
    .filter((entry): entry is Entry => Boolean(entry))
    .map((entry): Option => ({ key: `recent-${entry.id}`, type: 'recent', entry }));
  if (recentOptions.length > 0) groups.push({ id: 'recent', label: 'Recent', options: recentOptions });
  groups.push({
    id: 'popular',
    label: 'Popular',
    options: POPULAR.map((popular): Option => ({ key: `popular-${popular}`, type: 'popular', query: popular })),
  });

  return groups;
};

const optionId = (baseId: string, option: Option) => `${baseId}-${option.key}`;

const nextIndex = (active: number, count: number) => {
  if (count === 0) return -1;

  return (active + 1) % count;
};

// Up from the first option, or from none, wraps to the last.
const previousIndex = (active: number, count: number) => {
  if (count === 0) return -1;

  return active <= 0 ? count - 1 : active - 1;
};

const useAutocomplete = () => {
  const [query, setQuery] = React.useState('');
  // Starts open so the recents and popular searches show before anyone focuses the input.
  const [isOpen, setIsOpen] = React.useState(true);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const [recents, setRecents] = React.useState<readonly string[]>(['webhooks', 'mary-major']);
  const [opened, setOpened] = React.useState<Entry | null>(null);

  const terms = tokenize(query);
  const groups = buildSuggestionGroups(terms, recents);
  const options = groups.flatMap((group) => group.options);
  const active = activeIndex < options.length ? activeIndex : -1;

  const close = () => {
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const removeRecent = (id: string) => setRecents((current) => current.filter((recent) => recent !== id));

  const clearRecents = () => {
    setRecents([]);
    setActiveIndex(-1);
  };

  const choose = (option: Option) => {
    if (option.type === 'popular') {
      setQuery(option.query);
      setActiveIndex(0);

      return;
    }

    const { entry } = option;
    setOpened(entry);
    setRecents((current) => [entry.id, ...current.filter((id) => id !== entry.id)].slice(0, MAX_RECENTS));
    setQuery('');
    close();
  };

  return {
    query,
    isOpen,
    opened,
    terms,
    groups,
    options,
    active,
    setQuery,
    setIsOpen,
    setActiveIndex,
    close,
    removeRecent,
    clearRecents,
    choose,
  };
};

type Autocomplete = ReturnType<typeof useAutocomplete>;

type AutocompleteNavigation = Omit<Autocomplete, 'groups' | 'opened' | 'clearRecents'>;

const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>, autocomplete: AutocompleteNavigation) => {
  const { query, isOpen, terms, options, active } = autocomplete;

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault();
      autocomplete.setIsOpen(true);
      autocomplete.setActiveIndex(nextIndex(active, options.length));
      break;
    case 'ArrowUp':
      event.preventDefault();
      autocomplete.setIsOpen(true);
      autocomplete.setActiveIndex(previousIndex(active, options.length));
      break;
    case 'Enter': {
      const firstOption = terms.length > 0 ? options[0] : undefined;
      const option = active >= 0 ? options[active] : firstOption;
      if (!isOpen || !option) return;
      event.preventDefault();
      autocomplete.choose(option);
      break;
    }
    case 'Escape':
      if (isOpen) {
        event.preventDefault();
        autocomplete.close();
      } else if (query) {
        event.preventDefault();
        autocomplete.setQuery('');
      }
      break;
    case 'Delete': {
      const option = options[active];
      if (!isOpen || option?.type !== 'recent') return;
      event.preventDefault();
      autocomplete.removeRecent(option.entry.id);
      break;
    }
    case 'Tab':
      autocomplete.close();
      break;
  }
};

const useSlashToFocus = (inputRef: React.RefObject<HTMLInputElement | null>) => {
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select'))) {
        return;
      }
      event.preventDefault();
      inputRef.current?.focus();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [inputRef]);
};

const useOutsidePress = (
  rootRef: React.RefObject<HTMLElement | null>,
  isActive: boolean,
  onOutsidePress: () => void,
) => {
  React.useEffect(() => {
    if (!isActive) return;
    // Blur alone misses a click outside while the input was never focused.
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && rootRef.current?.contains(event.target)) return;
      onOutsidePress();
    };
    document.addEventListener('pointerdown', handlePointerDown);

    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isActive, rootRef, onOutsidePress]);
};

const SearchHeader = () => {
  return (
    <header data-slot="autocomplete-search-header" className="flex flex-col gap-3">
      <h2
        id="search-02-heading"
        className={cn(ENTER, 'text-3xl font-semibold tracking-tight text-balance sm:text-4xl')}
      >
        Search your workspace
      </h2>
      <p style={stagger(1, 80)} className={cn(ENTER, 'text-base leading-relaxed text-muted-foreground')}>
        Jump to any settings page or teammate. Press / from anywhere on the page to start typing.
      </p>
    </header>
  );
};

interface SearchFieldProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  listboxId: string;
  activeId: string | undefined;
  autocomplete: AutocompleteNavigation;
}

const SearchField = ({ inputRef, listboxId, activeId, autocomplete }: SearchFieldProps) => {
  const { query, isOpen, setQuery, setIsOpen, setActiveIndex } = autocomplete;

  return (
    <InputGroup className="h-11">
      <InputGroupAddon>
        <Search aria-hidden />
      </InputGroupAddon>
      <InputGroupInput
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label="Search pages and people"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={activeId}
        aria-autocomplete="list"
        aria-keyshortcuts="/"
        autoComplete="off"
        spellCheck={false}
        placeholder="Search pages and people"
        value={query}
        onFocus={() => setIsOpen(true)}
        onClick={() => setIsOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value);
          setIsOpen(true);
          setActiveIndex(event.target.value.trim() ? 0 : -1);
        }}
        onKeyDown={(event) => handleSearchKeyDown(event, autocomplete)}
      />
      <InputGroupAddon align="inline-end">
        {query ? (
          <InputGroupButton
            size="icon-xs"
            aria-label="Clear search"
            onClick={() => {
              setQuery('');
              setActiveIndex(-1);
              inputRef.current?.focus();
            }}
          >
            <X aria-hidden />
          </InputGroupButton>
        ) : (
          <Kbd aria-hidden data-slot="autocomplete-shortcut">
            /
          </Kbd>
        )}
      </InputGroupAddon>
    </InputGroup>
  );
};

interface GroupActionProps {
  group: Pick<OptionGroup, 'id' | 'options'>;
  onClearRecents: () => void;
}

const GroupAction = ({ group, onClearRecents }: GroupActionProps) => {
  if (group.id === 'recent') {
    return (
      <button
        type="button"
        tabIndex={-1}
        onClick={onClearRecents}
        className="text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        Clear
      </button>
    );
  }

  if (group.id === 'popular') return null;

  return <span className="text-xs text-muted-foreground tabular-nums">{group.options.length}</span>;
};

interface SuggestionOptionProps {
  baseId: string;
  option: Option;
  autocomplete: Pick<Autocomplete, 'query' | 'options' | 'active' | 'setActiveIndex' | 'choose' | 'removeRecent'>;
}

const SuggestionOption = ({ baseId, option, autocomplete }: SuggestionOptionProps) => {
  const { query, options, active, setActiveIndex, choose, removeRecent } = autocomplete;
  const index = options.indexOf(option);
  const isActive = index === active;
  const label = option.type === 'popular' ? option.query : option.entry.label;

  return (
    <div
      id={optionId(baseId, option)}
      role="option"
      aria-selected={isActive}
      data-slot="autocomplete-option"
      data-active={isActive ? '' : undefined}
      onPointerMove={() => {
        if (!isActive) setActiveIndex(index);
      }}
      onClick={() => choose(option)}
      className="group/option flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 text-sm transition-colors duration-150 data-active:bg-accent data-active:text-accent-foreground"
    >
      <OptionMedia option={option} />

      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">
          <Highlight text={label} query={query} />
        </span>
        {option.type === 'popular' ? null : (
          <span className="truncate text-xs text-muted-foreground">
            <Highlight text={option.entry.detail} query={query} />
          </span>
        )}
      </span>

      {option.type === 'recent' ? (
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Remove ${label} from recent searches`}
          onClick={(event) => {
            event.stopPropagation();
            removeRecent(option.entry.id);
          }}
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity duration-150 group-hover/option:opacity-100 group-data-active/option:opacity-100 hover:text-foreground [@media(hover:none)]:opacity-100"
        >
          <X aria-hidden className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
};

interface SuggestionGroupProps {
  baseId: string;
  group: OptionGroup;
  onClearRecents: () => void;
  children: React.ReactNode;
}

const SuggestionGroup = ({ baseId, group, onClearRecents, children }: SuggestionGroupProps) => {
  const headingId = `${baseId}-${group.id}`;

  return (
    <div role="group" aria-labelledby={headingId} data-slot="autocomplete-group" className="flex flex-col pb-1">
      <div className="flex items-center justify-between gap-2 px-2 pt-2 pb-1">
        <span id={headingId} className="text-xs text-muted-foreground uppercase">
          {group.label}
        </span>
        <GroupAction group={group} onClearRecents={onClearRecents} />
      </div>

      {children}
    </div>
  );
};

const KeyboardHints = () => {
  return (
    <div
      aria-hidden
      data-slot="autocomplete-footer"
      className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border px-3 py-2 text-xs text-muted-foreground"
    >
      <span className="inline-flex items-center gap-1.5">
        <Kbd>
          <ArrowUp />
        </Kbd>
        <Kbd>
          <ArrowDown />
        </Kbd>
        to move
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Kbd>
          <CornerDownLeft />
        </Kbd>
        to open
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Kbd>Esc</Kbd>
        to close
      </span>
    </div>
  );
};

interface SuggestionPopupProps {
  listboxId: string;
  query: string;
  isEmpty: boolean;
  children: React.ReactNode;
}

const SuggestionPopup = ({ listboxId, query, isEmpty, children }: SuggestionPopupProps) => {
  return (
    <div
      data-slot="autocomplete-popup"
      // Keeps focus in the input, so a click inside the popup doesn't close it.
      onMouseDown={(event) => event.preventDefault()}
      className="absolute inset-x-0 top-full z-20 mt-2 flex animate-in flex-col overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-md duration-150 ease-out fade-in slide-in-from-top-1 motion-reduce:animate-none"
    >
      <div
        id={listboxId}
        role="listbox"
        aria-label="Suggestions"
        data-slot="autocomplete-list"
        className="max-h-80 overflow-y-auto p-1.5"
      >
        {children}
      </div>

      {isEmpty ? (
        <p role="status" className="px-4 pt-2 pb-6 text-center text-sm text-muted-foreground">
          No pages or people match &ldquo;{query.trim()}&rdquo;.
        </p>
      ) : null}

      <KeyboardHints />
    </div>
  );
};

interface OpenedNoticeProps {
  opened: Entry | null;
}

const OpenedNotice = ({ opened }: OpenedNoticeProps) => {
  return (
    <div data-slot="autocomplete-opened" aria-live="polite" className="text-sm text-muted-foreground">
      {opened ? (
        <p key={opened.id} className={cn(SWAP, 'flex flex-wrap items-baseline gap-x-2')}>
          <span>
            Opened <span className="font-medium text-foreground">{opened.label}</span>
          </span>
          <span className="text-xs">{opened.detail}</span>
        </p>
      ) : (
        <p>Pick a page or a person to open it. It will show up under Recent next time.</p>
      )}
    </div>
  );
};

const Search02 = () => {
  const baseId = React.useId();
  const listboxId = `${baseId}-listbox`;
  const inputRef = React.useRef<HTMLInputElement>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const autocomplete = useAutocomplete();
  const { query, isOpen, opened, groups, options, active, close, clearRecents } = autocomplete;
  const activeId = isOpen && active >= 0 ? optionId(baseId, options[active]) : undefined;

  useSlashToFocus(inputRef);
  useOutsidePress(rootRef, isOpen, close);

  React.useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  return (
    <section
      data-slot="autocomplete-search"
      aria-labelledby="search-02-heading"
      className="bg-background py-16 sm:py-24"
    >
      <div className="mx-auto flex w-full max-w-xl flex-col gap-8 px-6">
        <SearchHeader />

        <div style={stagger(2, 80)} className={cn(ENTER, 'flex min-h-96 flex-col gap-4')}>
          <div
            ref={rootRef}
            data-slot="autocomplete"
            className="relative"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) close();
            }}
          >
            <SearchField inputRef={inputRef} listboxId={listboxId} activeId={activeId} autocomplete={autocomplete} />

            {isOpen ? (
              <SuggestionPopup listboxId={listboxId} query={query} isEmpty={options.length === 0}>
                {groups.map((group) => (
                  <SuggestionGroup key={group.id} baseId={baseId} group={group} onClearRecents={clearRecents}>
                    {group.options.map((option) => (
                      <SuggestionOption key={option.key} baseId={baseId} option={option} autocomplete={autocomplete} />
                    ))}
                  </SuggestionGroup>
                ))}
              </SuggestionPopup>
            ) : null}
          </div>

          <OpenedNotice opened={opened} />
        </div>
      </div>
    </section>
  );
};

export default Search02;
