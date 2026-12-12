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
  type LucideIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/base/ui/button';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

interface Tool {
  name: string;
  icon: LucideIcon;
  href: string;
}

const TOOLS: readonly Tool[] = [
  { name: 'Postgres', icon: Database, href: '#' },
  { name: 'GitHub', icon: GitBranch, href: '#' },
  { name: 'S3', icon: Cloud, href: '#' },
  { name: 'Cal.com', icon: Calendar, href: '#' },
  { name: 'Notion', icon: FileText, href: '#' },
  { name: 'Resend', icon: Mail, href: '#' },
  { name: 'Stripe', icon: CreditCard, href: '#' },
  { name: 'PagerDuty', icon: Bell, href: '#' },
] as const;

const MORE = 40;

const Integrations08 = () => {
  return (
    <section
      data-slot="integrations"
      className="bg-background py-20 sm:py-28"
      aria-labelledby="integrations-08-heading"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 text-center">
        <h2
          id="integrations-08-heading"
          style={stagger(1)}
          className={cn(ENTER, 'font-serif text-3xl font-medium tracking-tight text-balance sm:text-4xl')}
        >
          Works with the tools you already use
        </h2>

        <p style={stagger(2)} className={cn(ENTER, 'mt-4 max-w-md text-base text-pretty text-muted-foreground')}>
          Connect a tool once and Hirael keeps it in sync. No SDK, no glue code.
        </p>

        <ul
          data-slot="integrations-list"
          aria-label="Supported integrations"
          className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
        >
          {TOOLS.map((tool, index) => (
            <li key={tool.name} style={stagger(index, 40, 160)} className={ENTER}>
              <a
                href={tool.href}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card ps-3 pe-4 text-sm font-medium text-foreground shadow-xs transition-[border-color,background-color,transform] duration-150 ease-out hover:-translate-y-0.5 hover:border-foreground/20 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none"
              >
                <tool.icon aria-hidden className="size-4 text-muted-foreground" />
                {tool.name}
              </a>
            </li>
          ))}
          <li style={stagger(TOOLS.length, 40, 160)} className={ENTER}>
            <span className="inline-flex h-10 items-center rounded-full border border-dashed border-border px-4 text-sm text-muted-foreground tabular-nums">
              +{MORE} more
            </span>
          </li>
        </ul>

        <Button
          render={<a href="#" />}
          nativeButton={false}
          style={stagger(TOOLS.length + 1, 40, 160)}
          className={cn(ENTER, 'group mt-10')}
        >
          See all integrations
          <ArrowRight className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
        </Button>
      </div>
    </section>
  );
};

export default Integrations08;
