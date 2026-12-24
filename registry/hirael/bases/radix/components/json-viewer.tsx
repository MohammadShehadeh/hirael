'use client';

import * as React from 'react';
import { ChevronRight, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';

import { cn } from '@/lib/utils';
import { CopyButton } from '@/registry/hirael/bases/radix/components/copy-button';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

type JsonKind =
  | 'object'
  | 'array'
  | 'string'
  | 'number'
  | 'bigint'
  | 'boolean'
  | 'null'
  | 'undefined'
  | 'date'
  | 'function'
  | 'symbol';

const kindOf = (value: unknown): JsonKind => {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (value instanceof Date) return 'date';
  const type = typeof value;
  if (type === 'object') return 'object';
  if (type === 'string') return 'string';
  if (type === 'number') return 'number';
  if (type === 'bigint') return 'bigint';
  if (type === 'boolean') return 'boolean';
  if (type === 'function') return 'function';
  if (type === 'symbol') return 'symbol';

  return 'undefined';
};

const isExpandable = (kind: JsonKind) => {
  return kind === 'object' || kind === 'array';
};

const entriesOf = (value: unknown): [string, unknown][] => {
  if (Array.isArray(value)) {
    return value.map((v, i) => [String(i), v]);
  }
  if (typeof value === 'object' && value !== null && !(value instanceof Date)) {
    return Object.entries(value);
  }

  return [];
};

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

// Keys that aren't identifiers get bracket-quoted so "a.b" and nested a -> b don't share a path.
const childPath = (path: string, key: string, parentKind: JsonKind) => {
  if (parentKind === 'array') return `${path}[${key}]`;

  return IDENTIFIER.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`;
};

const CIRCULAR = '[Circular]';

const collectPaths = (value: unknown, path = '$', ancestors = new WeakSet<object>()): string[] => {
  const kind = kindOf(value);
  if (!isExpandable(kind) || typeof value !== 'object' || value === null) return [];
  if (ancestors.has(value)) return [];
  ancestors.add(value);
  const out = [path];
  for (const [key, child] of entriesOf(value)) {
    out.push(...collectPaths(child, childPath(path, key, kind), ancestors));
  }
  ancestors.delete(value);

  return out;
};

const stringify = (value: unknown, indent: number) => {
  const ancestors: unknown[] = [];

  return JSON.stringify(
    value,
    function replacer(this: unknown, _key: string, v: unknown) {
      if (typeof v === 'bigint') return v.toString();
      if (typeof v !== 'object' || v === null) return v;
      while (ancestors.length > 0 && ancestors[ancestors.length - 1] !== this) ancestors.pop();
      if (ancestors.includes(v)) return CIRCULAR;
      ancestors.push(v);

      return v;
    },
    indent,
  );
};

type FocusUpdate = string | ((current: string) => string);

interface FocusStore {
  get: () => string;
  set: (next: FocusUpdate) => void;
  subscribe: (listener: () => void) => () => void;
}

const createFocusStore = (initial: string): FocusStore => {
  let current = initial;
  const listeners = new Set<() => void>();

  return {
    get: () => current,
    set: (next) => {
      const resolved = typeof next === 'function' ? next(current) : next;
      if (resolved === current) return;
      current = resolved;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);

      return () => listeners.delete(listener);
    },
  };
};

interface JsonViewerCtx {
  value: unknown;
  maxStringLength: number;
  isExpanded: (path: string, depth: number) => boolean;
  toggle: (path: string, depth: number) => void;
  expandAll: () => void;
  collapseAll: () => void;
  setFocusedPath: (next: FocusUpdate) => void;
  treeRef: React.RefObject<HTMLDivElement | null>;
}

const JsonViewerContext = React.createContext<JsonViewerCtx | null>(null);

const JsonViewerFocusContext = React.createContext<FocusStore | null>(null);

const useJsonViewer = () => {
  const ctx = React.useContext(JsonViewerContext);
  if (!ctx) {
    throw new Error('JsonViewer compound parts must be used inside <JsonViewer>');
  }

  return ctx;
};

const useIsFocusedPath = (path: string) => {
  const store = React.useContext(JsonViewerFocusContext);
  if (!store) {
    throw new Error('JsonViewer compound parts must be used inside <JsonViewer>');
  }

  return React.useSyncExternalStore(
    store.subscribe,
    () => store.get() === path,
    () => path === '$',
  );
};

interface Ancestry {
  value: object;
  parent: Ancestry | null;
}

const JsonViewerAncestryContext = React.createContext<Ancestry | null>(null);

const isCircular = (ancestry: Ancestry | null, value: unknown) => {
  for (let link = ancestry; link; link = link.parent) {
    if (link.value === value) return true;
  }

  return false;
};

interface JsonViewerNodeCtx {
  expandable: boolean;
  expanded: boolean;
}

const JsonViewerNodeContext = React.createContext<JsonViewerNodeCtx | null>(null);

const useJsonViewerNode = () => {
  const ctx = React.useContext(JsonViewerNodeContext);
  if (!ctx) {
    throw new Error('JsonViewer node parts must be used inside <JsonViewerNode>');
  }

  return ctx;
};

const nodeDataState = (expandable: boolean, expanded: boolean) => {
  if (!expandable) return undefined;

  return expanded ? 'open' : 'closed';
};

const openBracketOf = (kind: JsonKind) => (kind === 'array' ? '[' : '{');

const closeBracketOf = (kind: JsonKind) => (kind === 'array' ? ']' : '}');

const Punctuation = (props: React.ComponentProps<'span'>) => {
  return <span className="text-muted-foreground" {...props} />;
};

const JsonViewerToggle = ({ className, ...props }: Omit<React.ComponentProps<'span'>, 'children'>) => {
  const { expandable, expanded } = useJsonViewerNode();

  return (
    <span
      data-slot="json-viewer-toggle"
      data-state={nodeDataState(expandable, expanded)}
      aria-hidden
      className={cn(
        'mt-[3px] inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground',
        !expandable && 'invisible',
        className,
      )}
      {...props}
    >
      <ChevronRight
        className={cn(
          'size-3.5 transition-transform motion-reduce:transition-none rtl:rotate-180',
          expanded && 'rotate-90 rtl:rotate-90',
        )}
      />
    </span>
  );
};

const JsonViewerKey = ({ className, ...props }: React.ComponentProps<'span'>) => {
  return <span data-slot="json-viewer-key" className={cn('text-foreground', className)} {...props} />;
};

const VALUE_KIND_CLASS: Record<JsonKind, string> = {
  string: 'text-success',
  date: 'text-success',
  number: 'text-info',
  bigint: 'text-info',
  boolean: 'text-warning',
  null: 'text-muted-foreground italic',
  undefined: 'text-muted-foreground italic',
  function: 'text-muted-foreground',
  symbol: 'text-muted-foreground',
  object: '',
  array: '',
};

const formatJsonValue = (value: unknown, kind: JsonKind): string => {
  switch (kind) {
    case 'string':
      return String(value);
    case 'date':
      // toISOString throws a RangeError on an invalid date.
      return value instanceof Date && !Number.isNaN(value.getTime()) ? value.toISOString() : 'Invalid Date';
    case 'number':
      return Object.is(value, -0) ? '-0' : String(value);
    case 'bigint':
      return `${String(value)}n`;
    case 'boolean':
      return String(value);
    case 'null':
      return 'null';
    case 'undefined':
      return 'undefined';
    case 'function':
      return `ƒ ${(typeof value === 'function' && value.name) || 'anonymous'}()`;
    case 'symbol':
      return String(value);
    case 'object':
    case 'array':
      return stringify(value, 0) ?? String(value);
    default: {
      const unhandled: never = kind;
      throw new Error(`Unhandled JSON value kind: ${String(unhandled)}`);
    }
  }
};

export interface JsonViewerValueProps extends Omit<React.ComponentProps<'span'>, 'children'> {
  value: unknown;
}

const JsonViewerValue = ({ value, className, ...props }: JsonViewerValueProps) => {
  const { maxStringLength } = useJsonViewer();
  const [showAll, setShowAll] = React.useState(false);
  const kind = kindOf(value);
  const text = formatJsonValue(value, kind);

  const isText = kind === 'string' || kind === 'date';
  const truncated = isText && !showAll && text.length > maxStringLength;
  const shown = truncated ? text.slice(0, maxStringLength) : text;

  return (
    <span
      data-slot="json-viewer-value"
      data-kind={kind}
      className={cn('break-all whitespace-pre-wrap', VALUE_KIND_CLASS[kind], className)}
      {...props}
    >
      {isText ? `"${shown}` : shown}
      {truncated && (
        <>
          <Punctuation>…</Punctuation>
          <button
            type="button"
            data-slot="json-viewer-more"
            tabIndex={-1}
            onClick={(e) => {
              e.stopPropagation();
              setShowAll(true);
            }}
            className="mx-1 rounded-sm bg-accent px-1 text-[10px] text-muted-foreground hover:text-foreground"
          >
            +{text.length - maxStringLength}
          </button>
        </>
      )}
      {isText ? `"` : null}
    </span>
  );
};

export interface JsonViewerCopyProps extends Omit<React.ComponentProps<typeof CopyButton>, 'value'> {
  /** Defaults to the whole root value. */
  value?: unknown;
  indent?: number;
}

const JsonViewerCopy = ({ value, indent = 2, ...props }: JsonViewerCopyProps) => {
  const root = useJsonViewer();
  const source = value === undefined ? root.value : value;
  const getText = () => stringify(source, indent) ?? '';

  return <CopyButton data-slot="json-viewer-copy" size="sm" value={getText} {...props} />;
};

const JsonViewerExpandAll = ({ className, children, ...props }: React.ComponentProps<typeof Button>) => {
  const { expandAll } = useJsonViewer();

  return (
    <Button
      type="button"
      variant="ghost"
      size="xs"
      data-slot="json-viewer-expand-all"
      onClick={expandAll}
      className={cn('font-sans text-muted-foreground', className)}
      {...props}
    >
      <ChevronsUpDown />
      {children ?? 'Expand all'}
    </Button>
  );
};

const JsonViewerCollapseAll = ({ className, children, ...props }: React.ComponentProps<typeof Button>) => {
  const { collapseAll } = useJsonViewer();

  return (
    <Button
      type="button"
      variant="ghost"
      size="xs"
      data-slot="json-viewer-collapse-all"
      onClick={collapseAll}
      className={cn('font-sans text-muted-foreground', className)}
      {...props}
    >
      <ChevronsDownUp />
      {children ?? 'Collapse all'}
    </Button>
  );
};

const ROW_SELECTOR = '[data-slot="json-viewer-row"]';
const NODE_SELECTOR = '[data-slot="json-viewer-node"]';

const parentRowOf = (row: HTMLElement) => {
  const parentNode = row.closest(NODE_SELECTOR)?.parentElement?.closest<HTMLElement>(NODE_SELECTOR);

  return parentNode?.querySelector<HTMLElement>(ROW_SELECTOR) ?? undefined;
};

type RowKeyAction = 'next' | 'previous' | 'first' | 'last' | 'expand' | 'collapse' | 'activate';

// Left and right follow the reading direction, so the two swap in RTL.
const rowKeyAction = (key: string, isRtl: boolean): RowKeyAction | null => {
  switch (key) {
    case 'ArrowDown':
      return 'next';
    case 'ArrowUp':
      return 'previous';
    case 'Home':
      return 'first';
    case 'End':
      return 'last';
    case 'ArrowRight':
      return isRtl ? 'collapse' : 'expand';
    case 'ArrowLeft':
      return isRtl ? 'expand' : 'collapse';
    case 'Enter':
    case ' ':
      return 'activate';
    default:
      return null;
  }
};

const useRowKeyboard = (path: string, depth: number) => {
  const { toggle, treeRef } = useJsonViewer();
  const { expandable, expanded } = useJsonViewerNode();

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const row = e.currentTarget;
    const tree = treeRef.current;
    if (!tree) return;

    const action = rowKeyAction(e.key, getComputedStyle(row).direction === 'rtl');
    if (!action) return;

    const rows = Array.from(tree.querySelectorAll<HTMLElement>(ROW_SELECTOR));
    const index = rows.indexOf(row);
    const focusRow = (target: HTMLElement | undefined) => {
      if (!target) return;
      e.preventDefault();
      target.focus();
    };

    switch (action) {
      case 'next':
        focusRow(rows[index + 1]);
        break;
      case 'previous':
        focusRow(rows[index - 1]);
        break;
      case 'first':
        focusRow(rows[0]);
        break;
      case 'last':
        focusRow(rows[rows.length - 1]);
        break;
      case 'expand':
        if (!expandable) break;
        e.preventDefault();
        if (expanded) focusRow(rows[index + 1]);
        else toggle(path, depth);
        break;
      case 'collapse':
        e.preventDefault();
        if (expandable && expanded) toggle(path, depth);
        else focusRow(parentRowOf(row));
        break;
      case 'activate':
        e.preventDefault();
        if (expandable) toggle(path, depth);
        else row.querySelector<HTMLButtonElement>('[data-slot="json-viewer-more"]')?.click();
        break;
      default: {
        const unhandled: never = action;
        throw new Error(`Unhandled row key action: ${String(unhandled)}`);
      }
    }
  };

  return { handleKeyDown };
};

interface JsonViewerRowProps {
  path: string;
  depth: number;
  children: React.ReactNode;
}

const JsonViewerRow = ({ path, depth, children }: JsonViewerRowProps) => {
  const { toggle, setFocusedPath } = useJsonViewer();
  const { expandable, expanded } = useJsonViewerNode();
  const { handleKeyDown } = useRowKeyboard(path, depth);
  const focused = useIsFocusedPath(path);

  return (
    <div
      role="treeitem"
      data-slot="json-viewer-row"
      tabIndex={focused ? 0 : -1}
      aria-level={depth + 1}
      aria-expanded={expandable ? expanded : undefined}
      aria-selected={focused}
      onFocus={() => setFocusedPath(path)}
      onKeyDown={handleKeyDown}
      onClick={(e) => {
        if (!expandable) return;
        if (e.target instanceof Element && e.target.closest('button')) return;
        toggle(path, depth);
      }}
      className={cn(
        'flex items-start gap-1 rounded-sm px-1 outline-none',
        'hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
        expandable && 'cursor-pointer',
      )}
    >
      {children}
    </div>
  );
};

interface JsonViewerRowValueProps {
  value: unknown;
  kind: JsonKind;
  isCircular: boolean;
  isLast: boolean;
}

const JsonViewerRowValue = ({ value, kind, isCircular, isLast }: JsonViewerRowValueProps) => {
  const { expandable, expanded } = useJsonViewerNode();

  if (expandable && expanded) return <Punctuation>{openBracketOf(kind)}</Punctuation>;

  if (expandable) {
    return (
      <Punctuation>
        {openBracketOf(kind)}
        <span data-slot="json-viewer-count" className="px-0.5">
          {entriesOf(value).length}
        </span>
        {closeBracketOf(kind)}
        {!isLast && ','}
      </Punctuation>
    );
  }

  return (
    <>
      {isCircular ? (
        <span data-slot="json-viewer-value" data-kind="circular" className="text-muted-foreground italic">
          {CIRCULAR}
        </span>
      ) : (
        <JsonViewerValue value={value} />
      )}
      {!isLast ? <Punctuation>,</Punctuation> : null}
    </>
  );
};

interface JsonViewerChildrenProps {
  /** The expanded object or array, which no descendant may open again. */
  value: unknown;
  kind: JsonKind;
  isLast: boolean;
  children: React.ReactNode;
}

const JsonViewerChildren = ({ value, kind, isLast, children }: JsonViewerChildrenProps) => {
  const ancestry = React.useContext(JsonViewerAncestryContext);
  const childAncestry: Ancestry | null =
    typeof value === 'object' && value !== null ? { value, parent: ancestry } : ancestry;

  return (
    <>
      <div role="group" data-slot="json-viewer-children" className="ms-3 border-s border-border ps-2">
        <JsonViewerAncestryContext.Provider value={childAncestry}>{children}</JsonViewerAncestryContext.Provider>
      </div>
      <div data-slot="json-viewer-close" className="ps-6 text-muted-foreground">
        {closeBracketOf(kind)}
        {!isLast && ','}
      </div>
    </>
  );
};

export interface JsonViewerNodeProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  value: unknown;
  /** Key or array index. Omit for the root. */
  name?: string;
  path?: string;
  depth?: number;
  isLast?: boolean;
}

const JsonViewerNodeImpl = ({
  value,
  name,
  path = '$',
  depth = 0,
  isLast = true,
  className,
  ...props
}: JsonViewerNodeProps) => {
  const { isExpanded } = useJsonViewer();
  const ancestry = React.useContext(JsonViewerAncestryContext);
  const kind = kindOf(value);
  const circular = (kind === 'object' || kind === 'array') && isCircular(ancestry, value);
  // Compared inline rather than via isExpandable() so the compiler sees a primitive memo dependency.
  const expandable = !circular && (kind === 'object' || kind === 'array');
  const expanded = expandable && isExpanded(path, depth);
  const entries = expanded ? entriesOf(value) : [];

  const nodeCtx: JsonViewerNodeCtx = { expandable, expanded };

  return (
    <JsonViewerNodeContext.Provider value={nodeCtx}>
      <div
        data-slot="json-viewer-node"
        data-path={path}
        data-kind={kind}
        data-state={nodeDataState(expandable, expanded)}
        className={cn(className)}
        {...props}
      >
        <JsonViewerRow path={path} depth={depth}>
          <JsonViewerToggle />
          {name !== undefined && (
            <>
              <JsonViewerKey>{name}</JsonViewerKey>
              <Punctuation>:</Punctuation>
            </>
          )}
          <JsonViewerRowValue value={value} kind={kind} isCircular={circular} isLast={isLast} />
        </JsonViewerRow>
        {expanded ? (
          <JsonViewerChildren value={value} kind={kind} isLast={isLast}>
            {entries.map(([key, child], i) => (
              <JsonViewerNodeImpl
                key={key}
                name={key}
                value={child}
                path={childPath(path, key, kind)}
                depth={depth + 1}
                isLast={i === entries.length - 1}
              />
            ))}
          </JsonViewerChildren>
        ) : null}
      </div>
    </JsonViewerNodeContext.Provider>
  );
};

const JsonViewerNode = JsonViewerNodeImpl;

const JsonViewerTree = ({ className, ...props }: Omit<React.ComponentProps<'div'>, 'children'>) => {
  const { value, treeRef } = useJsonViewer();

  return (
    <div ref={treeRef} role="tree" data-slot="json-viewer-tree" className={cn('min-w-max', className)} {...props}>
      <JsonViewerNode value={value} path="$" depth={0} isLast />
    </div>
  );
};

const initialDepth = (defaultExpanded: number | boolean) => {
  if (defaultExpanded === true) return Infinity;
  if (defaultExpanded === false) return 0;

  return defaultExpanded;
};

interface ExpansionState {
  depth: number;
  overrides: Record<string, boolean>;
}

const isInsidePath = (candidate: string, ancestor: string) => {
  return candidate !== ancestor && (candidate.startsWith(`${ancestor}.`) || candidate.startsWith(`${ancestor}[`));
};

export interface JsonViewerProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  value: unknown;
  /**
   * `true` expands everything, `false` collapses the root, a number expands
   * nodes shallower than that depth (`1` opens only the root).
   */
  defaultExpanded?: number | boolean;
  /** Controlled set of expanded paths, e.g. `["$", "$.user", "$.items[0]"]`. */
  expanded?: string[];
  onExpandedChange?: (paths: string[]) => void;
  /** Strings longer than this are truncated with an inline expand control. */
  maxStringLength?: number;
  children?: React.ReactNode;
}

interface UseExpansionOptions extends Pick<JsonViewerProps, 'value' | 'onExpandedChange'> {
  defaultExpanded: number | boolean;
  /** The controlled set of expanded paths; undefined while the viewer keeps its own. */
  expandedPaths: string[] | undefined;
  setFocusedPath: (next: FocusUpdate) => void;
}

const useExpansion = ({
  value,
  defaultExpanded,
  expandedPaths,
  onExpandedChange,
  setFocusedPath,
}: UseExpansionOptions) => {
  const [expansion, setExpansion] = React.useState<ExpansionState>(() => ({
    depth: initialDepth(defaultExpanded),
    overrides: {},
  }));

  const controlled = expandedPaths !== undefined;
  const expandedSet = expandedPaths ? new Set(expandedPaths) : null;

  const isExpanded = (path: string, depth: number) => {
    if (expandedSet) return expandedSet.has(path);
    const override = expansion.overrides[path];

    return override ?? depth < expansion.depth;
  };

  const toggle = (path: string, depth: number) => {
    const next = !isExpanded(path, depth);
    // Keep the roving tab stop on something visible when a parent closes.
    if (!next) setFocusedPath((current) => (isInsidePath(current, path) ? path : current));

    if (controlled) {
      const set = new Set(expandedSet);
      if (next) set.add(path);
      else set.delete(path);
      onExpandedChange?.(Array.from(set));

      return;
    }

    setExpansion((s) => ({
      ...s,
      overrides: { ...s.overrides, [path]: next },
    }));
  };

  const expandAll = () => {
    if (controlled) onExpandedChange?.(collectPaths(value));
    else setExpansion({ depth: Infinity, overrides: {} });
  };

  const collapseAll = () => {
    setFocusedPath('$');
    if (controlled) onExpandedChange?.([]);
    else setExpansion({ depth: 0, overrides: {} });
  };

  return { isExpanded, toggle, expandAll, collapseAll };
};

const JsonViewer = ({
  value,
  defaultExpanded = 2,
  expanded,
  onExpandedChange,
  maxStringLength = 80,
  className,
  children,
  ...props
}: JsonViewerProps) => {
  const [focusStore] = React.useState(() => createFocusStore('$'));
  const setFocusedPath = focusStore.set;
  const treeRef = React.useRef<HTMLDivElement | null>(null);
  const { isExpanded, toggle, expandAll, collapseAll } = useExpansion({
    value,
    defaultExpanded,
    expandedPaths: expanded,
    onExpandedChange,
    setFocusedPath,
  });

  const ctx: JsonViewerCtx = {
    value,
    maxStringLength,
    isExpanded,
    toggle,
    expandAll,
    collapseAll,
    setFocusedPath,
    treeRef,
  };

  return (
    <JsonViewerContext.Provider value={ctx}>
      <JsonViewerFocusContext.Provider value={focusStore}>
        <div
          data-slot="json-viewer"
          className={cn(
            'overflow-auto rounded-md border border-border bg-card p-3 font-mono text-xs leading-relaxed text-card-foreground',
            className,
          )}
          {...props}
        >
          {children ?? <JsonViewerTree />}
        </div>
      </JsonViewerFocusContext.Provider>
    </JsonViewerContext.Provider>
  );
};

export {
  JsonViewer,
  JsonViewerTree,
  JsonViewerNode,
  JsonViewerToggle,
  JsonViewerKey,
  JsonViewerValue,
  JsonViewerCopy,
  JsonViewerExpandAll,
  JsonViewerCollapseAll,
  useJsonViewer,
};
