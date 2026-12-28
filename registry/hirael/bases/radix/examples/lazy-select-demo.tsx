'use client';

import * as React from 'react';

import { useT } from '@/lib/demo-locale';
import { Field, FieldLabel } from '@/registry/hirael/bases/radix/ui/field';
import {
  LazySelect,
  LazySelectContent,
  LazySelectTrigger,
  useLazySelectOptions,
  type LazyPage,
} from '@/registry/hirael/bases/radix/components/lazy-select';

interface User {
  id: string;
  name: string;
}

interface FetchUsersParams {
  query: string;
  page: number;
}

const PAGE_SIZE = 20;

const FIRST_NAMES = {
  en: ['John', 'Jane', 'Richard', 'Mary', 'Joe', 'Erika', 'Max', 'Kari', 'Juan', 'Maria'],
  ar: ['جون', 'جين', 'ريتشارد', 'ماري', 'جو', 'إريكا', 'ماكس', 'كاري', 'خوان', 'ماريا'],
};
const LAST_NAMES = {
  en: ['Doe', 'Roe', 'Major', 'Bloggs', 'Mustermann', 'Nordmann', 'Rossi', 'Smith'],
  ar: ['دو', 'رو', 'ميجور', 'بلوغز', 'موسترمان', 'نوردمان', 'روسي', 'سميث'],
};

const LazySelectDemo = () => {
  const t = useT();

  const firstNames = t(FIRST_NAMES);
  const lastNames = t(LAST_NAMES);

  const ALL_USERS: User[] = Array.from({ length: 137 }, (_, i) => ({
    id: `u-${i + 1}`,
    name: `${firstNames[i % 10]} ${lastNames[i % 8]} #${i + 1}`,
  }));

  const fetchUsers = async ({ query, page }: FetchUsersParams): Promise<LazyPage<User>> => {
    await new Promise((r) => setTimeout(r, 450));
    const filtered = query ? ALL_USERS.filter((u) => u.name.toLowerCase().includes(query.toLowerCase())) : ALL_USERS;
    const start = page * PAGE_SIZE;
    const items = filtered.slice(start, start + PAGE_SIZE);

    return { items, hasMore: start + PAGE_SIZE < filtered.length };
  };

  const [value, setValue] = React.useState<string | undefined>();
  const [open, setOpen] = React.useState(false);

  const mapUser = (u: User) => ({ value: u.id, label: u.name });

  const { setQuery, options, loading, loadingMore, hasMore, loadMore, error, retry } = useLazySelectOptions(
    fetchUsers,
    mapUser,
    {
      enabled: open,
    },
  );

  return (
    <Field className="max-w-md gap-2">
      <FieldLabel htmlFor="lazy-assignee">
        {t({
          en: 'Assignee',
          ar: 'المسؤول',
        })}
      </FieldLabel>
      <LazySelect
        value={value}
        onValueChange={setValue}
        open={open}
        onOpenChange={setOpen}
        options={options}
        loading={loading}
        loadingMore={loadingMore}
        hasMore={hasMore}
        onSearchChange={setQuery}
        onLoadMore={loadMore}
        error={error !== null}
        onRetry={retry}
      >
        <LazySelectTrigger id="lazy-assignee" placeholder={t({ en: 'Select a teammate…', ar: 'اختر زميلًا…' })} />
        <LazySelectContent
          searchPlaceholder={t({
            en: 'Search teammates…',
            ar: 'ابحث عن زملاء…',
          })}
          emptyMessage={t({
            en: 'No teammates match.',
            ar: 'لا زملاء مطابقون.',
          })}
          loadingMessage={t({
            en: 'Fetching teammates…',
            ar: 'جارٍ جلب الزملاء…',
          })}
          loadingMoreMessage={t({
            en: 'Loading more…',
            ar: 'جارٍ تحميل المزيد…',
          })}
          errorMessage={t({ en: 'Could not load teammates.', ar: 'تعذّر تحميل الزملاء.' })}
          retryLabel={t({ en: 'Try again', ar: 'إعادة المحاولة' })}
          endMessage={t({ en: 'End of list', ar: 'نهاية القائمة' })}
        />
      </LazySelect>
      <p className="text-xs text-muted-foreground uppercase">
        value = {value ? `"${value}"` : '-'}, loaded = {options.length}
      </p>
    </Field>
  );
};

export default LazySelectDemo;
