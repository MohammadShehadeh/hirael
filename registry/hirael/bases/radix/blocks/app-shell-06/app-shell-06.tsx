'use client';

import * as React from 'react';
import {
  Activity,
  AppWindow,
  ArrowLeft,
  BarChart3,
  BookOpen,
  ChevronRight,
  CreditCard,
  GitBranch,
  Globe,
  KeyRound,
  LayoutDashboard,
  Rocket,
  ScrollText,
  Server,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/registry/hirael/bases/radix/ui/breadcrumb';
import { useDirection } from '@/registry/hirael/bases/radix/ui/direction';
import { Separator } from '@/registry/hirael/bases/radix/ui/separator';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@/registry/hirael/bases/radix/ui/sidebar';

type Direction = 'none' | 'forward' | 'back';

const WORKSPACE = 'Hirael';

interface BrandMarkProps {
  className?: string;
}

const BrandMark = ({ className }: BrandMarkProps) => {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M2.3 12h2.4v10.95h6.2V14.6h4.6v8.35h6.2V12h-2.4V1.05h-6.2V9.4H8.5V1.05H2.3Z" />
    </svg>
  );
};

// tw-animate's from-start/end only read dir on the element itself, so the rtl: variant flips the slide instead.
const SLIDE: Record<Direction, string> = {
  none: '',
  forward:
    'animate-in fade-in slide-in-from-right-8 rtl:slide-in-from-left-8 duration-300 ease-out motion-reduce:animate-none',
  back: 'animate-in fade-in slide-in-from-left-8 rtl:slide-in-from-right-8 duration-300 ease-out motion-reduce:animate-none',
};

interface NavGroup {
  label?: string;
  items: readonly NavNode[];
}

/** A sidebar entry. One with `groups` replaces the whole list instead of opening a page. */
interface NavNode {
  id: string;
  label: string;
  icon: LucideIcon;
  groups?: readonly NavGroup[];
}

const projectNode = (name: string, label: string, icon: LucideIcon): NavNode => ({
  id: name,
  label,
  icon,
  groups: [
    {
      items: [
        { id: `${name}/overview`, label: 'Overview', icon: LayoutDashboard },
        { id: `${name}/deployments`, label: 'Deployments', icon: Rocket },
        { id: `${name}/logs`, label: 'Logs', icon: ScrollText },
        { id: `${name}/analytics`, label: 'Analytics', icon: BarChart3 },
        {
          id: `${name}/settings`,
          label: 'Settings',
          icon: Settings,
          groups: [
            {
              label: 'Project settings',
              items: [
                { id: `${name}/settings/general`, label: 'General', icon: Settings },
                { id: `${name}/settings/domains`, label: 'Domains', icon: Globe },
                { id: `${name}/settings/environment`, label: 'Environment variables', icon: KeyRound },
                { id: `${name}/settings/git`, label: 'Git', icon: GitBranch },
              ],
            },
          ],
        },
      ],
    },
  ],
});

const ROOT: readonly NavGroup[] = [
  {
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'activity', label: 'Activity', icon: Activity },
      {
        id: 'settings',
        label: 'Settings',
        icon: Settings,
        groups: [
          {
            label: 'Workspace settings',
            items: [
              { id: 'settings/general', label: 'General', icon: Settings },
              { id: 'settings/members', label: 'Members', icon: Users },
              { id: 'settings/billing', label: 'Billing', icon: CreditCard },
            ],
          },
        ],
      },
    ],
  },
  {
    label: 'Projects',
    items: [
      projectNode('website', 'Website', AppWindow),
      projectNode('docs', 'Documentation', BookOpen),
      projectNode('api', 'API', Server),
    ],
  },
];

const itemsOf = (groups: readonly NavGroup[]) => groups.flatMap((group) => group.items);

/** One line under the page title, keyed by the last segment of the page id. */
const PAGE_SUMMARY: Record<string, string> = {
  overview: 'Where things stand today.',
  activity: 'Everything that changed, newest first.',
  deployments: 'Every build, with the commit that started it.',
  logs: 'Requests and runtime output from the last 24 hours.',
  analytics: 'Visitors, top pages and where they came from.',
  general: 'Name, owner and the defaults new projects start with.',
  members: 'Who has access and what they can change.',
  billing: 'Your plan, usage this cycle and past invoices.',
  domains: 'Domains that point at this project and their certificates.',
  environment: 'Variables for production, preview and development.',
  git: 'The connected repository and which branch goes live.',
};

interface Stat {
  label: string;
  value: string;
  note: string;
}

interface ActivityEvent {
  who: string;
  what: string;
  when: string;
}

interface Scope {
  stats: readonly Stat[];
  events: readonly ActivityEvent[];
}

const WORKSPACE_SCOPE: Scope = {
  stats: [
    { label: 'Projects', value: '3', note: 'All healthy' },
    { label: 'Deploys this week', value: '42', note: '6 more than last week' },
    { label: 'Members', value: '6', note: '1 invite pending' },
  ],
  events: [
    { who: 'Jane Doe', what: 'deployed Website to production', when: '12 min ago' },
    { who: 'John Doe', what: 'added a domain to Documentation', when: '1 h ago' },
    { who: 'Mary Major', what: 'rotated the API signing key', when: 'Yesterday' },
    { who: 'Richard Roe', what: 'invited joe@hirael.com', when: 'Yesterday' },
  ],
};

const PROJECT_SCOPES: Record<string, Scope> = {
  website: {
    stats: [
      { label: 'Deploys today', value: '7', note: 'Last one 12 min ago' },
      { label: 'Error rate', value: '0.08%', note: 'Under the 0.5% budget' },
      { label: 'p95 response', value: '184 ms', note: '12 ms faster this week' },
    ],
    events: [
      { who: 'Jane Doe', what: 'promoted main@4f2a91c to production', when: '12 min ago' },
      { who: 'John Doe', what: 'opened a preview for the pricing page', when: '40 min ago' },
      { who: 'Mary Major', what: 'set NEXT_PUBLIC_SITE_URL for preview', when: '3 h ago' },
      { who: 'Jane Doe', what: 'rolled back a build that failed checks', when: 'Yesterday' },
    ],
  },
  docs: {
    stats: [
      { label: 'Deploys today', value: '3', note: 'Last one 1 h ago' },
      { label: 'Pages', value: '214', note: '9 updated this week' },
      { label: 'Search hit rate', value: '91%', note: 'Up from 87%' },
    ],
    events: [
      { who: 'John Doe', what: 'added docs.hirael.com as a domain', when: '1 h ago' },
      { who: 'Richard Roe', what: 'published the migration guide', when: '5 h ago' },
      { who: 'John Doe', what: 'fixed 4 broken links', when: 'Yesterday' },
      { who: 'Mary Major', what: 'renamed the Theming section', when: '2 days ago' },
    ],
  },
  api: {
    stats: [
      { label: 'Requests today', value: '1.2M', note: 'Peak at 14:00 UTC' },
      { label: 'Error rate', value: '0.21%', note: 'Mostly 429s' },
      { label: 'p95 latency', value: '96 ms', note: 'Steady all week' },
    ],
    events: [
      { who: 'Mary Major', what: 'rotated the signing key', when: 'Yesterday' },
      { who: 'Joe Bloggs', what: 'raised the rate limit for Team plans', when: 'Yesterday' },
      { who: 'Mary Major', what: 'deployed v2.14.0', when: '2 days ago' },
      { who: 'Richard Roe', what: 'added a webhook for invoice.paid', when: '3 days ago' },
    ],
  },
};

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('');

const AppShell06 = () => {
  const [stack, setStack] = React.useState<NavNode[]>([]);
  const [activeId, setActiveId] = React.useState('overview');
  const [direction, setDirection] = React.useState<Direction>('none');

  const current = stack.at(-1);
  const groups = current?.groups ?? ROOT;
  const parentLabel = stack.length > 1 ? stack[stack.length - 2].label : WORKSPACE;
  const activeLabel = itemsOf(groups).find((item) => item.id === activeId)?.label ?? '';
  const project = stack[0]?.id;
  const scope = (project && PROJECT_SCOPES[project]) || WORKSPACE_SCOPE;
  const scopeLabel = project ? stack[0].label : WORKSPACE;
  const summary = PAGE_SUMMARY[activeId.split('/').at(-1) ?? ''] ?? '';

  const handleOpen = (node: NavNode) => {
    if (!node.groups) {
      setActiveId(node.id);

      return;
    }
    setDirection('forward');
    setStack([...stack, node]);
    setActiveId(itemsOf(node.groups).find((item) => !item.groups)?.id ?? '');
  };

  // Going back lands on the entry you drilled out of, so the list you return to shows where you were.
  const handleBack = (depth: number) => {
    const leaving = stack[depth];
    if (!leaving) return;
    setDirection('back');
    setStack(stack.slice(0, depth));
    setActiveId(leaving.id);
  };

  // Sidebar's `side` is physical, so an RTL page pins it to the right.
  const sidebarSide = useDirection() === 'rtl' ? 'right' : 'left';

  return (
    <SidebarProvider>
      <Sidebar side={sidebarSide} variant="inset" collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip={WORKSPACE} onClick={() => handleBack(0)}>
                <span className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-sm text-sidebar-foreground">
                  <BrandMark className="size-5" />
                </span>
                <span className="grid min-w-0 flex-1 text-start leading-tight">
                  <span className="truncate font-semibold">{WORKSPACE}</span>
                  <span className="truncate text-xs text-sidebar-foreground/70">Workspace</span>
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent className="overflow-x-hidden">
          {/* Keyed by the open path so each list mounts fresh and plays its slide instead of updating in place. */}
          <div key={current?.id ?? 'root'} data-slot="app-shell-nav" className={cn('flex flex-col', SLIDE[direction])}>
            {current && (
              <SidebarGroup>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip={`Back to ${parentLabel}`} onClick={() => handleBack(stack.length - 1)}>
                      <ArrowLeft className="rtl:rotate-180" />
                      <span className="truncate">{parentLabel}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
            )}
            {groups.map((group, index) => (
              <SidebarGroup key={group.label ?? index}>
                {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          isActive={item.id === activeId}
                          aria-current={item.id === activeId ? 'page' : undefined}
                          tooltip={item.label}
                          onClick={() => handleOpen(item)}
                        >
                          <item.icon />
                          <span className="truncate">{item.label}</span>
                          {item.groups && <ChevronRight className="ms-auto rtl:rotate-180" />}
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </div>
        </SidebarContent>
        <SidebarRail />
      </Sidebar>

      <SidebarInset className="min-w-0">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-4">
          <SidebarTrigger className="-ms-1" />
          <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-5" />
          <Breadcrumb className="min-w-0">
            <BreadcrumbList className="flex-nowrap">
              <BreadcrumbItem className="hidden sm:inline-flex">
                <BreadcrumbLink
                  href="#"
                  onClick={(event) => {
                    event.preventDefault();
                    handleBack(0);
                  }}
                >
                  {WORKSPACE}
                </BreadcrumbLink>
              </BreadcrumbItem>
              {stack.map((node, depth) => (
                <React.Fragment key={node.id}>
                  <BreadcrumbSeparator className="hidden sm:block" />
                  <BreadcrumbItem className="hidden sm:inline-flex">
                    <BreadcrumbLink
                      href="#"
                      onClick={(event) => {
                        event.preventDefault();
                        handleBack(depth + 1);
                      }}
                    >
                      {node.label}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                </React.Fragment>
              ))}
              <BreadcrumbSeparator className="hidden sm:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>{activeLabel}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <main
          key={`${scopeLabel}-${activeId}`}
          data-slot="app-shell-main"
          className="flex min-w-0 flex-1 animate-in flex-col gap-6 p-4 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both fade-in motion-reduce:animate-none sm:p-6"
        >
          <div className="flex flex-col gap-1">
            <p className="text-xs text-muted-foreground uppercase">{scopeLabel}</p>
            <h1 className="text-2xl font-semibold tracking-tight">{activeLabel}</h1>
            <p className="text-sm text-muted-foreground">{summary}</p>
          </div>
          <dl data-slot="app-shell-stats" className="grid gap-4 sm:grid-cols-3">
            {scope.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-1 rounded-xl border border-border bg-card p-4">
                <dt className="text-sm text-muted-foreground">{stat.label}</dt>
                <dd className="text-2xl font-semibold tracking-tight tabular-nums">{stat.value}</dd>
                <dd className="text-xs text-muted-foreground">
                  <span dir="auto">{stat.note}</span>
                </dd>
              </div>
            ))}
          </dl>
          <section data-slot="app-shell-activity" aria-labelledby="app-shell-06-activity" className="flex flex-col">
            <h2 id="app-shell-06-activity" className="pb-3 text-sm font-medium">
              Recent activity
            </h2>
            <ul className="divide-y divide-border rounded-xl border border-border bg-card">
              {scope.events.map((event) => (
                <li key={`${event.who}-${event.what}`} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <span
                    aria-hidden
                    className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[0.6875rem] font-medium text-muted-foreground"
                  >
                    {initials(event.who)}
                  </span>
                  <p className="min-w-0 flex-1 truncate">
                    <span className="font-medium">{event.who}</span>{' '}
                    <span className="text-muted-foreground">{event.what}</span>
                  </p>
                  <span dir="auto" className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {event.when}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default AppShell06;
