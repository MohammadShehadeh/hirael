import { Bell, Calendar, Cloud, CreditCard, Database, FileText, GitBranch, Mail, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

interface Tool {
  name: string;
  /** What the tool is for, shown under its name. */
  kind: string;
  icon: LucideIcon;
  href: string;
}

const TOOLS: readonly Tool[] = [
  { name: 'Postgres', kind: 'Database', icon: Database, href: '#' },
  { name: 'GitHub', kind: 'Source', icon: GitBranch, href: '#' },
  { name: 'S3', kind: 'Storage', icon: Cloud, href: '#' },
  { name: 'Cal.com', kind: 'Scheduling', icon: Calendar, href: '#' },
  { name: 'Notion', kind: 'Docs', icon: FileText, href: '#' },
  { name: 'Resend', kind: 'Email', icon: Mail, href: '#' },
  { name: 'Stripe', kind: 'Billing', icon: CreditCard, href: '#' },
  { name: 'PagerDuty', kind: 'On-call', icon: Bell, href: '#' },
] as const;

const MIDDLE = (TOOLS.length - 1) / 2;

const drop = (index: number) => `${Math.round((index - MIDDLE) ** 2 * 4.5)}px`;

const Integrations06 = () => {
  return (
    <section
      data-slot="integrations"
      className="relative isolate overflow-hidden bg-background py-20 sm:py-28"
      aria-labelledby="integrations-06-heading"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)] bg-size-[44px_44px] opacity-50"
      />

      <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 text-center">
        <h2
          id="integrations-06-heading"
          style={stagger(1)}
          className={cn(ENTER, 'font-serif text-4xl font-medium tracking-tight text-balance sm:text-5xl')}
        >
          Built to work with everything you use
        </h2>
        <p style={stagger(2)} className={cn(ENTER, 'mt-4 max-w-xl text-base text-pretty text-muted-foreground')}>
          From the tools your team relies on every day to the ones you will adopt next, Hirael plugs into your whole
          ecosystem.
        </p>
      </div>

      <ul
        data-slot="integrations-list"
        aria-label="Supported integrations"
        className="mx-auto mt-12 flex max-w-5xl flex-wrap items-start justify-center gap-4 px-4 pb-10 sm:mt-20 sm:gap-5"
      >
        {TOOLS.map((tool, index) => (
          <li
            key={tool.name}
            // React's CSSProperties type has no custom properties.
            style={{ ...stagger(index, 60, 200), '--drop': drop(index) } as React.CSSProperties}
            className={cn(ENTER, 'sm:mt-(--drop)')}
          >
            <a
              href={tool.href}
              className="group flex w-20 flex-col items-center gap-2.5 rounded-2xl outline-none sm:w-24"
            >
              <span className="flex size-16 items-center justify-center rounded-2xl border border-border bg-card text-muted-foreground shadow-xs transition-[color,transform,box-shadow] duration-200 ease-out group-hover:-translate-y-1.5 group-hover:text-foreground group-hover:shadow-lg group-focus-visible:-translate-y-1.5 group-focus-visible:text-foreground group-focus-visible:ring-2 group-focus-visible:ring-ring motion-reduce:transition-none sm:size-20 sm:rounded-3xl">
                <tool.icon aria-hidden className="size-7 sm:size-8" />
              </span>
              <span className="flex flex-col items-center gap-0.5">
                <span className="text-sm font-medium">{tool.name}</span>
                <span className="text-xs text-muted-foreground">{tool.kind}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Integrations06;
