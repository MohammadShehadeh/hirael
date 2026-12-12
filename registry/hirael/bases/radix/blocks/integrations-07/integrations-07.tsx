'use client';

import * as React from 'react';
import {
  ArrowRight,
  Bell,
  Calendar,
  Cloud,
  CreditCard,
  Database,
  FileText,
  GitBranch,
  Mail,
  Webhook,
  type LucideIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

interface Tool {
  name: string;
  kind: string;
  /** What the connection does, in one sentence. */
  summary: string;
  icon: LucideIcon;
}

const TOOLS: readonly Tool[] = [
  { name: 'Postgres', kind: 'Database', summary: 'Mirror tables in both directions on every change.', icon: Database },
  { name: 'GitHub', kind: 'Source', summary: 'Open a pull request when a record changes.', icon: GitBranch },
  { name: 'S3', kind: 'Storage', summary: 'Store exports and attachments in your own bucket.', icon: Cloud },
  { name: 'Cal.com', kind: 'Scheduling', summary: 'Turn booked meetings into tasks with an owner.', icon: Calendar },
  { name: 'Notion', kind: 'Docs', summary: 'Keep specs and their status side by side.', icon: FileText },
  { name: 'Resend', kind: 'Email', summary: 'Send a digest when the things you follow move.', icon: Mail },
  { name: 'Stripe', kind: 'Billing', summary: 'Attach plans and invoices to every account.', icon: CreditCard },
  { name: 'PagerDuty', kind: 'On-call', summary: 'Page the owner when a check fails twice.', icon: Bell },
  { name: 'Webhooks', kind: 'Custom', summary: 'POST any event to a URL you control.', icon: Webhook },
] as const;

const INTERVAL = 2400;

const SWAP =
  'animate-in fade-in slide-in-from-bottom-1 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const Integrations07 = () => {
  const [active, setActive] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const id = setInterval(() => setActive((current) => (current + 1) % TOOLS.length), INTERVAL);

    return () => clearInterval(id);
  }, [paused]);

  const featured = TOOLS[active];
  const ActiveIcon = featured.icon;

  return (
    <section
      data-slot="integrations"
      className="bg-background py-20 sm:py-28"
      aria-labelledby="integrations-07-heading"
    >
      <div className="mx-auto w-full max-w-5xl px-4">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div data-slot="integrations-header" className="flex flex-col items-start">
            <h2
              id="integrations-07-heading"
              style={stagger(1)}
              className={cn(ENTER, 'font-serif text-4xl font-medium tracking-tight text-balance sm:text-5xl')}
            >
              Bring your favorite tools together
            </h2>
            <p style={stagger(2)} className={cn(ENTER, 'mt-4 max-w-md text-base text-pretty text-muted-foreground')}>
              Hirael connects with the apps you already use, so your data and your team move as one. Add a tool in
              seconds and it starts syncing right away.
            </p>
            <Button asChild style={stagger(3)} className={cn(ENTER, 'group mt-8')}>
              <a href="#">
                Browse integrations
                <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
              </a>
            </Button>
          </div>

          <div
            data-slot="integrations-grid"
            style={stagger(2, 60, 120)}
            className={cn(ENTER, 'mx-auto flex w-full max-w-sm flex-col gap-9')}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <ul aria-label="Supported integrations" className="grid w-full grid-cols-3 gap-3">
              {TOOLS.map((tool, index) => (
                <li key={tool.name} className="nth-[3n+2]:translate-y-4">
                  <button
                    type="button"
                    aria-pressed={index === active}
                    data-active={index === active || undefined}
                    onClick={() => setActive(index)}
                    className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card text-muted-foreground shadow-xs transition-[color,transform,box-shadow,border-color] duration-300 ease-out hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none data-active:scale-[1.06] data-active:border-primary/50 data-active:bg-primary/10 data-active:text-primary data-active:shadow-lg"
                  >
                    <tool.icon aria-hidden className="size-6 sm:size-7" />
                    <span className="text-xs font-medium">{tool.name}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div
              data-slot="integrations-detail"
              className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-xs"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                <ActiveIcon aria-hidden className="size-4.5" />
              </span>
              <div key={featured.name} className={cn(SWAP, 'flex min-w-0 flex-col gap-0.5')}>
                <p className="text-sm font-medium">
                  {featured.name} <span className="font-normal text-muted-foreground">{featured.kind}</span>
                </p>
                <p className="text-sm text-pretty text-muted-foreground">{featured.summary}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Integrations07;
