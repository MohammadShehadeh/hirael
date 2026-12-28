'use client';

import * as React from 'react';

import { ar } from 'react-day-picker/locale';

import { useDemoLocale, useT, type Localized } from '@/lib/demo-locale';
import { Field, FieldGroup, FieldLabel } from '@/registry/hirael/bases/radix/ui/field';
import {
  DateRangePicker,
  DateRangePickerContent,
  DateRangePickerTrigger,
  type DateRange,
  type DateRangePreset,
} from '@/registry/hirael/bases/radix/components/date-range-picker';

const daysAgo = (days: number) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - days);

  return d;
};

const mediumDate: Localized<Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat('en', { dateStyle: 'medium' }),
  ar: new Intl.DateTimeFormat('ar', { dateStyle: 'medium' }),
};

const DateRangePickerDemo = () => {
  const t = useT();
  const locale = useDemoLocale();
  const calendarLocale = locale === 'ar' ? ar : undefined;

  const fmt = mediumDate[locale];
  const print = (r: DateRange | undefined) =>
    r?.from ? `${fmt.format(r.from)} → ${r.to ? fmt.format(r.to) : '…'}` : '-';

  const [basic, setBasic] = React.useState<DateRange | undefined>({
    from: new Date(2026, 5, 1),
    to: new Date(2026, 5, 14),
  });
  const [composed, setComposed] = React.useState<DateRange | undefined>();

  const presets: DateRangePreset[] = [
    {
      label: t({ en: 'Last 7 days', ar: 'آخر ٧ أيام' }),
      range: () => ({ from: daysAgo(6), to: daysAgo(0) }),
    },
    {
      label: t({ en: 'Last 30 days', ar: 'آخر ٣٠ يومًا' }),
      range: () => ({ from: daysAgo(29), to: daysAgo(0) }),
    },
  ];

  const labels = {
    startLabel: t({ en: 'Start date', ar: 'تاريخ البداية' }),
    endLabel: t({ en: 'End date', ar: 'تاريخ النهاية' }),
    clearLabel: t({ en: 'Clear', ar: 'مسح' }),
  };

  return (
    <FieldGroup className="max-w-md gap-8">
      <Field className="gap-2">
        <FieldLabel htmlFor="drp-basic">{t({ en: 'Basic', ar: 'أساسي' })}</FieldLabel>
        <DateRangePicker value={basic} onValueChange={setBasic} clearable locale={locale}>
          <DateRangePickerTrigger id="drp-basic" />
          <DateRangePickerContent {...labels} locale={calendarLocale} />
        </DateRangePicker>
        <p className="text-xs text-muted-foreground uppercase">{print(basic)}</p>
      </Field>

      <Field className="gap-2">
        <FieldLabel htmlFor="drp-composed">{t({ en: 'Composed', ar: 'مركّب' })}</FieldLabel>
        <DateRangePicker value={composed} onValueChange={setComposed} locale={locale}>
          <DateRangePickerTrigger
            id="drp-composed"
            placeholder={t({
              en: 'Pick a reporting period',
              ar: 'اختر فترة التقرير',
            })}
          />
          <DateRangePickerContent
            {...labels}
            presets={presets}
            numberOfMonths={1}
            disabled={{ after: new Date() }}
            locale={calendarLocale}
          />
        </DateRangePicker>
        <p className="text-xs text-muted-foreground uppercase">{print(composed)}</p>
      </Field>
    </FieldGroup>
  );
};

export default DateRangePickerDemo;
