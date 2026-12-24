'use client';

import * as React from 'react';
import {
  CalendarDays,
  Check,
  GitMerge,
  Link2,
  MapPin,
  MessageSquare,
  Rocket,
  Search,
  Star,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  CalendarHeatmap,
  CalendarHeatmapLegend,
  type CalendarHeatmapDatum,
} from '@/registry/hirael/bases/radix/components/calendar-heatmap';
import { Avatar, AvatarFallback } from '@/registry/hirael/bases/radix/ui/avatar';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/hirael/bases/radix/ui/input-group';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/registry/hirael/bases/radix/ui/tabs';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in zoom-in-95 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

const GithubIcon = (props: React.SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...props}>
      <path
        fill="currentColor"
        d="M12 2C6.48 2 2 6.58 2 12.22c0 4.5 2.87 8.32 6.84 9.67.5.1.68-.22.68-.49 0-.24-.01-.87-.01-1.7-2.78.61-3.37-1.36-3.37-1.36-.45-1.18-1.11-1.49-1.11-1.49-.91-.63.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.9 1.56 2.35 1.11 2.92.85.09-.66.35-1.11.63-1.37-2.22-.26-4.55-1.13-4.55-5.04 0-1.11.39-2.02 1.03-2.74-.1-.26-.45-1.3.1-2.7 0 0 .84-.27 2.75 1.04A9.4 9.4 0 0 1 12 7.04c.85 0 1.7.12 2.5.34 1.9-1.31 2.74-1.04 2.74-1.04.55 1.4.2 2.44.1 2.7.64.72 1.03 1.63 1.03 2.74 0 3.92-2.34 4.78-4.57 5.03.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.04 10.04 0 0 0 22 12.22C22 6.58 17.52 2 12 2Z"
      />
    </svg>
  );
};

const LinkedinIcon = (props: React.SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...props}>
      <path
        fill="currentColor"
        d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.8 0 0 .78 0 1.74v20.52C0 23.22.8 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.74V1.74C24 .78 23.2 0 22.22 0Z"
      />
    </svg>
  );
};

const XIcon = (props: React.SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...props}>
      <path
        fill="currentColor"
        d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z"
      />
    </svg>
  );
};

const PROFILE = {
  name: 'Mohammad Shehadeh',
  handle: 'mshehadeh',
  initials: 'MS',
  role: 'Design engineer at Hirael',
  bio: 'I build interfaces that hold up in real products, and write down how. Currently working on components for booking, billing and data-heavy screens.',
  location: 'Dubai',
  website: 'hirael.com',
  joined: 'Joined March 2021',
  followers: 2318,
  following: 184,
};

const SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/mohammadshehadeh', icon: GithubIcon },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/mohammadshhadeh', icon: LinkedinIcon },
  { label: 'X', href: 'https://x.com/_mshehadeh', icon: XIcon },
] as const;

interface Project {
  name: string;
  description: string;
  stars: number;
  updated: string;
  pinned?: boolean;
}

const PROJECTS: readonly Project[] = [
  {
    name: 'hirael',
    description: 'The components shadcn/ui does not ship, as source you own.',
    stars: 1840,
    updated: 'Updated today',
    pinned: true,
  },
  {
    name: 'time-slot-picker',
    description: 'A calendar and a grid of free times, with arrow keys that mirror in RTL.',
    stars: 412,
    updated: 'Updated 3 days ago',
    pinned: true,
  },
  {
    name: 'calendar-heatmap',
    description: 'A year of activity as a grid, with tooltips and a legend.',
    stars: 268,
    updated: 'Updated last week',
    pinned: true,
  },
  {
    name: 'rtl-checklist',
    description: 'What to check before you ship a right-to-left interface.',
    stars: 531,
    updated: 'Updated last month',
    pinned: true,
  },
  {
    name: 'token-audit',
    description: 'Finds raw colors and one-off spacing in a Tailwind codebase.',
    stars: 96,
    updated: 'Updated 2 months ago',
  },
  {
    name: 'form-patterns',
    description: 'Validation, error focus and async submit, written up with examples.',
    stars: 154,
    updated: 'Updated 3 months ago',
  },
];

interface Activity {
  icon: LucideIcon;
  text: string;
  target: string;
  when: string;
}

const ACTIVITY: readonly Activity[] = [
  { icon: Rocket, text: 'Released', target: 'hirael 8.10.0', when: '2 hours ago' },
  { icon: GitMerge, text: 'Merged a pull request in', target: 'time-slot-picker', when: 'Yesterday' },
  { icon: Star, text: 'Starred', target: 'react-day-picker', when: '2 days ago' },
  { icon: MessageSquare, text: 'Answered a question in', target: 'hirael discussions', when: '4 days ago' },
  { icon: GitMerge, text: 'Merged a pull request in', target: 'calendar-heatmap', when: 'Last week' },
];

const LAST_DAY = new Date(2026, 11, 12);

// A seeded generator keeps the graph identical on the server and in the browser.
const buildContributions = (days: number): CalendarHeatmapDatum[] => {
  let state = 2021;
  const next = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;

    return state / 4294967296;
  };

  return Array.from({ length: days }, (_, i) => {
    const date = new Date(LAST_DAY.getFullYear(), LAST_DAY.getMonth(), LAST_DAY.getDate() - (days - 1 - i));
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const roll = next();
    const value = roll < (weekend ? 0.7 : 0.2) ? 0 : Math.ceil(next() * (weekend ? 4 : 12));

    return { date, value };
  });
};

const CONTRIBUTIONS = buildContributions(365);
const CONTRIBUTION_TOTAL = CONTRIBUTIONS.reduce((sum, day) => sum + day.value, 0);

const count = new Intl.NumberFormat('en-US');
const tooltipDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

interface ProjectCardProps {
  project: Project;
}

const ProjectCard = ({ project }: ProjectCardProps) => {
  return (
    <a
      href="#"
      data-slot="profile-project"
      className="group flex flex-col gap-2 rounded-lg border border-border bg-card p-4 transition-colors duration-150 hover:border-foreground/20 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <span className="text-sm font-medium group-hover:underline group-hover:underline-offset-4">{project.name}</span>
      <span className="line-clamp-2 text-sm text-pretty text-muted-foreground">{project.description}</span>
      <span className="mt-auto flex items-center gap-4 pt-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1 tabular-nums">
          <Star aria-hidden className="size-3.5" />
          {count.format(project.stars)}
        </span>
        <span>{project.updated}</span>
      </span>
    </a>
  );
};

const Profile01 = () => {
  const [following, setFollowing] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const copyTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  React.useEffect(() => () => clearTimeout(copyTimer.current), []);

  const followers = PROFILE.followers + (following ? 1 : 0);
  const needle = query.trim().toLowerCase();
  const matches = PROJECTS.filter(
    (project) => !needle || `${project.name} ${project.description}`.toLowerCase().includes(needle),
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${PROFILE.website}/@${PROFILE.handle}`);
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const stats = [
    { label: 'Followers', value: followers },
    { label: 'Following', value: PROFILE.following },
    { label: 'Projects', value: PROJECTS.length },
  ];

  return (
    <section data-slot="profile" className="bg-background px-4 py-10 sm:px-6 md:py-16">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header data-slot="profile-header" className={cn(ENTER, 'flex flex-col')}>
          <div
            aria-hidden
            className="h-28 rounded-xl border border-border bg-muted bg-[radial-gradient(120%_140%_at_0%_0%,color-mix(in_oklch,var(--primary)_18%,transparent),transparent_60%)] sm:h-36"
          />
          <div className="flex flex-col gap-5 px-1 sm:px-4">
            <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
              <span className="rounded-full ring-4 ring-background">
                <Avatar className="size-20 sm:size-24">
                  <AvatarFallback>
                    <span className="text-xl font-semibold">{PROFILE.initials}</span>
                  </AvatarFallback>
                </Avatar>
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={copied ? 'Profile link copied' : 'Copy profile link'}
                  onClick={handleCopy}
                >
                  <span key={copied ? 'copied' : 'idle'} className={cn(SWAP, 'inline-flex')}>
                    {copied ? <Check aria-hidden /> : <Link2 aria-hidden />}
                  </span>
                </Button>
                <Button type="button" variant="outline">
                  <MessageSquare aria-hidden />
                  Message
                </Button>
                <Button
                  type="button"
                  variant={following ? 'secondary' : 'default'}
                  aria-pressed={following}
                  onClick={() => setFollowing(!following)}
                >
                  <span key={following ? 'on' : 'off'} className={cn(SWAP, 'inline-flex items-center gap-2')}>
                    {following ? <Check aria-hidden /> : <UserPlus aria-hidden />}
                    {following ? 'Following' : 'Follow'}
                  </span>
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-semibold tracking-tight">{PROFILE.name}</h2>
              <p className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                <span dir="ltr">@{PROFILE.handle}</span>
                <span>{PROFILE.role}</span>
              </p>
            </div>
            <p className="max-w-2xl text-sm text-pretty">{PROFILE.bio}</p>

            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <MapPin aria-hidden className="size-4" />
                {PROFILE.location}
              </li>
              <li className="flex items-center gap-1.5">
                <Link2 aria-hidden className="size-4" />
                <a href="#" className="text-foreground underline-offset-4 hover:underline">
                  {PROFILE.website}
                </a>
              </li>
              <li className="flex items-center gap-1.5">
                <CalendarDays aria-hidden className="size-4" />
                {PROFILE.joined}
              </li>
              {SOCIALS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    aria-label={social.label}
                    className="flex items-center rounded-sm transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <social.icon className="size-4" />
                  </a>
                </li>
              ))}
            </ul>

            <dl data-slot="profile-stats" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {stats.map((stat) => (
                <div key={stat.label} className="flex items-baseline gap-1.5">
                  <dd className="font-semibold tabular-nums">{count.format(stat.value)}</dd>
                  <dt className="text-muted-foreground">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </header>

        <Tabs defaultValue="overview" style={stagger(1, 60, 120)} className={ENTER}>
          <div className="border-b border-border">
            <TabsList variant="line" className="w-full justify-start">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="projects">Projects</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview" className="mt-4">
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">Pinned</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {PROJECTS.filter((project) => project.pinned).map((project) => (
                    <ProjectCard key={project.name} project={project} />
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">
                  <span dir="auto">
                    <span className="tabular-nums">{count.format(CONTRIBUTION_TOTAL)}</span> contributions in the last
                    year
                  </span>
                </h3>
                <div className="flex flex-col gap-2 overflow-x-auto rounded-lg border border-border bg-card p-4">
                  <CalendarHeatmap
                    data={CONTRIBUTIONS}
                    endDate={LAST_DAY}
                    months={12}
                    tooltipFormatter={(date, value) =>
                      `${value} contribution${value === 1 ? '' : 's'} on ${tooltipDate.format(date)}`
                    }
                  />
                  <CalendarHeatmapLegend lessLabel="Less" moreLabel="More" />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="projects" className="mt-4">
            <div className="flex flex-col gap-4">
              <InputGroup className="max-w-sm">
                <InputGroupAddon>
                  <Search aria-hidden />
                </InputGroupAddon>
                <InputGroupInput
                  type="search"
                  aria-label="Find a project"
                  placeholder="Find a project"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </InputGroup>
              {matches.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {matches.map((project) => (
                    <ProjectCard key={project.name} project={project} />
                  ))}
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                  No project matches &ldquo;{query.trim()}&rdquo;.
                </p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="activity" className="mt-4">
            <ol className="flex flex-col">
              {ACTIVITY.map((item, index) => (
                <li key={`${item.target}-${item.when}`} className="relative flex gap-3 pb-6 last:pb-0">
                  {index < ACTIVITY.length - 1 && (
                    <span
                      aria-hidden
                      className="absolute start-4 top-9 bottom-1 w-px -translate-x-1/2 bg-border rtl:translate-x-1/2"
                    />
                  )}
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground">
                    <item.icon aria-hidden className="size-4" />
                  </span>
                  <p className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 pt-1.5 text-sm">
                    <span>
                      <span className="text-muted-foreground">{item.text}</span>{' '}
                      <a href="#" className="font-medium underline-offset-4 hover:underline">
                        {item.target}
                      </a>
                    </span>
                    <span className="text-xs text-muted-foreground">{item.when}</span>
                  </p>
                </li>
              ))}
            </ol>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default Profile01;
