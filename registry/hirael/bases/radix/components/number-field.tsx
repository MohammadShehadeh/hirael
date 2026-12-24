'use client';

import * as React from 'react';
import { flushSync } from 'react-dom';
import { NumberFormatter, NumberParser } from '@internationalized/number';
import { ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react';

import { cn } from '@/lib/utils';
import { composeRefs } from '@/registry/hirael/lib/compose-refs';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/registry/hirael/bases/radix/ui/input-group';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

const HOLD_DELAY = 400;
const HOLD_INTERVAL = 120;
const HOLD_MIN_INTERVAL = 30;
const HOLD_ACCELERATION = 0.85;

const countDecimals = (n: number): number => {
  if (!Number.isFinite(n)) return 0;
  const [mantissa, exponent] = String(n).split('e-');
  const fraction = mantissa.split('.')[1]?.length ?? 0;

  return fraction + (exponent ? Number(exponent) : 0);
};

const roundTo = (n: number, digits: number): number => {
  const d = Math.min(20, Math.max(0, digits));
  const text = String(Math.abs(n));
  if (text.includes('e')) return Number(n.toFixed(d));
  // Shifting through the string form rounds 2.255 up; toFixed sees 2.25499... and rounds down.
  const shifted = Math.round(Number(`${text}e${d}`));

  return Math.sign(n) * Number(`${shifted}e-${d}`);
};

const resolveFormatOptions = (
  formatOptions: Intl.NumberFormatOptions | undefined,
  precision: number | undefined,
  step: number,
  largeStep: number,
): Intl.NumberFormatOptions => {
  // Copied: the parser fills in fraction digits on the object it is given.
  if (formatOptions) return { ...formatOptions };
  if (precision !== undefined) return { minimumFractionDigits: precision, maximumFractionDigits: precision };

  return { maximumFractionDigits: Math.max(3, countDecimals(step), countDecimals(largeStep)) };
};

const formatNumber = (formatter: NumberFormatter, value: number | null) =>
  value === null || Number.isNaN(value) ? '' : formatter.format(value);

/** `null` for an emptied field, `NaN` for text that is not a number. */
const parseDraft = (parser: NumberParser, text: string): number | null => {
  const parsed = parser.parse(text);
  if (!Number.isNaN(parsed)) return parsed;

  // A lone "$" means the field was cleared. A minimum of 0 rejects a lone "-", so it reverts instead.
  return parser.isValidPartialNumber(text, 0) ? null : parsed;
};

const maxFractionDigits = (formatter: NumberFormatter) => {
  const resolved = formatter.resolvedOptions();

  // A percent is stored as a fraction, so 12.5% needs three decimals.
  return (resolved.maximumFractionDigits ?? 3) + (resolved.style === 'percent' ? 2 : 0);
};

type StepDirection = 1 | -1;

type Bound = 'min' | 'max';

const clampToRange = (n: number, min: number | undefined, max: number | undefined, fractionDigits: number) => {
  const rounded = roundTo(n, fractionDigits);
  if (max !== undefined && rounded > max) return max;
  if (min !== undefined && rounded < min) return min;

  return rounded;
};

/** The value one step away from `base`, before clamping. */
const nextStepValue = (
  base: number,
  direction: StepDirection,
  amount: number,
  step: number,
  min: number | undefined,
) => {
  const next = base + direction * amount;
  if (amount !== step) return next;

  const origin = min ?? 0;
  const position = (base - origin) / step;
  const isOffGrid = Math.abs(position - Math.round(position)) > 1e-9;
  if (!isOffGrid) return next;

  // Off-grid values snap to the neighbouring multiple instead of keeping their offset.
  return origin + (direction > 0 ? Math.ceil(position) : Math.floor(position)) * step;
};

interface NumberFieldContextValue {
  inputId: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
  value: number | null;
  inputValue: string;
  setInputValue: (next: string) => void;
  /** The committed value as displayed, or an empty string. */
  valueText: string;
  isPartial: (text: string) => boolean;
  fractionDigits: number;
  min?: number;
  max?: number;
  step: number;
  largeStep: number;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  isInteractive: boolean;
  allowWheel: boolean;
  canIncrement: boolean;
  canDecrement: boolean;
  commit: () => void;
  revert: () => boolean;
  /** Returns the new value, or `null` when nothing changed. `from` overrides the current value. */
  stepBy: (direction: StepDirection, amount?: number, from?: number) => number | null;
  setToBound: (bound: Bound) => boolean;
}

const NumberFieldContext = React.createContext<NumberFieldContextValue | null>(null);

const useNumberField = () => {
  const ctx = React.useContext(NumberFieldContext);
  if (!ctx) {
    throw new Error('NumberField compound parts must be used inside <NumberField>');
  }

  return ctx;
};

const NumberFieldStepperContext = React.createContext(false);

interface NumberDraftOptions {
  value: number | null;
  setValue: (next: number | null) => void;
  formatter: NumberFormatter;
  parser: NumberParser;
  /** Changes whenever the locale or the format options do. */
  formatKey: string;
  clamp: (n: number) => number;
}

/** The text being edited, and how it becomes the committed value. */
const useNumberDraft = ({ value, setValue, formatter, parser, formatKey, clamp }: NumberDraftOptions) => {
  const valueText = formatNumber(formatter, value);
  const [inputValue, setInputValue] = React.useState(valueText);

  // Reformat on an outside value change or new format, but leave the user's draft alone otherwise.
  const [synced, setSynced] = React.useState({ value, formatKey });
  if (!Object.is(synced.value, value) || synced.formatKey !== formatKey) {
    setSynced({ value, formatKey });
    setInputValue(valueText);
  }

  const setCommittedValue = (next: number | null) => {
    setInputValue(formatNumber(formatter, next));
    if (Object.is(next, value)) return;
    setValue(next);
  };

  const commit = () => {
    const parsed = parseDraft(parser, inputValue);
    if (parsed !== null && Number.isNaN(parsed)) {
      setInputValue(valueText);

      return;
    }
    setCommittedValue(parsed === null ? null : clamp(parsed));
  };

  const revert = () => {
    if (inputValue === valueText) return false;
    setInputValue(valueText);

    return true;
  };

  return { inputValue, setInputValue, valueText, setCommittedValue, commit, revert };
};

interface NumberSteppingOptions extends Pick<
  NumberFieldContextValue,
  'value' | 'min' | 'max' | 'step' | 'isInteractive'
> {
  draft: Pick<ReturnType<typeof useNumberDraft>, 'inputValue' | 'setCommittedValue'>;
  parser: NumberParser;
  clamp: (n: number) => number;
}

const useNumberStepping = ({ value, draft, parser, clamp, min, max, step, isInteractive }: NumberSteppingOptions) => {
  const stepBy = (direction: StepDirection, amount = step, from?: number) => {
    if (!isInteractive) return null;
    const typed = parseDraft(parser, draft.inputValue);
    const base = from ?? (typed === null || Number.isNaN(typed) ? value : typed);
    if (base === null) {
      const start = clamp(direction > 0 ? (min ?? 0) : (max ?? 0));
      draft.setCommittedValue(start);

      return start;
    }

    const clamped = clamp(nextStepValue(base, direction, amount, step, min));
    draft.setCommittedValue(clamped);

    return clamped === base ? null : clamped;
  };

  const setToBound = (bound: Bound) => {
    const target = bound === 'min' ? min : max;
    if (target === undefined || !isInteractive) return false;
    draft.setCommittedValue(target);

    return true;
  };

  return { stepBy, setToBound };
};

export interface NumberFieldProps extends Omit<
  React.ComponentProps<'div'>,
  'id' | 'defaultValue' | 'onChange' | 'children'
> {
  /** Id for the input, so a `<label htmlFor>` can point at it. */
  id?: string;
  /** The committed number, or `null` while empty. */
  value?: number | null;
  /** Starting value when uncontrolled. */
  defaultValue?: number | null;
  /** Fires on commit (blur, Enter, a step), not on every keystroke. */
  onValueChange?: (value: number | null) => void;
  /** Lowest allowed value. Home jumps here. */
  min?: number;
  /** Highest allowed value. End jumps here. */
  max?: number;
  /** Amount for the arrow keys and the buttons. Steps snap to multiples of it from `min` (or 0). */
  step?: number;
  /** Amount for Shift+Arrow and Page Up/Down. Defaults to ten steps. */
  largeStep?: number;
  /** Fixed number of decimals. Ignored when `formatOptions` is set. */
  precision?: number;
  /** `Intl.NumberFormat` options for display and parsing, e.g. `{ style: 'currency', currency: 'USD' }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Locale for formatting and parsing. */
  locale?: string;
  /** Step with the mouse wheel while the input is focused. */
  allowWheel?: boolean;
  /** Blocks typing and stepping, and leaves the value out of form submission. */
  disabled?: boolean;
  /** Shows the value but blocks typing and stepping. */
  readOnly?: boolean;
  /** Marks the input as required for native form validation. */
  required?: boolean;
  /** Submits the raw number (no symbol or grouping) under this name. */
  name?: string;
  children?: React.ReactNode;
}

const NumberField = ({
  id,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  step = 1,
  largeStep: largeStepProp,
  precision,
  formatOptions,
  locale = 'en-US',
  allowWheel = false,
  disabled,
  readOnly,
  required,
  name,
  className,
  children,
  ...props
}: NumberFieldProps) => {
  const reactId = React.useId();
  const inputId = id ?? reactId;
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const largeStep = largeStepProp ?? step * 10;

  const [value, setValue] = useControllableState<number | null>({
    prop: valueProp,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const options = resolveFormatOptions(formatOptions, precision, step, largeStep);
  const formatKey = `${locale}:${JSON.stringify(options)}`;
  const formatter = new NumberFormatter(locale, options);
  const parser = new NumberParser(locale, options);
  const fractionDigits = maxFractionDigits(formatter);
  const clamp = (n: number) => clampToRange(n, min, max, fractionDigits);

  const draft = useNumberDraft({ value, setValue, formatter, parser, formatKey, clamp });
  const isInteractive = !disabled && !readOnly;
  const { stepBy, setToBound } = useNumberStepping({ value, draft, parser, clamp, min, max, step, isInteractive });

  const canIncrement = isInteractive && (max === undefined || value === null || value < max);
  const canDecrement = isInteractive && (min === undefined || value === null || value > min);

  const ctx: NumberFieldContextValue = {
    inputId,
    inputRef,
    value,
    inputValue: draft.inputValue,
    setInputValue: draft.setInputValue,
    valueText: draft.valueText,
    isPartial: (text) => parser.isValidPartialNumber(text, min, max),
    fractionDigits,
    min,
    max,
    step,
    largeStep,
    disabled,
    readOnly,
    required,
    isInteractive,
    allowWheel,
    canIncrement,
    canDecrement,
    commit: draft.commit,
    revert: draft.revert,
    stepBy,
    setToBound,
  };

  return (
    <NumberFieldContext.Provider value={ctx}>
      <div
        data-slot="number-field"
        data-disabled={disabled || undefined}
        data-readonly={readOnly || undefined}
        className={cn('w-full', className)}
        {...props}
      >
        {children}
        {name && <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />}
      </div>
    </NumberFieldContext.Provider>
  );
};

type NumberFieldGroupProps = React.ComponentProps<typeof InputGroup>;

const NumberFieldGroup = ({ className, ...props }: NumberFieldGroupProps) => {
  const ctx = useNumberField();

  return (
    <InputGroup
      data-slot="number-field-group"
      data-disabled={ctx.disabled ? 'true' : undefined}
      className={className}
      {...props}
    />
  );
};

const useWheelStep = (
  inputRef: NumberFieldContextValue['inputRef'],
  isEnabled: boolean,
  stepBy: NumberFieldContextValue['stepBy'],
) => {
  const stepRef = React.useRef(stepBy);
  React.useEffect(() => {
    stepRef.current = stepBy;
  });

  React.useEffect(() => {
    const input = inputRef.current;
    if (!input || !isEnabled) return;
    // React's onWheel is passive, so the page would scroll along with the value.
    const handleWheel = (e: WheelEvent) => {
      if (document.activeElement !== input || e.ctrlKey || e.deltaY === 0) return;
      e.preventDefault();
      stepRef.current(e.deltaY < 0 ? 1 : -1);
    };
    input.addEventListener('wheel', handleWheel, { passive: false });

    return () => input.removeEventListener('wheel', handleWheel);
  }, [inputRef, isEnabled]);
};

/** Runs the command a key stands for. True means the browser's own handling of that key must be cancelled. */
const applySpinKey = (e: React.KeyboardEvent<HTMLInputElement>, field: NumberFieldContextValue): boolean => {
  switch (e.key) {
    case 'ArrowUp':
    case 'ArrowDown':
      field.stepBy(e.key === 'ArrowUp' ? 1 : -1, e.shiftKey ? field.largeStep : field.step);

      return true;
    case 'PageUp':
    case 'PageDown':
      field.stepBy(e.key === 'PageUp' ? 1 : -1, field.largeStep);

      return true;
    case 'Home':
      return field.setToBound('min');
    case 'End':
      return field.setToBound('max');
    case 'Escape':
      return field.revert();
    case 'Enter':
      // Flush so an implicit form submit on this Enter reads the committed value.
      if (!field.readOnly) flushSync(field.commit);

      return false;
    default:
      return false;
  }
};

const resolveInputMode = (min: number | undefined, fractionDigits: number) => {
  // iOS numeric keypads have no minus key, so fall back to text when negatives are allowed.
  const isNeverNegative = min !== undefined && min >= 0;
  if (!isNeverNegative) return 'text';

  return fractionDigits > 0 ? 'decimal' : 'numeric';
};

type NumberFieldInputProps = Omit<
  React.ComponentProps<'input'>,
  'id' | 'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'name'
>;

const NumberFieldInput = ({
  className,
  onChange,
  onBlur,
  onKeyDown,
  ref,
  inputMode,
  ...props
}: NumberFieldInputProps) => {
  const ctx = useNumberField();
  const composedRef = composeRefs(ctx.inputRef, ref);
  useWheelStep(ctx.inputRef, ctx.allowWheel && ctx.isInteractive, ctx.stepBy);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.nativeEvent.isComposing) return;
    if (applySpinKey(e, ctx)) e.preventDefault();
  };

  return (
    <InputGroupInput
      ref={composedRef}
      id={ctx.inputId}
      role="spinbutton"
      inputMode={inputMode ?? resolveInputMode(ctx.min, ctx.fractionDigits)}
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      value={ctx.inputValue}
      disabled={ctx.disabled}
      readOnly={ctx.readOnly}
      required={ctx.required}
      aria-valuenow={ctx.value ?? undefined}
      aria-valuemin={ctx.min}
      aria-valuemax={ctx.max}
      aria-valuetext={ctx.valueText || undefined}
      className={cn(
        'text-center tabular-nums group-has-[[data-slot=number-field-stepper]]/input-group:text-start',
        className,
      )}
      onChange={(e) => {
        onChange?.(e);
        if (e.defaultPrevented) return;
        if (ctx.isPartial(e.target.value)) ctx.setInputValue(e.target.value);
      }}
      onBlur={(e) => {
        onBlur?.(e);
        if (e.defaultPrevented || ctx.readOnly) return;
        ctx.commit();
      }}
      onKeyDown={handleKeyDown}
      {...props}
    />
  );
};

// Each tick steps from the previous tick's result, not from state, so a hold keeps counting even
// when renders lag behind the timer.
const useHoldRepeat = (action: (from: number | undefined) => number | null) => {
  const actionRef = React.useRef(action);
  React.useEffect(() => {
    actionRef.current = action;
  });

  const stopRef = React.useRef<(() => void) | null>(null);
  const stop = () => {
    stopRef.current?.();
    stopRef.current = null;
  };
  React.useEffect(() => () => stopRef.current?.(), []);

  const start = () => {
    stop();
    const first = actionRef.current(undefined);
    if (first === null) return;

    let last = first;
    let interval = HOLD_INTERVAL;
    let timer: number;
    const tick = () => {
      const next = actionRef.current(last);
      if (next === null) return stop();
      last = next;
      interval = Math.max(HOLD_MIN_INTERVAL, interval * HOLD_ACCELERATION);
      timer = window.setTimeout(tick, interval);
    };
    timer = window.setTimeout(tick, HOLD_DELAY);
    // Listen on window: a button that hits its bound turns disabled and never sees the pointerup.
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    window.addEventListener('blur', stop);
    stopRef.current = () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      window.removeEventListener('blur', stop);
    };
  };

  return { start, stop };
};

const STACKED_ICONS = { increment: ChevronUp, decrement: ChevronDown };
const INLINE_ICONS = { increment: Plus, decrement: Minus };

interface NumberFieldStepButtonProps extends Omit<
  React.ComponentProps<typeof InputGroupButton>,
  'size' | 'variant' | 'type'
> {
  direction: StepDirection;
}

const NumberFieldStepButton = ({
  direction,
  className,
  children,
  disabled,
  onPointerDown,
  onPointerLeave,
  onClick,
  onContextMenu,
  ...props
}: NumberFieldStepButtonProps) => {
  const ctx = useNumberField();
  const stacked = React.useContext(NumberFieldStepperContext);
  const increment = direction > 0;
  const isDisabled = disabled || (increment ? !ctx.canIncrement : !ctx.canDecrement);
  const { start, stop } = useHoldRepeat((from) => ctx.stepBy(direction, ctx.step, from));
  const icons = stacked ? STACKED_ICONS : INLINE_ICONS;
  const Icon = increment ? icons.increment : icons.decrement;

  const button = (
    <InputGroupButton
      type="button"
      variant="ghost"
      size={stacked ? 'xs' : 'icon-xs'}
      tabIndex={-1}
      aria-label={increment ? 'Increase' : 'Decrease'}
      aria-controls={ctx.inputId}
      disabled={isDisabled}
      data-slot={increment ? 'number-field-increment' : 'number-field-decrement'}
      className={cn(
        'touch-manipulation select-none',
        stacked && 'h-auto min-h-0 w-7 flex-1 rounded-none px-0 has-[>svg]:px-0 [&>svg]:size-3.5',
        className,
      )}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (e.defaultPrevented || e.button !== 0 || isDisabled) return;
        // Keeps focus (and any typed draft) in the input instead of moving it to the button.
        e.preventDefault();
        if (e.pointerType === 'mouse') ctx.inputRef.current?.focus();
        start();
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        stop();
      }}
      onClick={(e) => {
        onClick?.(e);
        // Pointer presses already stepped on pointerdown; detail 0 is a keyboard or assistive-tech click.
        if (!e.defaultPrevented && e.detail === 0) ctx.stepBy(direction);
      }}
      onContextMenu={(e) => {
        onContextMenu?.(e);
        e.preventDefault();
      }}
      {...props}
    >
      {children ?? <Icon />}
    </InputGroupButton>
  );

  if (stacked) return button;

  return <InputGroupAddon align={increment ? 'inline-end' : 'inline-start'}>{button}</InputGroupAddon>;
};

type NumberFieldStepProps = Omit<NumberFieldStepButtonProps, 'direction'>;

const NumberFieldIncrement = (props: NumberFieldStepProps) => <NumberFieldStepButton direction={1} {...props} />;

const NumberFieldDecrement = (props: NumberFieldStepProps) => <NumberFieldStepButton direction={-1} {...props} />;

const NumberFieldStepper = ({ className, children, ...props }: React.ComponentProps<'div'>) => (
  <NumberFieldStepperContext.Provider value={true}>
    <div
      data-slot="number-field-stepper"
      className={cn(
        'order-last flex flex-col self-stretch overflow-hidden rounded-e-[inherit] border-s border-input',
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <NumberFieldIncrement />
          <NumberFieldDecrement />
        </>
      )}
    </div>
  </NumberFieldStepperContext.Provider>
);

export {
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldStepper,
};
