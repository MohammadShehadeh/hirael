'use client';

import * as React from 'react';
import { cva } from 'class-variance-authority';
import { Eye, EyeOff, Lock, LockOpen, Plus, Search, Trash2, Upload } from 'lucide-react';

import { cn } from '@/lib/utils';
import { CopyButton } from '@/registry/hirael/bases/base/components/copy-button';
import { Badge } from '@/registry/hirael/bases/base/ui/badge';
import { Button } from '@/registry/hirael/bases/base/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/registry/hirael/bases/base/ui/dialog';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/registry/hirael/bases/base/ui/empty';
import { Field, FieldError } from '@/registry/hirael/bases/base/ui/field';
import { Input } from '@/registry/hirael/bases/base/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/hirael/bases/base/ui/input-group';
import { Textarea } from '@/registry/hirael/bases/base/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/registry/hirael/bases/base/ui/toggle-group';

export type EnvEnvironment = 'production' | 'preview' | 'development';

export interface EnvVar {
  /** Stable row identity, so per-row UI state (like a revealed secret) stays with its variable. */
  id?: string;
  key: string;
  value: string;
  secret?: boolean;
  environments?: EnvEnvironment[];
}

interface EnvironmentOption {
  id: EnvEnvironment;
  label: string;
}

const ENVIRONMENTS: readonly EnvironmentOption[] = [
  { id: 'production', label: 'Prod' },
  { id: 'preview', label: 'Preview' },
  { id: 'development', label: 'Dev' },
];

const allEnvironments: readonly EnvEnvironment[] = ENVIRONMENTS.map((env) => env.id);

const KEY_PATTERN = /^[A-Z_][A-Z0-9_]*$/;
const SECRET_HINT = /(SECRET|TOKEN|PASSWORD|PRIVATE|API_KEY)/;

const ESCAPES: Record<string, string> = { n: '\n', r: '\r', '"': '"', '\\': '\\' };

// Walks to the first unescaped quote, so a JSON value like "{\"a\":1}" isn't cut off at its first \".
const readDoubleQuoted = (quoted: string) => {
  let out = '';
  for (let i = 1; i < quoted.length; i++) {
    const ch = quoted[i];
    if (ch === '"') break;
    if (ch === '\\' && i + 1 < quoted.length) {
      i += 1;
      const next = quoted[i];
      out += Object.hasOwn(ESCAPES, next) ? ESCAPES[next] : `\\${next}`;
      continue;
    }
    out += ch;
  }

  return out;
};

// Rows without an id still need a stable identity, so unsaved changes are counted per row, not per position.
const generatedIds = new WeakMap<EnvVar, string>();
let lastGeneratedId = 0;
const rowId = (row: EnvVar) => {
  if (row.id) return row.id;
  let id = generatedIds.get(row);
  if (!id) {
    lastGeneratedId += 1;
    id = `env-var-${lastGeneratedId}`;
    generatedIds.set(row, id);
  }

  return id;
};

const sameVar = (a: EnvVar, b: EnvVar) => {
  return (
    a.key === b.key &&
    a.value === b.value &&
    Boolean(a.secret) === Boolean(b.secret) &&
    (a.environments ?? []).join(',') === (b.environments ?? []).join(',')
  );
};

const countChanges = (vars: EnvVar[], baseline: EnvVar[]) => {
  const unmatched = new Map(baseline.map((row) => [rowId(row), row]));
  const unpaired: EnvVar[] = [];
  let changes = 0;
  for (const row of vars) {
    const before = unmatched.get(rowId(row));
    if (!before) {
      unpaired.push(row);
      continue;
    }
    unmatched.delete(rowId(row));
    if (!sameVar(row, before)) changes += 1;
  }
  // A row whose identity was lost (a consumer cloned it) still pairs with its saved version by key.
  for (const row of unpaired) {
    const before = [...unmatched.values()].find((candidate) => candidate.key === row.key);
    if (before) {
      unmatched.delete(rowId(before));
      if (!sameVar(row, before)) changes += 1;
    } else {
      changes += 1;
    }
  }

  return changes + unmatched.size;
};

const parseDotEnv = (text: string): EnvVar[] => {
  const vars: EnvVar[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const match = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_.-]*)\s*=\s*(.*)$/.exec(line);
    if (!match) continue;

    const key = match[1];
    let value = match[2].trim();

    if (value.startsWith('"')) {
      value = readDoubleQuoted(value);
    } else if (value.startsWith("'")) {
      const end = value.indexOf("'", 1);
      value = end === -1 ? value.slice(1) : value.slice(1, end);
    } else {
      const hash = value.indexOf(' #');
      if (hash !== -1) value = value.slice(0, hash).trim();
    }

    vars.push({ key, value });
  }

  return vars;
};

const validateKey = (key: string): string | null => {
  if (!key) return 'Key is required.';
  if (!KEY_PATTERN.test(key)) {
    return 'Use A-Z, 0-9 and underscores. Cannot start with a digit.';
  }

  return null;
};

const validateVars = (vars: EnvVar[]): Record<number, string> => {
  const errors: Record<number, string> = {};
  const seen = new Map<string, number>();

  vars.forEach((row, index) => {
    const message = validateKey(row.key);
    if (message) {
      errors[index] = message;

      return;
    }

    const firstIndex = seen.get(row.key);
    if (firstIndex !== undefined) {
      errors[index] = `Duplicate of row ${firstIndex + 1}.`;
    } else {
      seen.set(row.key, index);
    }
  });

  return errors;
};

/** Indexes of the rows a search matches. A secret's value is never searched. */
const searchVars = (vars: EnvVar[], query: string): number[] => {
  const needle = query.trim().toLowerCase();

  return vars
    .map((row, index) => ({ row, index }))
    .filter(
      ({ row }) =>
        !needle || row.key.toLowerCase().includes(needle) || (!row.secret && row.value.toLowerCase().includes(needle)),
    )
    .map(({ index }) => index);
};

/** Adds each incoming variable, or updates the row that already holds its key. */
const mergeVars = (vars: EnvVar[], incoming: EnvVar[]): EnvVar[] => {
  const next = [...vars];

  for (const item of incoming) {
    const existingIndex = next.findIndex((row) => row.key === item.key);
    if (existingIndex === -1) {
      next.push({ ...item, id: rowId(item) });
    } else {
      next[existingIndex] = { ...next[existingIndex], ...item, id: rowId(next[existingIndex]) };
    }
  }

  return next;
};

const withImportDefaults = (parsed: EnvVar[]): EnvVar[] => {
  return parsed.map((row) => ({ ...row, secret: SECRET_HINT.test(row.key), environments: [...allEnvironments] }));
};

interface EnvEditorContextValue {
  vars: EnvVar[];
  visible: number[];
  query: string;
  setQuery: (query: string) => void;
  errors: Record<number, string>;
  hasErrors: boolean;
  dirtyCount: number;
  adding: boolean;
  setAdding: (adding: boolean) => void;
  update: (index: number, patch: Partial<EnvVar>) => void;
  remove: (index: number) => void;
  add: (vars: EnvVar | EnvVar[]) => void;
  save: () => void;
  discard: () => void;
}

const EnvEditorContext = React.createContext<EnvEditorContextValue | null>(null);

const useEnvEditor = () => {
  const ctx = React.useContext(EnvEditorContext);
  if (!ctx) {
    throw new Error('EnvEditor parts must be used within <EnvEditor>');
  }

  return ctx;
};

interface EnvEditorContextOptions {
  vars: EnvVar[];
  setVars: (vars: EnvVar[]) => void;
  onSave?: (vars: EnvVar[]) => void;
  onDiscard?: () => void;
}

const useEnvEditorContextValue = ({
  vars,
  setVars,
  onSave,
  onDiscard,
}: EnvEditorContextOptions): EnvEditorContextValue => {
  const [baseline, setBaseline] = React.useState<EnvVar[]>(vars);
  const [query, setQuery] = React.useState('');
  const [adding, setAdding] = React.useState(false);

  const update = (index: number, patch: Partial<EnvVar>) => {
    setVars(vars.map((v, i) => (i === index ? { ...v, ...patch, id: rowId(v) } : v)));
  };

  const remove = (index: number) => {
    setVars(vars.filter((_, i) => i !== index));
  };

  const add = (incoming: EnvVar | EnvVar[]) => {
    setVars(mergeVars(vars, Array.isArray(incoming) ? incoming : [incoming]));
  };

  const save = () => {
    setBaseline(vars);
    onSave?.(vars);
  };

  const discard = () => {
    setVars(baseline);
    setAdding(false);
    onDiscard?.();
  };

  const errors = validateVars(vars);

  return {
    vars,
    visible: searchVars(vars, query),
    query,
    setQuery,
    errors,
    hasErrors: Object.keys(errors).length > 0,
    dirtyCount: countChanges(vars, baseline),
    adding,
    setAdding,
    update,
    remove,
    add,
    save,
    discard,
  };
};

interface EnvEditorProps extends Omit<React.ComponentProps<'div'>, 'defaultValue'> {
  value?: EnvVar[];
  defaultValue?: EnvVar[];
  onValueChange?: (vars: EnvVar[]) => void;
  /** Called with the full list when Save is pressed. */
  onSave?: (vars: EnvVar[]) => void;
  onDiscard?: () => void;
}

const EnvEditor = ({
  value: valueProp,
  defaultValue,
  onValueChange,
  onSave,
  onDiscard,
  className,
  children,
  ...props
}: EnvEditorProps) => {
  const isControlled = valueProp !== undefined;
  const [valueState, setValueState] = React.useState<EnvVar[]>(() => defaultValue ?? []);
  const vars = isControlled ? valueProp : valueState;

  const setVars = (next: EnvVar[]) => {
    if (!isControlled) setValueState(next);
    onValueChange?.(next);
  };

  const contextValue = useEnvEditorContextValue({ vars, setVars, onSave, onDiscard });

  return (
    <EnvEditorContext.Provider value={contextValue}>
      <div
        data-slot="env-editor"
        className={cn(
          'flex flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </EnvEditorContext.Provider>
  );
};

type EnvEditorImportProps = React.ComponentProps<typeof Button>;

const EnvEditorImport = ({ className, children = 'Import .env', ...props }: EnvEditorImportProps) => {
  const { add } = useEnvEditor();
  const [isOpen, setIsOpen] = React.useState(false);
  const [text, setText] = React.useState('');

  const parsed = parseDotEnv(text);

  const handleSubmit = () => {
    add(withImportDefaults(parsed));
    setText('');
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-slot="env-editor-import"
            className={className}
            {...props}
          />
        }
      >
        <Upload aria-hidden />
        {children}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Import from .env</DialogTitle>
          <DialogDescription>
            Paste the file contents. Comments and blank lines are ignored; existing keys are updated in place.
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
          aria-label=".env contents"
          placeholder={'DATABASE_URL="postgres://..."\n# comments are fine\nLOG_LEVEL=debug'}
          className="min-h-40"
        />
        <DialogFooter className="sm:items-center sm:justify-between">
          <span className="text-[11px] text-muted-foreground tabular-nums">
            {parsed.length} {parsed.length === 1 ? 'variable' : 'variables'} found
          </span>
          <Button type="button" size="sm" disabled={parsed.length === 0} onClick={handleSubmit}>
            Import {parsed.length > 0 ? parsed.length : ''}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

interface EnvEditorHeaderProps extends Omit<React.ComponentProps<'div'>, 'title'> {
  title?: React.ReactNode;
  /** Set to false to hide the search box. */
  searchable?: boolean;
}

const EnvEditorHeader = ({
  title = 'Environment variables',
  searchable = true,
  className,
  children,
  ...props
}: EnvEditorHeaderProps) => {
  const { vars, query, setQuery, setAdding } = useEnvEditor();

  return (
    <div
      data-slot="env-editor-header"
      className={cn(
        'flex flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-medium text-foreground">{title}</h3>
        <Badge variant="outline" aria-label={`${vars.length} variables`}>
          {vars.length}
        </Badge>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {searchable ? (
          <InputGroup className="h-8 w-44">
            <InputGroupAddon align="inline-start">
              <Search className="size-3.5" aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search keys"
              aria-label="Search variables"
            />
          </InputGroup>
        ) : null}
        <EnvEditorImport />
        <Button type="button" size="sm" data-slot="env-editor-add-trigger" onClick={() => setAdding(true)}>
          <Plus aria-hidden />
          Add variable
        </Button>
        {children}
      </div>
    </div>
  );
};

const ROW_GRID = 'md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto_auto] md:items-start md:gap-3';
const ICON_BUTTON = 'size-7 [&_svg]:size-3.5';

interface EnvironmentChipsProps {
  value: EnvEnvironment[];
  onChange: (next: EnvEnvironment[]) => void;
  label: string;
}

const EnvironmentChips = ({ value, onChange, label }: EnvironmentChipsProps) => {
  return (
    <ToggleGroup
      multiple
      variant="outline"
      size="sm"
      spacing={1}
      aria-label={label}
      data-slot="env-editor-environments"
      value={value}
      onValueChange={(next) => onChange(allEnvironments.filter((env) => next.includes(env)))}
    >
      {ENVIRONMENTS.map((env) => (
        <ToggleGroupItem key={env.id} value={env.id}>
          {env.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
};

interface SecretToggleProps {
  isSecret: boolean;
  onToggle: () => void;
}

const SecretToggle = ({ isSecret, onToggle }: SecretToggleProps) => {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={isSecret ? 'Mark as plain text' : 'Mark as secret'}
      aria-pressed={isSecret}
      onClick={onToggle}
      className={ICON_BUTTON}
    >
      {isSecret ? <Lock /> : <LockOpen />}
    </Button>
  );
};

interface KeyCellProps {
  value: string;
  error?: string;
  onValueChange: (key: string) => void;
}

const KeyCell = ({ value, error, onValueChange }: KeyCellProps) => {
  const errorId = React.useId();

  return (
    <Field role="cell" className="gap-1" data-invalid={error ? true : undefined}>
      <Input
        value={value}
        onChange={(event) => onValueChange(event.target.value.toUpperCase())}
        aria-label="Key"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        spellCheck={false}
        autoCapitalize="characters"
        className="h-8"
      />
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  );
};

interface SecretValueCellProps {
  value: string;
  isSecret: boolean;
  isRevealed: boolean;
  onValueChange: (value: string) => void;
  onRevealToggle: () => void;
  onSecretToggle: () => void;
}

const SecretValueCell = ({
  value,
  isSecret,
  isRevealed,
  onValueChange,
  onRevealToggle,
  onSecretToggle,
}: SecretValueCellProps) => {
  return (
    <div role="cell" className="flex items-center gap-1">
      <Input
        type={isSecret && !isRevealed ? 'password' : 'text'}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        aria-label="Value"
        spellCheck={false}
        autoComplete="off"
        className="h-8"
      />
      {isSecret ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={isRevealed ? 'Hide value' : 'Reveal value'}
          aria-pressed={isRevealed}
          onClick={onRevealToggle}
          className={ICON_BUTTON}
        >
          {isRevealed ? <EyeOff /> : <Eye />}
        </Button>
      ) : null}
      <CopyButton value={value} size="sm" />
      <SecretToggle isSecret={isSecret} onToggle={onSecretToggle} />
    </div>
  );
};

interface EnvEditorRowProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  index: number;
}

const EnvEditorRow = ({ index, className, ...props }: EnvEditorRowProps) => {
  const { vars, errors, update, remove } = useEnvEditor();
  const [isRevealed, setIsRevealed] = React.useState(false);
  const item = vars[index];
  if (!item) return null;

  const isSecret = Boolean(item.secret);

  const handleSecretToggle = () => {
    update(index, { secret: !isSecret });
    setIsRevealed(false);
  };

  return (
    <div
      role="row"
      data-slot="env-editor-row"
      data-secret={isSecret ? '' : undefined}
      className={cn('flex flex-col gap-2 border-b border-border px-4 py-3 last:border-b-0', ROW_GRID, className)}
      {...props}
    >
      <KeyCell value={item.key} error={errors[index]} onValueChange={(key) => update(index, { key })} />

      <SecretValueCell
        value={item.value}
        isSecret={isSecret}
        isRevealed={isRevealed}
        onValueChange={(value) => update(index, { value })}
        onRevealToggle={() => setIsRevealed((current) => !current)}
        onSecretToggle={handleSecretToggle}
      />

      <div role="cell" className="flex items-center md:h-8">
        <EnvironmentChips
          label={`Environments for ${item.key || 'variable'}`}
          value={item.environments ?? []}
          onChange={(environments) => update(index, { environments })}
        />
      </div>

      <div role="cell" className="flex items-center justify-end md:h-8">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Delete ${item.key || 'variable'}`}
          onClick={() => remove(index)}
          className={ICON_BUTTON}
        >
          <Trash2 />
        </Button>
      </div>
    </div>
  );
};

interface NewKeyFieldProps {
  value: string;
  /** The message to show, or `null` while the key is valid or still untouched. */
  error: string | null;
  onValueChange: (key: string) => void;
  onBlur: () => void;
}

const NewKeyField = ({ value, error, onValueChange, onBlur }: NewKeyFieldProps) => {
  const errorId = React.useId();

  return (
    <Field className="gap-1" data-invalid={error ? true : undefined}>
      <Input
        autoFocus
        value={value}
        onChange={(event) => onValueChange(event.target.value.toUpperCase())}
        onBlur={onBlur}
        placeholder="NEW_KEY"
        aria-label="New key"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        spellCheck={false}
        className="h-8"
      />
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  );
};

interface NewValueFieldProps {
  value: string;
  isSecret: boolean;
  onValueChange: (value: string) => void;
  onSecretToggle: () => void;
}

const NewValueField = ({ value, isSecret, onValueChange, onSecretToggle }: NewValueFieldProps) => {
  return (
    <div className="flex items-center gap-1">
      <Input
        type={isSecret ? 'password' : 'text'}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        placeholder="value"
        aria-label="New value"
        spellCheck={false}
        autoComplete="off"
        className="h-8"
      />
      <SecretToggle isSecret={isSecret} onToggle={onSecretToggle} />
    </div>
  );
};

interface AddFormActionsProps {
  onCancel: () => void;
}

const AddFormActions = ({ onCancel }: AddFormActionsProps) => {
  return (
    <div className="flex items-center justify-end gap-1 md:h-8">
      <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" size="sm">
        Add
      </Button>
    </div>
  );
};

type EnvEditorAddProps = Omit<React.ComponentProps<'form'>, 'onSubmit'>;

const EnvEditorAdd = ({ className, ...props }: EnvEditorAddProps) => {
  const { vars, add, adding, setAdding } = useEnvEditor();
  const [key, setKey] = React.useState('');
  const [value, setValue] = React.useState('');
  const [isSecret, setIsSecret] = React.useState(false);
  const [environments, setEnvironments] = React.useState<EnvEnvironment[]>([...allEnvironments]);
  const [isTouched, setIsTouched] = React.useState(false);

  if (!adding) return null;

  const keyError = validateKey(key) ?? (vars.some((v) => v.key === key) ? 'That key already exists.' : null);
  const shownKeyError = isTouched ? keyError : null;

  const handleReset = () => {
    setKey('');
    setValue('');
    setIsSecret(false);
    setIsTouched(false);
    setAdding(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsTouched(true);
    if (keyError) return;

    add({ key, value, secret: isSecret, environments });
    handleReset();
  };

  return (
    <form
      data-slot="env-editor-add"
      onSubmit={handleSubmit}
      onKeyDown={(event) => {
        if (event.key === 'Escape') handleReset();
      }}
      className={cn(
        'flex animate-in flex-col gap-2 border-t border-border bg-muted/40 px-4 py-3 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both fade-in slide-in-from-bottom-1 motion-reduce:animate-none',
        ROW_GRID,
        className,
      )}
      {...props}
    >
      <NewKeyField value={key} error={shownKeyError} onValueChange={setKey} onBlur={() => setIsTouched(true)} />
      <NewValueField
        value={value}
        isSecret={isSecret}
        onValueChange={setValue}
        onSecretToggle={() => setIsSecret((current) => !current)}
      />
      <div className="flex items-center md:h-8">
        <EnvironmentChips label="Environments for the new variable" value={environments} onChange={setEnvironments} />
      </div>
      <AddFormActions onCancel={handleReset} />
    </form>
  );
};

type EnvEditorEmptyProps = React.ComponentProps<typeof Empty>;

const EnvEditorEmpty = ({ className, ...props }: EnvEditorEmptyProps) => {
  return (
    <Empty
      data-slot="env-editor-empty"
      className={cn(
        'animate-in duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both fade-in slide-in-from-bottom-1 motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  );
};

type EnvEditorTableProps = React.ComponentProps<'div'>;

const EnvEditorTable = ({ className, children, ...props }: EnvEditorTableProps) => {
  const { vars, visible, query } = useEnvEditor();

  return (
    <div
      data-slot="env-editor-table"
      role="table"
      aria-label="Environment variables"
      className={cn('flex flex-col', className)}
      {...props}
    >
      <div
        role="row"
        className={cn('hidden border-b border-border px-4 py-2 text-xs text-muted-foreground uppercase', ROW_GRID)}
      >
        <span role="columnheader">Key</span>
        <span role="columnheader">Value</span>
        <span role="columnheader">Environments</span>
        <span role="columnheader" className="sr-only">
          Actions
        </span>
      </div>
      {children ??
        (visible.length === 0 ? (
          <EnvEditorEmpty>
            <EmptyHeader>
              <EmptyTitle>{vars.length === 0 ? 'No variables yet' : 'No matches'}</EmptyTitle>
              <EmptyDescription>
                {vars.length === 0 ? 'Add one or import a .env file.' : `Nothing matches "${query}".`}
              </EmptyDescription>
            </EmptyHeader>
          </EnvEditorEmpty>
        ) : (
          visible.map((index) => <EnvEditorRow key={vars[index].id ?? `index-${index}`} index={index} />)
        ))}
    </div>
  );
};

type SaveStatus = 'invalid' | 'dirty' | 'saved';

const saveStatus = (hasErrors: boolean, dirtyCount: number): SaveStatus => {
  if (hasErrors) return 'invalid';
  if (dirtyCount > 0) return 'dirty';

  return 'saved';
};

const saveStatusVariants = cva(
  'animate-in text-[11px] tabular-nums duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both fade-in slide-in-from-bottom-1 motion-reduce:animate-none',
  {
    variants: {
      status: {
        invalid: 'text-destructive',
        dirty: 'text-foreground',
        saved: 'text-muted-foreground',
      },
    },
  },
);

const saveStatusText = (status: SaveStatus, dirtyCount: number) => {
  if (status === 'invalid') return 'Fix the highlighted keys to save.';
  if (status === 'dirty') return `${dirtyCount} unsaved ${dirtyCount === 1 ? 'change' : 'changes'}`;

  return 'All changes saved';
};

type EnvEditorFooterProps = React.ComponentProps<'div'>;

const EnvEditorFooter = ({ className, children, ...props }: EnvEditorFooterProps) => {
  const { dirtyCount, hasErrors, save, discard } = useEnvEditor();
  const dirty = dirtyCount > 0;
  const status = saveStatus(hasErrors, dirtyCount);

  return (
    <div
      data-slot="env-editor-footer"
      className={cn('flex items-center justify-between gap-3 border-t border-border bg-muted/40 px-4 py-3', className)}
      {...props}
    >
      <span key={status} aria-live="polite" className={saveStatusVariants({ status })}>
        {saveStatusText(status, dirtyCount)}
      </span>
      <div className="flex items-center gap-2">
        {children}
        <Button type="button" variant="ghost" size="sm" disabled={!dirty} onClick={discard}>
          Discard
        </Button>
        <Button type="button" size="sm" disabled={!dirty || hasErrors} onClick={save}>
          Save
        </Button>
      </div>
    </div>
  );
};

const SAMPLE: EnvVar[] = [
  {
    id: 'database-url',
    key: 'DATABASE_URL',
    value: 'postgres://hirael:s3cr3t@db.hirael.internal:5432/hirael',
    secret: true,
    environments: ['production'],
  },
  {
    id: 'redis-url',
    key: 'REDIS_URL',
    value: 'redis://cache.hirael.internal:6379/0',
    environments: ['production', 'preview'],
  },
  {
    id: 'payments-secret-key',
    key: 'PAYMENTS_SECRET_KEY',
    value: 'pay_8Nx2QfR7ZmY0pL9wVtHc51K',
    secret: true,
    environments: ['production'],
  },
  {
    id: 'next-public-app-url',
    key: 'NEXT_PUBLIC_APP_URL',
    value: 'https://app.hirael.com',
    environments: ['production', 'preview', 'development'],
  },
  {
    id: 'log-level',
    key: 'LOG_LEVEL',
    value: 'info',
    environments: ['production', 'preview', 'development'],
  },
  {
    id: 'session-secret',
    key: 'SESSION_SECRET',
    value: 'b7f2e9c4a1d84f6e9a0c3b5d7e1f2a4c',
    secret: true,
    environments: ['production', 'preview', 'development'],
  },
];

const EnvEditorBlock = () => {
  const [vars, setVars] = React.useState<EnvVar[]>(SAMPLE);

  return (
    <section data-slot="env-editor-block" className="flex w-full justify-center bg-background p-6 sm:p-10">
      <EnvEditor
        value={vars}
        onValueChange={setVars}
        className="w-full max-w-4xl animate-in duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both fade-in slide-in-from-bottom-2 motion-reduce:animate-none"
      >
        <EnvEditorHeader />
        <EnvEditorTable />
        <EnvEditorAdd />
        <EnvEditorFooter />
      </EnvEditor>
    </section>
  );
};

export {
  EnvEditor,
  EnvEditorHeader,
  EnvEditorImport,
  EnvEditorTable,
  EnvEditorRow,
  EnvEditorAdd,
  EnvEditorEmpty,
  EnvEditorFooter,
  useEnvEditor,
  parseDotEnv,
};

export default EnvEditorBlock;
