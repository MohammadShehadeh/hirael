'use client';

import * as React from 'react';

import { useDemoLocale, useT } from '@/lib/demo-locale';
import { Field, FieldGroup, FieldLabel } from '@/registry/hirael/bases/radix/ui/field';
import {
  TimePicker,
  TimePickerContent,
  TimePickerTrigger,
  type TimeValue,
} from '@/registry/hirael/bases/radix/components/time-picker';

const TimePickerDemo = () => {
  const t = useT();
  const locale = useDemoLocale() === 'ar' ? 'ar' : 'en-US';
  const timeLabel = t({ en: 'Time', ar: 'الوقت' });
  const [t24, setT24] = React.useState<TimeValue | null>({ hour: 14, minute: 30 });
  const [t12, setT12] = React.useState<TimeValue | null>({
    hour: 9,
    minute: 15,
    second: 0,
  });

  return (
    <FieldGroup className="grid max-w-md grid-cols-1 gap-8 sm:grid-cols-2">
      <Field className="gap-2">
        <FieldLabel htmlFor="tp-meeting">{t({ en: 'Meeting time (24h)', ar: 'وقت الاجتماع (24 ساعة)' })}</FieldLabel>
        <TimePicker value={t24} onValueChange={setT24} format="24h" minuteStep={15} locale={locale}>
          <TimePickerTrigger id="tp-meeting" />
          <TimePickerContent timeLabel={timeLabel} />
        </TimePicker>
        <p className="text-xs text-muted-foreground uppercase">
          {t24 ? `${t24.hour}:${t24.minute.toString().padStart(2, '0')}` : t({ en: 'Not set', ar: 'غير محدد' })}
        </p>
      </Field>

      <Field className="gap-2">
        <FieldLabel htmlFor="tp-reminder">
          {t({ en: 'Reminder (12h, seconds)', ar: 'تذكير (12 ساعة، ثوانٍ)' })}
        </FieldLabel>
        <TimePicker value={t12} onValueChange={setT12} format="12h" showSeconds clearable locale={locale}>
          <TimePickerTrigger id="tp-reminder" />
          <TimePickerContent timeLabel={timeLabel} clearLabel={t({ en: 'Clear', ar: 'مسح' })} />
        </TimePicker>
        <p className="text-xs text-muted-foreground uppercase">
          {t12
            ? `${t12.hour}:${t12.minute.toString().padStart(2, '0')}:${(t12.second ?? 0).toString().padStart(2, '0')}`
            : t({ en: 'Not set', ar: 'غير محدد' })}
        </p>
      </Field>
    </FieldGroup>
  );
};

export default TimePickerDemo;
