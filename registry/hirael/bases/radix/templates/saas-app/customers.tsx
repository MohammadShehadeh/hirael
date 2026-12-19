'use client';

import * as React from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Mail, Search } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  DescriptionList,
  DescriptionListDetails,
  DescriptionListItem,
  DescriptionListTerm,
} from '@/registry/hirael/bases/radix/components/description-list';
import { Sparkline } from '@/registry/hirael/bases/radix/components/sparkline';
import {
  Timeline,
  TimelineContent,
  TimelineDot,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from '@/registry/hirael/bases/radix/components/timeline';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/hirael/bases/radix/ui/input-group';
import { NativeSelect, NativeSelectOption } from '@/registry/hirael/bases/radix/ui/native-select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/registry/hirael/bases/radix/ui/sheet';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/registry/hirael/bases/radix/ui/table';

import {
  CUSTOMER_STATUSES,
  CUSTOMERS,
  isCustomerStatus,
  money,
  STATUS_LABELS,
  type Customer,
  type CustomerStatus,
} from './data';

const PAGE_SIZE = 8;

const STATUS_DOT: Record<CustomerStatus, string> = {
  active: 'bg-success',
  trial: 'bg-info',
  'past-due': 'bg-warning',
  cancelled: 'bg-muted-foreground/50',
};

const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

type SortKey = 'name' | 'mrr' | 'joined';
type StatusFilter = CustomerStatus | 'all';

interface Sort {
  key: SortKey;
  isDescending: boolean;
}

const compareBy = (a: Customer, b: Customer, key: SortKey) =>
  key === 'mrr' ? a.mrr - b.mrr : a[key].localeCompare(b[key]);

const matchesCustomer = (customer: Customer, status: StatusFilter, needle: string) =>
  (status === 'all' || customer.status === status) &&
  (!needle || `${customer.name} ${customer.contact} ${customer.email}`.toLowerCase().includes(needle));

const ariaSortOf = (sort: Sort, key: SortKey) => {
  if (sort.key !== key) return undefined;

  return sort.isDescending ? 'descending' : 'ascending';
};

interface StatusBadgeProps {
  status: CustomerStatus;
}

const StatusBadge = ({ status }: StatusBadgeProps) => (
  <Badge variant="outline">
    <span aria-hidden className={cn('size-1.5 rounded-full', STATUS_DOT[status])} />
    {STATUS_LABELS[status]}
  </Badge>
);

interface SortHeaderProps {
  sort: Sort;
  sortKey: SortKey;
  label: string;
  isEnd?: boolean;
  onSort: (key: SortKey) => void;
}

const SortHeader = ({ sort, sortKey, label, isEnd = false, onSort }: SortHeaderProps) => {
  const Arrow = sort.isDescending ? ArrowDown : ArrowUp;

  return (
    <TableHead aria-sort={ariaSortOf(sort, sortKey)} className={cn(isEnd && 'text-end')}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn('inline-flex items-center gap-1 hover:text-foreground', isEnd && 'flex-row-reverse')}
      >
        {label}
        {sort.key === sortKey && <Arrow aria-hidden className="size-3.5" />}
      </button>
    </TableHead>
  );
};

interface CustomerHistoryProps {
  customer: Customer;
}

const CustomerHistory = ({ customer }: CustomerHistoryProps) => (
  <section aria-label="History" className="flex flex-col gap-3">
    <h3 className="text-sm font-medium">History</h3>
    <Timeline>
      {customer.status === 'past-due' && (
        <TimelineItem>
          <TimelineDot tone="warning" />
          <TimelineContent>
            <TimelineTime>3 hours ago</TimelineTime>
            <TimelineTitle>Card declined, retry scheduled</TimelineTitle>
          </TimelineContent>
        </TimelineItem>
      )}
      <TimelineItem>
        <TimelineDot tone="success" />
        <TimelineContent>
          <TimelineTime>Jan 1</TimelineTime>
          <TimelineTitle>Invoice paid, {money.format(customer.mrr)}</TimelineTitle>
        </TimelineContent>
      </TimelineItem>
      <TimelineItem>
        <TimelineDot />
        <TimelineContent>
          <TimelineTime>{day.format(new Date(customer.joined))}</TimelineTime>
          <TimelineTitle>Signed up on {customer.plan}</TimelineTitle>
        </TimelineContent>
      </TimelineItem>
    </Timeline>
  </section>
);

interface CustomerFactsProps {
  customer: Customer;
}

const CustomerFacts = ({ customer }: CustomerFactsProps) => (
  <DescriptionList divided>
    <DescriptionListItem>
      <DescriptionListTerm>Status</DescriptionListTerm>
      <DescriptionListDetails>
        <StatusBadge status={customer.status} />
      </DescriptionListDetails>
    </DescriptionListItem>
    <DescriptionListItem>
      <DescriptionListTerm>Plan</DescriptionListTerm>
      <DescriptionListDetails>
        {customer.plan}, {customer.seats} {customer.seats === 1 ? 'seat' : 'seats'}
      </DescriptionListDetails>
    </DescriptionListItem>
    <DescriptionListItem>
      <DescriptionListTerm>Contact</DescriptionListTerm>
      <DescriptionListDetails>{customer.contact}</DescriptionListDetails>
    </DescriptionListItem>
    <DescriptionListItem>
      <DescriptionListTerm>Email</DescriptionListTerm>
      <DescriptionListDetails>{customer.email}</DescriptionListDetails>
    </DescriptionListItem>
    <DescriptionListItem>
      <DescriptionListTerm>Customer ID</DescriptionListTerm>
      <DescriptionListDetails>{customer.id}</DescriptionListDetails>
    </DescriptionListItem>
  </DescriptionList>
);

interface CustomerSheetProps {
  customer: Customer | null;
  onClose: () => void;
}

const CustomerSheet = ({ customer, onClose }: CustomerSheetProps) => (
  <Sheet open={customer !== null} onOpenChange={(isOpen) => !isOpen && onClose()}>
    <SheetContent className="w-full sm:max-w-md">
      {customer && (
        <>
          <SheetHeader>
            <SheetTitle>{customer.name}</SheetTitle>
            <SheetDescription>
              Customer since {day.format(new Date(customer.joined))}, {customer.country}
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-6 overflow-y-auto px-4">
            <div className="flex items-end justify-between gap-4 rounded-lg border border-border p-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Monthly revenue</span>
                <span className="text-2xl font-semibold tabular-nums">{money.format(customer.mrr)}</span>
              </div>
              <Sparkline
                data={customer.history}
                variant="area"
                curve
                label="Revenue, last 8 months"
                className="h-10 w-32"
              />
            </div>
            <CustomerFacts customer={customer} />
            <CustomerHistory customer={customer} />
          </div>
          <SheetFooter>
            <Button asChild>
              <a href={`mailto:${customer.email}`}>
                <Mail />
                Email {customer.contact}
              </a>
            </Button>
          </SheetFooter>
        </>
      )}
    </SheetContent>
  </Sheet>
);

interface CustomerFiltersProps {
  query: string;
  status: StatusFilter;
  resultCount: number;
  onQueryChange: (query: string) => void;
  onStatusChange: (status: StatusFilter) => void;
}

const CustomerFilters = ({ query, status, resultCount, onQueryChange, onStatusChange }: CustomerFiltersProps) => (
  <div className="flex flex-wrap items-center gap-2">
    <InputGroup className="w-full sm:w-64">
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput
        aria-label="Search customers"
        placeholder="Search name, contact or email"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
    </InputGroup>
    <NativeSelect
      aria-label="Status"
      value={status}
      onChange={(event) => {
        const next = event.target.value;
        onStatusChange(isCustomerStatus(next) ? next : 'all');
      }}
    >
      <NativeSelectOption value="all">All statuses</NativeSelectOption>
      {CUSTOMER_STATUSES.map((key) => (
        <NativeSelectOption key={key} value={key}>
          {STATUS_LABELS[key]}
        </NativeSelectOption>
      ))}
    </NativeSelect>
    <span className="ms-auto text-sm text-muted-foreground tabular-nums" aria-live="polite">
      {resultCount} {resultCount === 1 ? 'customer' : 'customers'}
    </span>
  </div>
);

interface PagerProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

const Pager = ({ page, pageCount, onPageChange }: PagerProps) => (
  <div className="flex items-center justify-end gap-2">
    <span className="text-sm text-muted-foreground tabular-nums">
      Page {page + 1} of {pageCount}
    </span>
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      aria-label="Previous page"
      disabled={page === 0}
      onClick={() => onPageChange(page - 1)}
    >
      <ChevronLeft className="rtl:rotate-180" />
    </Button>
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      aria-label="Next page"
      disabled={page >= pageCount - 1}
      onClick={() => onPageChange(page + 1)}
    >
      <ChevronRight className="rtl:rotate-180" />
    </Button>
  </div>
);

interface CustomerRowProps {
  customer: Customer;
  onOpen: (customer: Customer) => void;
}

const CustomerRow = ({ customer, onOpen }: CustomerRowProps) => (
  <TableRow>
    <TableCell>
      <button type="button" onClick={() => onOpen(customer)} className="flex flex-col text-start hover:underline">
        <span className="font-medium">{customer.name}</span>
        <span className="text-xs text-muted-foreground">{customer.email}</span>
      </button>
    </TableCell>
    <TableCell>{customer.plan}</TableCell>
    <TableCell>
      <StatusBadge status={customer.status} />
    </TableCell>
    <TableCell>
      <span className="text-muted-foreground">{day.format(new Date(customer.joined))}</span>
    </TableCell>
    <TableCell>
      <Sparkline data={customer.history} curve label={`${customer.name} revenue trend`} className="h-6 w-20" />
    </TableCell>
    <TableCell className="text-end">
      <span className="tabular-nums">{money.format(customer.mrr)}</span>
    </TableCell>
  </TableRow>
);

interface CustomerTableProps {
  customers: Customer[];
  sort: Sort;
  onSort: (key: SortKey) => void;
  onOpen: (customer: Customer) => void;
}

const CustomerTable = ({ customers, sort, onSort, onOpen }: CustomerTableProps) => (
  <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
    <Table>
      <TableHeader>
        <TableRow>
          <SortHeader sort={sort} sortKey="name" label="Customer" onSort={onSort} />
          <TableHead>Plan</TableHead>
          <TableHead>Status</TableHead>
          <SortHeader sort={sort} sortKey="joined" label="Joined" onSort={onSort} />
          <TableHead>Trend</TableHead>
          <SortHeader sort={sort} sortKey="mrr" label="MRR" isEnd onSort={onSort} />
        </TableRow>
      </TableHeader>
      <TableBody>
        {customers.length === 0 && (
          <TableRow>
            <TableCell colSpan={6} className="h-32 text-center">
              <span className="text-muted-foreground">No customers match.</span>
            </TableCell>
          </TableRow>
        )}
        {customers.map((customer) => (
          <CustomerRow key={customer.id} customer={customer} onOpen={onOpen} />
        ))}
      </TableBody>
    </Table>
  </div>
);

export const Customers = () => {
  const [query, setQuery] = React.useState('');
  const [status, setStatus] = React.useState<StatusFilter>('all');
  const [sort, setSort] = React.useState<Sort>({ key: 'mrr', isDescending: true });
  const [page, setPage] = React.useState(0);
  const [openCustomer, setOpenCustomer] = React.useState<Customer | null>(null);

  const needle = query.trim().toLowerCase();
  const rows = CUSTOMERS.filter((customer) => matchesCustomer(customer, status, needle)).toSorted((a, b) =>
    sort.isDescending ? compareBy(b, a, sort.key) : compareBy(a, b, sort.key),
  );
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = rows.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  const handleSort = (key: SortKey) =>
    setSort((prev) => ({ key, isDescending: prev.key === key ? !prev.isDescending : key !== 'name' }));

  return (
    <div className="flex flex-col gap-4">
      <CustomerFilters
        query={query}
        status={status}
        resultCount={rows.length}
        onQueryChange={(next) => {
          setQuery(next);
          setPage(0);
        }}
        onStatusChange={(next) => {
          setStatus(next);
          setPage(0);
        }}
      />
      <CustomerTable customers={visible} sort={sort} onSort={handleSort} onOpen={setOpenCustomer} />
      <Pager page={currentPage} pageCount={pageCount} onPageChange={setPage} />
      <CustomerSheet customer={openCustomer} onClose={() => setOpenCustomer(null)} />
    </div>
  );
};
