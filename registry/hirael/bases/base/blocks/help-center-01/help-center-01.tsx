'use client';

import * as React from 'react';
import { ArrowRight, BookOpen, CreditCard, LifeBuoy, Mail, Plug, Search, ShieldCheck, Users } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/registry/hirael/bases/base/ui/accordion';
import { Button } from '@/registry/hirael/bases/base/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/hirael/bases/base/ui/input-group';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in slide-in-from-bottom-2 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

interface Topic {
  id: string;
  title: string;
  description: string;
  icon: typeof BookOpen;
  articles: string[];
}

const TOPICS: Topic[] = [
  {
    id: 'start',
    title: 'Getting started',
    description: 'Install your first item and set up your theme.',
    icon: BookOpen,
    articles: [
      'Install an item with the shadcn CLI',
      'Pick between Radix and Base UI',
      'Set up dark mode',
      'Turn on right-to-left layouts',
    ],
  },
  {
    id: 'billing',
    title: 'Billing',
    description: 'Plans, invoices, refunds and tax.',
    icon: CreditCard,
    articles: ['Change your plan', 'Download an invoice', 'Ask for a refund', 'Add a VAT number'],
  },
  {
    id: 'team',
    title: 'Team and access',
    description: 'Invite people and manage roles.',
    icon: Users,
    articles: ['Invite a teammate', 'Roles and permissions', 'Remove someone from your team'],
  },
  {
    id: 'integrations',
    title: 'Integrations',
    description: 'Connect Figma, GitHub and your CI.',
    icon: Plug,
    articles: ['Sync tokens from Figma', 'Open pull requests from the CLI', 'Run checks in CI'],
  },
  {
    id: 'security',
    title: 'Security',
    description: 'Sign-in, sessions and data handling.',
    icon: ShieldCheck,
    articles: ['Turn on two-factor sign-in', 'Sign out of every device', 'Where your data is stored'],
  },
];

const allArticles = TOPICS.flatMap((topic) => topic.articles.map((title) => ({ title, topic: topic.title })));

const POPULAR = [
  {
    question: 'Do I need a paid plan to use the free items?',
    answer:
      'No. Free items install with the shadcn CLI and stay yours. A paid plan adds templates and priority support.',
  },
  {
    question: 'Will items match my own theme?',
    answer:
      'Yes. Every item uses your existing shadcn tokens, so colours, radius and fonts follow your theme without edits.',
  },
  {
    question: 'How do I get a refund?',
    answer:
      'Write to us within 14 days of buying and we refund in full, no questions asked. Refunds reach your card in 5 to 10 days.',
  },
  {
    question: 'Can I use items in client work?',
    answer: 'Yes, in as many client projects as you like. You can’t resell the items on their own as a kit.',
  },
];

const highlight = (text: string, needle: string) => {
  const index = text.toLowerCase().indexOf(needle);
  if (!needle || index === -1) return text;

  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-sm bg-primary/15 text-foreground">{text.slice(index, index + needle.length)}</mark>
      {text.slice(index + needle.length)}
    </>
  );
};

interface SearchResultsProps {
  query: string;
  onClear: () => void;
}

const SearchResults = ({ query, onClear }: SearchResultsProps) => {
  const needle = query.trim().toLowerCase();
  const results = allArticles.filter((article) => article.title.toLowerCase().includes(needle));

  return (
    <div className={cn(SWAP, 'mx-auto flex w-full max-w-xl flex-col gap-3')}>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {results.length === 0
          ? `No articles match “${query.trim()}”.`
          : `${results.length} ${results.length === 1 ? 'article' : 'articles'}`}
      </p>
      {results.length > 0 && (
        <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card">
          {results.map((article) => (
            <li key={article.title}>
              <a
                href="#"
                className="group flex items-center justify-between gap-4 px-4 py-3 transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted/50"
              >
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{highlight(article.title, needle)}</span>
                  <span className="text-xs text-muted-foreground">{article.topic}</span>
                </span>
                <ArrowRight
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                />
              </a>
            </li>
          ))}
        </ul>
      )}
      {results.length === 0 && (
        <Button type="button" variant="outline" onClick={onClear}>
          Clear search
        </Button>
      )}
    </div>
  );
};

interface TopicCardProps {
  topic: Topic;
}

const TopicCard = ({ topic }: TopicCardProps) => {
  const Icon = topic.icon;

  return (
    <a
      href="#"
      className="group flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-5 transition-colors outline-none hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Icon aria-hidden className="size-5 text-muted-foreground transition-colors group-hover:text-foreground" />
      <span className="flex flex-col gap-1">
        <span className="font-medium">{topic.title}</span>
        <span className="text-sm text-muted-foreground">{topic.description}</span>
      </span>
      <span className="mt-auto text-xs text-muted-foreground tabular-nums">{topic.articles.length} articles</span>
    </a>
  );
};

const TopicGrid = () => (
  <ul aria-label="Topics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {TOPICS.map((topic, index) => (
      <li key={topic.id} style={stagger(index, 50, 180)} className={ENTER}>
        <TopicCard topic={topic} />
      </li>
    ))}
    <li style={stagger(TOPICS.length, 50, 180)} className={ENTER}>
      <div className="flex h-full flex-col gap-3 rounded-xl border border-dashed border-border p-5">
        <LifeBuoy aria-hidden className="size-5 text-muted-foreground" />
        <span className="flex flex-col gap-1">
          <span className="font-medium">Still stuck?</span>
          <span className="text-sm text-muted-foreground">
            Write to us and a person replies, usually within four working hours.
          </span>
        </span>
        <Button
          size="sm"
          className="mt-auto self-start"
          render={<a href="mailto:hello@hirael.com" />}
          nativeButton={false}
        >
          <Mail />
          Contact support
        </Button>
      </div>
    </li>
  </ul>
);

const PopularQuestions = () => (
  <div className="grid gap-8 md:grid-cols-[16rem_1fr]">
    <div className="flex flex-col gap-2">
      <h3 className="text-lg font-semibold tracking-tight">Popular questions</h3>
      <p className="text-sm text-muted-foreground">What people ask most this month.</p>
    </div>
    <Accordion>
      {POPULAR.map((item, index) => (
        <AccordionItem key={item.question} value={`question-${index}`}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  </div>
);

const HelpCenter01 = () => {
  const [query, setQuery] = React.useState('');

  return (
    <section data-slot="help-center" className="bg-background px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-14">
        <div
          data-slot="help-center-search"
          className="mx-auto flex w-full max-w-xl flex-col items-center gap-5 text-center"
        >
          <h2 className={cn(ENTER, 'text-3xl font-semibold tracking-tight text-balance sm:text-4xl')}>
            How can we help?
          </h2>
          <div style={stagger(1)} className={cn(ENTER, 'w-full')}>
            <InputGroup className="h-11">
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                aria-label="Search help articles"
                placeholder="Search articles, like “refund” or “dark mode”"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </InputGroup>
          </div>
          <p style={stagger(2)} className={cn(ENTER, 'text-sm text-muted-foreground')}>
            {allArticles.length} articles in {TOPICS.length} topics
          </p>
        </div>
        {query.trim() && <SearchResults key="results" query={query} onClear={() => setQuery('')} />}
        {!query.trim() && (
          <div key="topics" className="flex flex-col gap-14">
            <TopicGrid />
            <PopularQuestions />
          </div>
        )}
      </div>
    </section>
  );
};

export default HelpCenter01;
