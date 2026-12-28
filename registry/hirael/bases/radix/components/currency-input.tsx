'use client';

import * as React from 'react';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@/registry/hirael/bases/radix/ui/input-group';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';
import { normalizeDigits } from '@/registry/hirael/lib/normalize-digits';

const resolveCurrencySymbol = (currency: string, locale: string): string => {
  try {
    const parts = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
    }).formatToParts(0);
    const symbol = parts.find((p) => p.type === 'currency')?.value;

    return symbol ?? currency;
  } catch {
    return currency;
  }
};

const formatNumber = (value: number, locale: string, decimals: number): string => {
  try {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  } catch {
    return value.toFixed(decimals);
  }
};

const resolveDecimalSeparator = (locale: string): string => {
  try {
    const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);

    return parts.find((p) => p.type === 'decimal')?.value ?? '.';
  } catch {
    return '.';
  }
};

/** Whether every mark before `end` is followed by three digits, the way thousands are grouped. */
const isGroupedBefore = (text: string, end: number) =>
  text
    .slice(0, end)
    .split(/[^\d]/)
    .slice(1)
    .every((group) => group.length === 3);

/**
 * Where the decimal mark sits, or -1. People type the mark their keyboard has, so `12.50` counts as a decimal
 * in German too, while `1.234` stays one thousand two hundred thirty-four.
 */
const findDecimalMark = (text: string, decimalSeparator: string): number => {
  const marks = text.replace(/\d/g, '');
  const local = text.indexOf(decimalSeparator);
  if (marks === '') return -1;

  const lastMark = marks[marks.length - 1];
  const first = text.indexOf(lastMark);
  const hasTwoKinds = [...marks].some((mark) => mark !== lastMark);
  if (hasTwoKinds) return local === -1 || isGroupedBefore(text, first) ? first : local;
  if (lastMark === decimalSeparator) return local;
  if (marks.length > 1) return -1;

  const isGrouping = /^[1-9]\d{0,2}$/.test(text.slice(0, first)) && text.length - first > 3;

  return isGrouping ? -1 : first;
};

const sanitizeInput = (raw: string, decimals: number, decimalSeparator: string): string => {
  // The Arabic decimal mark is never a grouping mark, so it can stand for the locale's own.
  const text = normalizeDigits(raw).replace('٫', decimalSeparator);
  const kept = [...text].filter((ch) => /[\d.,-]/.test(ch) || ch === decimalSeparator).join('');
  const sign = kept.startsWith('-') ? '-' : '';
  const amount = kept.replace(/-/g, '');
  const mark = findDecimalMark(amount, decimalSeparator);
  if (mark === -1) return `${sign}${amount}`;
  if (decimals === 0) return `${sign}${amount.slice(0, mark)}`;

  return `${sign}${amount.slice(0, mark + 1)}${amount
    .slice(mark + 1)
    .replace(/\D/g, '')
    .slice(0, decimals)}`;
};

const parseToNumber = (view: string, decimalSeparator: string): number | null => {
  const text = view.replace('-', '');
  if (!/\d/.test(text)) return null;

  const mark = findDecimalMark(text, decimalSeparator);
  const whole = (mark === -1 ? text : text.slice(0, mark)).replace(/\D/g, '');
  const amount = Number(mark === -1 ? whole : `${whole}.${text.slice(mark + 1)}`);

  return view.startsWith('-') ? -amount : amount;
};

// The focused field holds plain digits; the grouped, localized form only shows at rest.
const formatEditable = (value: number, decimals: number, decimalSeparator: string): string => {
  return value.toFixed(decimals).replace('.', decimalSeparator);
};

interface Ctx {
  id: string;
  value: number | null;
  setValue: (next: number | null) => void;
  view: string;
  setView: (next: string) => void;
  setFocused: (focused: boolean) => void;
  locale: string;
  decimals: number;
  disabled?: boolean;
  symbol: string;
  decimalSeparator: string;
}

const CurrencyInputContext = React.createContext<Ctx | null>(null);

const useCurrencyInput = () => {
  const ctx = React.useContext(CurrencyInputContext);
  if (!ctx) {
    throw new Error('CurrencyInput compound parts must be used inside <CurrencyInput>');
  }

  return ctx;
};

export interface CurrencyInputProps extends Omit<
  React.ComponentProps<'div'>,
  'children' | 'value' | 'defaultValue' | 'onChange'
> {
  id?: string;
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  currency?: string;
  locale?: string;
  decimals?: number;
  disabled?: boolean;
  /** Submits the plain number (no symbol or grouping) under this name. */
  name?: string;
  children?: React.ReactNode;
}

const CurrencyInput = ({
  id,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  currency = 'USD',
  locale = 'en-US',
  decimals = 2,
  disabled,
  name,
  className,
  children,
  ...props
}: CurrencyInputProps) => {
  const reactId = React.useId();
  const fieldId = id ?? reactId;

  const [value, setValue] = useControllableState<number | null>({
    prop: valueProp,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });

  const symbol = resolveCurrencySymbol(currency, locale);

  const decimalSeparator = resolveDecimalSeparator(locale);

  const [view, setView] = React.useState<string>(() => (value === null ? '' : formatNumber(value, locale, decimals)));
  const [focused, setFocused] = React.useState(false);

  // Reformat on an outside value change or a new locale/precision, but not for the
  // field's own typing, or every keystroke would snap "1" to "1.00".
  const formatKey = `${locale}|${decimals}`;
  const [synced, setSynced] = React.useState({ value, formatKey });
  if (synced.value !== value || synced.formatKey !== formatKey) {
    setSynced({ value, formatKey });
    if (synced.formatKey !== formatKey || value !== parseToNumber(view, decimalSeparator)) {
      // A parent clamping mid-edit must not hand the field grouped text it can't parse back on blur.
      if (value === null) setView('');
      else setView(focused ? formatEditable(value, decimals, decimalSeparator) : formatNumber(value, locale, decimals));
    }
  }

  const ctx: Ctx = {
    id: fieldId,
    value,
    setValue,
    view,
    setView,
    setFocused,
    locale,
    decimals,
    disabled,
    symbol,
    decimalSeparator,
  };

  return (
    <CurrencyInputContext.Provider value={ctx}>
      <InputGroup data-slot="currency-input" data-disabled={disabled} className={className} {...props}>
        {children}
        {name && <input type="hidden" name={name} value={value ?? ''} />}
      </InputGroup>
    </CurrencyInputContext.Provider>
  );
};

type CurrencyInputAffixProps = Omit<React.ComponentProps<typeof InputGroupAddon>, 'align'>;

const CurrencyInputAffix = ({ children, ...props }: React.ComponentProps<typeof InputGroupAddon>) => {
  const ctx = useCurrencyInput();

  return (
    <InputGroupAddon {...props}>
      <InputGroupText>{children ?? ctx.symbol}</InputGroupText>
    </InputGroupAddon>
  );
};

const CurrencyInputPrefix = (props: CurrencyInputAffixProps) => {
  return <CurrencyInputAffix data-slot="currency-input-prefix" align="inline-start" {...props} />;
};

const CurrencyInputSuffix = (props: CurrencyInputAffixProps) => {
  return <CurrencyInputAffix data-slot="currency-input-suffix" align="inline-end" {...props} />;
};

type CurrencyInputFieldProps = Omit<
  React.ComponentProps<'input'>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'id'
>;

const CurrencyInputField = ({
  placeholder = '0',
  onBlur,
  onFocus,
  inputMode = 'decimal',
  ...props
}: CurrencyInputFieldProps) => {
  const ctx = useCurrencyInput();

  return (
    <InputGroupInput
      id={ctx.id}
      inputMode={inputMode}
      dir="ltr"
      value={ctx.view}
      disabled={ctx.disabled}
      placeholder={placeholder}
      onChange={(e) => {
        const sanitized = sanitizeInput(e.target.value, ctx.decimals, ctx.decimalSeparator);
        ctx.setView(sanitized);
        const parsed = parseToNumber(sanitized, ctx.decimalSeparator);
        if (parsed !== ctx.value) ctx.setValue(parsed);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        ctx.setFocused(true);
        if (ctx.value === null) return;

        const input = e.currentTarget;
        ctx.setView(formatEditable(ctx.value, ctx.decimals, ctx.decimalSeparator));
        // Rewriting the text drops the selection Tab made, so typing would append digits instead of replacing them.
        // Runs after React writes the text. A first click selects the amount too; the next one places the caret.
        queueMicrotask(() => input.select());
      }}
      onBlur={(e) => {
        onBlur?.(e);
        ctx.setFocused(false);
        const parsed = parseToNumber(ctx.view, ctx.decimalSeparator);
        ctx.setView(parsed === null ? '' : formatNumber(parsed, ctx.locale, ctx.decimals));
        // Only commit a real change, so a plain focus/blur never fires onValueChange.
        if (parsed !== ctx.value) ctx.setValue(parsed);
      }}
      {...props}
    />
  );
};

export { CurrencyInput, CurrencyInputPrefix, CurrencyInputSuffix, CurrencyInputField };
