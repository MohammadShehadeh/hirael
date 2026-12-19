export type CustomerStatus = 'active' | 'trial' | 'past-due' | 'cancelled';
export type PlanName = 'Starter' | 'Pro' | 'Team';

export interface Customer {
  id: string;
  name: string;
  contact: string;
  email: string;
  country: string;
  plan: PlanName;
  status: CustomerStatus;
  seats: number;
  mrr: number;
  joined: string;
  /** Monthly recurring revenue over the last eight months, oldest first. */
  history: number[];
}

export const STATUS_LABELS: Record<CustomerStatus, string> = {
  active: 'Active',
  trial: 'Trial',
  'past-due': 'Past due',
  cancelled: 'Cancelled',
};

export const CUSTOMER_STATUSES: readonly CustomerStatus[] = ['active', 'trial', 'past-due', 'cancelled'];

export const isCustomerStatus = (value: string): value is CustomerStatus =>
  CUSTOMER_STATUSES.some((status) => status === value);

// Generic placeholder companies; swap in your own records.
const COMPANIES = [
  'Northwind',
  'Acme',
  'Contoso',
  'Fabrikam',
  'Globex',
  'Initech',
  'Lumen Labs',
  'Brightline',
  'Copperleaf',
  'Fieldstone',
  'Harbor & Co',
  'Juniper Works',
  'Keystone',
  'Larkspur',
  'Meadowbrook',
  'Northpeak',
  'Oakridge',
  'Pinecrest',
  'Quarry Studio',
  'Riverbend',
  'Saltwater',
  'Tidewater',
  'Westfield',
  'Yellowpine',
];
const PEOPLE = ['Jane Doe', 'John Doe', 'Richard Roe', 'Jane Roe'];
const COUNTRIES = ['Jordan', 'United States', 'Germany', 'United Kingdom', 'Canada', 'United Arab Emirates'];
const PLANS: readonly PlanName[] = ['Starter', 'Pro', 'Team'];
const PRICES: Record<PlanName, number> = { Starter: 19, Pro: 49, Team: 199 };
const STATUS_CYCLE: readonly CustomerStatus[] = [
  'active',
  'active',
  'active',
  'trial',
  'active',
  'past-due',
  'active',
  'cancelled',
];

const historyFor = (mrr: number, index: number) =>
  Array.from({ length: 8 }, (_, month) => Math.round(mrr * (0.55 + month * 0.06 + ((index + month) % 3) * 0.02)));

export const CUSTOMERS: readonly Customer[] = COMPANIES.map((company, index) => {
  const plan = PLANS[(index * 7) % 3];
  const status = STATUS_CYCLE[index % STATUS_CYCLE.length];
  const seats = plan === 'Team' ? 6 + ((index * 7) % 23) : 1 + ((index * 3) % 9);
  const isPaying = status === 'active' || status === 'past-due';
  const mrr = isPaying ? PRICES[plan] * seats : 0;
  const contact = PEOPLE[index % PEOPLE.length];
  const domain = company.toLowerCase().replace(/[^a-z0-9]/g, '');

  return {
    id: `cus_${String(index + 1).padStart(3, '0')}`,
    name: company,
    contact,
    email: `${contact.split(' ')[0].toLowerCase()}@${domain}.example`,
    country: COUNTRIES[index % COUNTRIES.length],
    plan,
    status,
    seats,
    mrr,
    joined: new Date(Date.UTC(2026, (index * 5) % 12, 1 + ((index * 11) % 27))).toISOString().slice(0, 10),
    history: historyFor(mrr, index),
  };
});

export interface RevenuePoint {
  month: string;
  revenue: number;
  expenses: number;
}

export const REVENUE: readonly RevenuePoint[] = [
  { month: 'Feb', revenue: 18200, expenses: 12100 },
  { month: 'Mar', revenue: 19400, expenses: 12600 },
  { month: 'Apr', revenue: 21800, expenses: 13100 },
  { month: 'May', revenue: 21100, expenses: 13900 },
  { month: 'Jun', revenue: 23900, expenses: 14200 },
  { month: 'Jul', revenue: 25600, expenses: 14800 },
  { month: 'Aug', revenue: 24800, expenses: 15100 },
  { month: 'Sep', revenue: 27300, expenses: 15500 },
  { month: 'Oct', revenue: 29900, expenses: 16000 },
  { month: 'Nov', revenue: 31200, expenses: 16400 },
  { month: 'Dec', revenue: 33800, expenses: 17200 },
  { month: 'Jan', revenue: 36100, expenses: 17900 },
];

export type EventTone = 'success' | 'warning' | 'destructive' | 'muted';

export interface ActivityEvent {
  id: string;
  who: string;
  what: string;
  when: string;
  tone: EventTone;
}

export const ACTIVITY: readonly ActivityEvent[] = [
  { id: 'a1', who: 'Northwind', what: 'upgraded from Pro to Team', when: '12 min ago', tone: 'success' },
  { id: 'a2', who: 'Globex', what: 'started a 14-day trial', when: '1 hr ago', tone: 'muted' },
  { id: 'a3', who: 'Initech', what: 'card declined, retrying tomorrow', when: '3 hr ago', tone: 'warning' },
  { id: 'a4', who: 'Acme', what: 'added 4 seats', when: 'Yesterday', tone: 'success' },
  { id: 'a5', who: 'Contoso', what: 'cancelled the Starter plan', when: 'Yesterday', tone: 'destructive' },
];

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  title: string;
  tag: string;
  priority: TaskPriority;
  assignees: string[];
  due: string;
  comments: number;
}

export const TASKS: Record<string, Task> = {
  't-1': {
    title: 'Dunning emails for failed cards',
    tag: 'Billing',
    priority: 'high',
    assignees: ['MS', 'JD'],
    due: 'Jan 14',
    comments: 6,
  },
  't-2': {
    title: 'Usage-based pricing for API calls',
    tag: 'Pricing',
    priority: 'medium',
    assignees: ['JR'],
    due: 'Jan 21',
    comments: 2,
  },
  't-3': {
    title: 'SSO with SAML for Team plan',
    tag: 'Security',
    priority: 'high',
    assignees: ['RR', 'MS'],
    due: 'Jan 28',
    comments: 9,
  },
  't-4': {
    title: 'Customer health score',
    tag: 'Analytics',
    priority: 'medium',
    assignees: ['JD'],
    due: 'Jan 17',
    comments: 4,
  },
  't-5': {
    title: 'Annual plan discount banner',
    tag: 'Growth',
    priority: 'low',
    assignees: ['JR', 'JD'],
    due: 'Jan 12',
    comments: 1,
  },
  't-6': {
    title: 'Export customers to CSV',
    tag: 'Feature',
    priority: 'low',
    assignees: ['RR'],
    due: 'Jan 9',
    comments: 3,
  },
  't-7': {
    title: 'Invoice PDFs in Arabic',
    tag: 'Billing',
    priority: 'medium',
    assignees: ['MS'],
    due: 'Jan 8',
    comments: 5,
  },
  't-8': {
    title: 'Seat limits on Starter',
    tag: 'Pricing',
    priority: 'medium',
    assignees: ['JD', 'RR', 'JR'],
    due: 'Jan 6',
    comments: 8,
  },
};

export interface BoardColumn {
  id: string;
  title: string;
}

export const BOARD_COLUMNS: readonly BoardColumn[] = [
  { id: 'backlog', title: 'Backlog' },
  { id: 'progress', title: 'In progress' },
  { id: 'review', title: 'In review' },
  { id: 'done', title: 'Done' },
];

export const INITIAL_BOARD: Record<string, string[]> = {
  backlog: ['t-2', 't-5'],
  progress: ['t-1', 't-3'],
  review: ['t-4', 't-6'],
  done: ['t-7', 't-8'],
};

const at = (day: number, hour: number, minute = 0) => new Date(2027, 0, day, hour, minute);

export const SCHEDULE_START = at(12, 9);

export const MEETINGS = [
  { id: 'standup-11', title: 'Standup', start: at(11, 9), end: at(11, 9, 15), color: 'chart-2' },
  { id: 'standup-12', title: 'Standup', start: at(12, 9), end: at(12, 9, 15), color: 'chart-2' },
  { id: 'standup-13', title: 'Standup', start: at(13, 9), end: at(13, 9, 15), color: 'chart-2' },
  { id: 'standup-14', title: 'Standup', start: at(14, 9), end: at(14, 9, 15), color: 'chart-2' },
  { id: 'northwind', title: 'Northwind renewal call', start: at(12, 11), end: at(12, 12), color: 'chart-1' },
  { id: 'onboarding', title: 'Globex onboarding', start: at(13, 14), end: at(13, 15), color: 'chart-3' },
  { id: 'pricing', title: 'Pricing review', start: at(14, 10), end: at(14, 11, 30), color: 'chart-4' },
  { id: 'board', title: 'Board update', start: at(15, 15), end: at(15, 16), color: 'chart-5' },
  { id: 'planning', title: 'Quarter planning', start: at(20, 10), end: at(20, 12), color: 'chart-1' },
  { id: 'offsite', title: 'Team offsite', start: at(27, 9), end: at(27, 17), color: 'chart-3' },
] as const;

export type InvoiceStatus = 'paid' | 'open' | 'failed';

export interface Invoice {
  id: string;
  date: string;
  description: string;
  amount: number;
  status: InvoiceStatus;
}

export const INVOICES: readonly Invoice[] = [
  { id: 'INV-2048', date: 'Jan 1, 2027', description: 'Team, 5 seats, monthly', amount: 995, status: 'open' },
  { id: 'INV-2031', date: 'Dec 1, 2026', description: 'Team, 5 seats, monthly', amount: 995, status: 'paid' },
  { id: 'INV-2017', date: 'Nov 1, 2026', description: 'Team, 4 seats, monthly', amount: 796, status: 'paid' },
  { id: 'INV-2002', date: 'Oct 1, 2026', description: 'Team, 4 seats, monthly', amount: 796, status: 'failed' },
  { id: 'INV-1988', date: 'Sep 1, 2026', description: 'Pro, 4 seats, monthly', amount: 196, status: 'paid' },
];

export interface Usage {
  label: string;
  used: number;
  limit: number;
  unit: string;
}

export const USAGE: readonly Usage[] = [
  { label: 'API requests', used: 842_000, limit: 1_000_000, unit: 'requests' },
  { label: 'Storage', used: 38.4, limit: 100, unit: 'GB' },
  { label: 'Email sends', used: 12_400, limit: 50_000, unit: 'emails' },
];

export type MemberRole = 'Owner' | 'Admin' | 'Member';

export interface Member {
  name: string;
  email: string;
  role: MemberRole;
  isPending?: boolean;
}

export const INVITABLE_ROLES: readonly MemberRole[] = ['Admin', 'Member'];

export const isInvitableRole = (value: string): value is MemberRole => INVITABLE_ROLES.some((role) => role === value);

export const MEMBERS: readonly Member[] = [
  { name: 'Mohammad Shehadeh', email: 'hello@hirael.com', role: 'Owner' },
  { name: 'Jane Doe', email: 'jane@hirael.com', role: 'Admin' },
  { name: 'John Doe', email: 'john@hirael.com', role: 'Member' },
  { name: 'Richard Roe', email: 'richard@hirael.com', role: 'Member' },
];

export interface Notification {
  id: string;
  title: string;
  body: string;
  when: string;
}

export const NOTIFICATIONS: readonly Notification[] = [
  { id: 'n1', title: 'New Team customer', body: 'Northwind upgraded and added 6 seats.', when: '12 min ago' },
  { id: 'n2', title: 'Payment failed', body: 'Initech’s card was declined. We retry tomorrow.', when: '3 hr ago' },
  { id: 'n3', title: 'Invoice ready', body: 'INV-2048 for January is ready to send.', when: 'Yesterday' },
];

export const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
