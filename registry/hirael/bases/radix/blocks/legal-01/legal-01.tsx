'use client';

import * as React from 'react';
import { Printer } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

const SUMMARY = [
  'You own the code you install. Use it in as many projects as you like, including client work.',
  'You can’t resell the items on their own, as a kit or a template pack.',
  'We collect the least data we can, and never sell it.',
  'You can cancel any time. Refunds within 14 days, no questions asked.',
];

const SECTIONS = [
  {
    id: 'license',
    title: 'Your license',
    body: [
      'When you install an item, you get a perpetual, worldwide license to use, change and ship it inside your own products and your clients’ products.',
      'The license covers every project you work on. You don’t need a new license for each one, and it stays valid if you stop paying.',
    ],
  },
  {
    id: 'restrictions',
    title: 'What you can’t do',
    body: [
      'You can’t sell, sublicense or give away the items on their own, or as part of a kit, theme, template marketplace or code generator whose main value is the items themselves.',
      'You can’t claim you wrote them, and you can’t use the Hirael name to suggest we endorse your product.',
    ],
  },
  {
    id: 'accounts',
    title: 'Accounts',
    body: [
      'You’re responsible for what happens under your account. Keep your password safe and turn on two-factor sign-in.',
      'Team owners can add and remove members. When someone leaves, their access ends but the code they installed stays in your projects.',
    ],
  },
  {
    id: 'payments',
    title: 'Payments and refunds',
    body: [
      'Paid plans renew each month or year until you cancel. Prices include tax where the law requires it.',
      'If you ask within 14 days of a purchase, we refund it in full. After that, cancelling stops the next renewal.',
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy',
    body: [
      'We store your name, email and billing details to run your account. Payments go through our payment provider; we never see your full card number.',
      'We don’t sell your data or use it for advertising. You can export or delete it from your account settings at any time.',
    ],
  },
  {
    id: 'liability',
    title: 'Liability',
    body: [
      'The items are provided as they are. We test them carefully, but we can’t promise they’re free of every bug in every setup.',
      'Our total liability is limited to what you paid us in the twelve months before a claim.',
    ],
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    body: [
      'If we change these terms in a way that matters, we’ll email you at least 30 days before the change takes effect.',
      'Earlier versions stay available on request, so you can always see what you agreed to.',
    ],
  },
  {
    id: 'contact',
    title: 'Contact',
    body: ['Questions about these terms go to legal@hirael.com. Hirael, 24 Rainbow Street, Amman 11181, Jordan.'],
  },
];

const firstVisible = (entries: IntersectionObserverEntry[]) =>
  entries
    .filter((entry) => entry.isIntersecting)
    .toSorted((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];

/** The section nearest the top of the viewport, for marking its contents link. */
const useActiveSection = (articleRef: React.RefObject<HTMLDivElement | null>) => {
  const [activeId, setActiveId] = React.useState(SECTIONS[0].id);

  React.useEffect(() => {
    const root = articleRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = firstVisible(entries);
        if (visible) setActiveId(visible.target.id.replace('legal-', ''));
      },
      { rootMargin: '0px 0px -70% 0px' },
    );
    root.querySelectorAll('[data-slot="legal-section"]').forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [articleRef]);

  return activeId;
};

interface LegalContentsProps {
  activeId: string;
}

const LegalContents = ({ activeId }: LegalContentsProps) => (
  <nav aria-label="On this page" className="lg:sticky lg:top-6 lg:self-start print:hidden">
    <p className="mb-3 text-xs text-muted-foreground uppercase">On this page</p>
    <ol className="flex flex-col gap-0.5 border-s border-border">
      {SECTIONS.map((section, index) => (
        <li key={section.id}>
          <a
            href={`#legal-${section.id}`}
            aria-current={activeId === section.id ? 'location' : undefined}
            className={cn(
              '-ms-px flex gap-2 border-s py-1 ps-3 text-sm transition-colors',
              activeId === section.id
                ? 'border-foreground font-medium text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            <span className="tabular-nums">{index + 1}.</span>
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  </nav>
);

const LegalSummary = () => (
  <aside
    aria-labelledby="legal-summary"
    style={stagger(2)}
    className={cn(ENTER, 'flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-5 sm:p-6')}
  >
    <h3 id="legal-summary" className="font-semibold">
      The short version
    </h3>
    <ul className="flex list-disc flex-col gap-2 ps-5 text-sm text-muted-foreground marker:text-foreground/40">
      {SUMMARY.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
    <p className="text-xs text-muted-foreground">
      This summary helps you read the terms. The full text below is what applies.
    </p>
  </aside>
);

const Legal01 = () => {
  const articleRef = React.useRef<HTMLDivElement>(null);
  const activeId = useActiveSection(articleRef);

  return (
    <section data-slot="legal" className="bg-background px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-12">
        <header data-slot="legal-header" className="flex flex-col gap-4 border-b border-border pb-10">
          <h2 className={cn(ENTER, 'text-3xl font-semibold tracking-tight text-balance sm:text-4xl')}>
            Terms of service
          </h2>
          <div
            style={stagger(1)}
            className={cn(ENTER, 'flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground')}
          >
            <p>
              Last updated <time dateTime="2027-01-04">January 4, 2027</time>. Effective for all accounts from February
              3, 2027.
            </p>
            <Button type="button" variant="outline" size="sm" className="print:hidden" onClick={() => window.print()}>
              <Printer />
              Print
            </Button>
          </div>
        </header>
        <div className="grid gap-12 lg:grid-cols-[14rem_1fr]">
          <LegalContents activeId={activeId} />
          <div ref={articleRef} className="flex max-w-2xl min-w-0 flex-col gap-12">
            <LegalSummary />
            {SECTIONS.map((section, index) => (
              <section
                key={section.id}
                id={`legal-${section.id}`}
                data-slot="legal-section"
                aria-labelledby={`legal-${section.id}-title`}
                className="flex scroll-mt-8 flex-col gap-3"
              >
                <h3 id={`legal-${section.id}-title`} className="flex gap-3 text-lg font-semibold tracking-tight">
                  <span className="text-muted-foreground tabular-nums">{index + 1}.</span>
                  {section.title}
                </h3>
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="text-sm leading-relaxed text-pretty text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Legal01;
