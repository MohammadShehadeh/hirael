'use client';

import * as React from 'react';
import {
  Bell,
  CalendarDays,
  ChevronsUpDown,
  CreditCard,
  KanbanSquare,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Settings as SettingsIcon,
  Users,
  type LucideIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  CommandPalette,
  CommandPaletteDialog,
  CommandPaletteEmpty,
  CommandPaletteGroup,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList,
  CommandPaletteTrigger,
} from '@/registry/hirael/bases/radix/components/command-palette';
import { ConfirmProvider } from '@/registry/hirael/bases/radix/components/confirm';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { useDirection } from '@/registry/hirael/bases/radix/ui/direction';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/hirael/bases/radix/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/hirael/bases/radix/ui/popover';
import { Separator } from '@/registry/hirael/bases/radix/ui/separator';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from '@/registry/hirael/bases/radix/ui/sidebar';

import { Billing } from './billing';
import { Customers } from './customers';
import { CUSTOMERS, NOTIFICATIONS } from './data';
import { Overview } from './overview';
import { Projects } from './projects';
import { Schedule } from './schedule';
import { Settings } from './settings';

type View = 'overview' | 'customers' | 'projects' | 'schedule' | 'billing' | 'settings';

interface ViewLink {
  id: View;
  label: string;
  description: string;
  icon: LucideIcon;
  badge?: string;
}

const WORKSPACE_VIEWS: readonly ViewLink[] = [
  { id: 'overview', label: 'Overview', description: 'How the business is doing this month.', icon: LayoutDashboard },
  {
    id: 'customers',
    label: 'Customers',
    description: 'Everyone with an account, highest revenue first.',
    icon: Users,
    badge: String(CUSTOMERS.length),
  },
  { id: 'projects', label: 'Projects', description: 'What the team is shipping this sprint.', icon: KanbanSquare },
  { id: 'schedule', label: 'Schedule', description: 'Calls, reviews and planning for the team.', icon: CalendarDays },
];

const ACCOUNT_VIEWS: readonly ViewLink[] = [
  { id: 'billing', label: 'Billing', description: 'Your plan, usage and invoices.', icon: CreditCard },
  { id: 'settings', label: 'Settings', description: 'Workspace, team and notifications.', icon: SettingsIcon },
];

const ALL_VIEWS = [...WORKSPACE_VIEWS, ...ACCOUNT_VIEWS];

const VIEW_CONTENT: Record<View, React.ComponentType> = {
  overview: Overview,
  customers: Customers,
  projects: Projects,
  schedule: Schedule,
  billing: Billing,
  settings: Settings,
};

interface ViewSwitchProps {
  view: View;
  onViewChange: (view: View) => void;
}

interface NavGroupProps extends ViewSwitchProps {
  label: string;
  links: readonly ViewLink[];
}

const NavGroup = ({ label, links, view, onViewChange }: NavGroupProps) => (
  <SidebarGroup>
    <SidebarGroupLabel>{label}</SidebarGroupLabel>
    <SidebarGroupContent>
      <SidebarMenu>
        {links.map((link) => (
          <SidebarMenuItem key={link.id}>
            <SidebarMenuButton
              isActive={view === link.id}
              tooltip={link.label}
              aria-current={view === link.id ? 'page' : undefined}
              onClick={() => onViewChange(link.id)}
            >
              <link.icon />
              <span>{link.label}</span>
            </SidebarMenuButton>
            {link.badge && <SidebarMenuBadge>{link.badge}</SidebarMenuBadge>}
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroupContent>
  </SidebarGroup>
);

interface ViewChangeProps {
  onViewChange: (view: View) => void;
}

const AccountMenu = ({ onViewChange }: ViewChangeProps) => (
  <SidebarMenu>
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton size="lg" tooltip="Mohammad Shehadeh">
            <span className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-medium text-foreground">
              MS
            </span>
            <span className="grid min-w-0 flex-1 text-start leading-tight">
              <span className="truncate text-sm font-medium">Mohammad Shehadeh</span>
              <span className="truncate text-xs text-muted-foreground">hello@hirael.com</span>
            </span>
            <ChevronsUpDown className="ms-auto size-4 shrink-0 text-muted-foreground" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" sideOffset={8} className="w-56">
          <DropdownMenuLabel>Signed in as Owner</DropdownMenuLabel>
          <DropdownMenuItem onSelect={() => onViewChange('settings')}>
            <SettingsIcon />
            Settings
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => onViewChange('billing')}>
            <CreditCard />
            Billing
          </DropdownMenuItem>
          <DropdownMenuItem>
            <LifeBuoy />
            Help and support
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            <LogOut />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  </SidebarMenu>
);

const AppSidebar = ({ view, onViewChange }: ViewSwitchProps) => {
  // Sidebar's `side` is physical, so an RTL page pins it to the right.
  const side = useDirection() === 'rtl' ? 'right' : 'left';

  return (
    <Sidebar side={side} collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" tooltip="Hirael">
              <span className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
                H
              </span>
              <span className="grid flex-1 text-start leading-tight">
                <span className="truncate text-sm font-semibold">Hirael</span>
                <span className="truncate text-xs text-muted-foreground">Team plan</span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavGroup label="Workspace" links={WORKSPACE_VIEWS} view={view} onViewChange={onViewChange} />
        <NavGroup label="Account" links={ACCOUNT_VIEWS} view={view} onViewChange={onViewChange} />
      </SidebarContent>
      <SidebarFooter>
        <AccountMenu onViewChange={onViewChange} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
};

const Notifications = () => {
  const [unreadIds, setUnreadIds] = React.useState(() => NOTIFICATIONS.slice(0, 2).map((item) => item.id));

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size="icon" aria-label={`Notifications, ${unreadIds.length} unread`}>
          <span className="relative">
            <Bell />
            {unreadIds.length > 0 && (
              <span aria-hidden className="absolute -end-0.5 -top-0.5 size-2 rounded-full bg-primary" />
            )}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2">
          <span className="text-sm font-medium">Notifications</span>
          <Button
            type="button"
            variant="link"
            size="sm"
            disabled={unreadIds.length === 0}
            onClick={() => setUnreadIds([])}
          >
            Mark all read
          </Button>
        </div>
        <ul className="flex flex-col divide-y divide-border">
          {NOTIFICATIONS.map((item) => (
            <li key={item.id} className="flex gap-3 px-4 py-3">
              <span
                aria-hidden
                className={cn('mt-1.5 size-2 shrink-0 rounded-full', unreadIds.includes(item.id) && 'bg-primary')}
              />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-sm font-medium">{item.title}</span>
                <span className="text-sm text-muted-foreground">{item.body}</span>
                <span className="text-xs text-muted-foreground">{item.when}</span>
              </span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
};

const JumpTo = ({ onViewChange }: ViewChangeProps) => (
  <CommandPalette>
    <CommandPaletteTrigger>
      <span>Search or jump to</span>
    </CommandPaletteTrigger>
    <CommandPaletteDialog title="Search Hirael" description="Jump to a page or a customer">
      <CommandPaletteInput placeholder="Type a page or customer" />
      <CommandPaletteList>
        <CommandPaletteEmpty>Nothing matches.</CommandPaletteEmpty>
        <CommandPaletteGroup heading="Pages">
          {ALL_VIEWS.map((link) => (
            <CommandPaletteItem key={link.id} label={link.label} onSelect={() => onViewChange(link.id)} />
          ))}
        </CommandPaletteGroup>
        <CommandPaletteGroup heading="Customers">
          {CUSTOMERS.slice(0, 8).map((customer) => (
            <CommandPaletteItem key={customer.id} label={customer.name} onSelect={() => onViewChange('customers')} />
          ))}
        </CommandPaletteGroup>
      </CommandPaletteList>
    </CommandPaletteDialog>
  </CommandPalette>
);

const SaasApp = () => {
  const [view, setView] = React.useState<View>('overview');
  const current = ALL_VIEWS.find((link) => link.id === view) ?? ALL_VIEWS[0];
  const Content = VIEW_CONTENT[view];

  return (
    <ConfirmProvider>
      <SidebarProvider data-slot="saas-app">
        <AppSidebar view={view} onViewChange={setView} />
        <SidebarInset className="min-w-0">
          <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur-md sm:px-4">
            <SidebarTrigger />
            <Separator orientation="vertical" className="mx-1 hidden data-[orientation=vertical]:h-5 sm:block" />
            <span className="hidden text-sm text-muted-foreground sm:inline">Hirael</span>
            <span aria-hidden className="hidden text-sm text-muted-foreground sm:inline">
              /
            </span>
            <span className="text-sm font-medium">{current.label}</span>
            <div className="ms-auto flex items-center gap-1.5">
              <div className="hidden w-64 md:block">
                <JumpTo onViewChange={setView} />
              </div>
              <Notifications />
            </div>
          </header>
          <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-semibold tracking-tight">{current.label}</h1>
              <p className="text-sm text-muted-foreground">{current.description}</p>
            </div>
            <div key={view} className="animate-in duration-300 fill-mode-both fade-in motion-reduce:animate-none">
              <Content />
            </div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </ConfirmProvider>
  );
};

export default SaasApp;
