'use client';

import * as React from 'react';
import { BookOpen, Menu, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { TableOfContents } from '@/registry/hirael/bases/radix/components/toc';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

import { DOC_PAGES, GROUPS, headingsOf, slugify } from './data';
import { DocArticle } from './doc-article';
import { DocSearch } from './doc-search';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-2 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

interface HeadingTracking {
  articleRef: React.RefObject<HTMLElement | null>;
  pendingHeadingRef: React.RefObject<string | null>;
  slug: string;
  onActiveChange: (id: string) => void;
}

const firstVisible = (entries: IntersectionObserverEntry[]) =>
  entries
    .filter((entry) => entry.isIntersecting)
    .toSorted((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];

/** Gives the page's markdown headings ids, lands on a pending heading, and reports which one is in view. */
const useHeadingTracking = ({ articleRef, pendingHeadingRef, slug, onActiveChange }: HeadingTracking) => {
  React.useEffect(() => {
    const article = articleRef.current;
    if (!article) return;

    // Markdown renders plain headings; ids are added after render so contents links and search can land on them.
    const elements = [...article.querySelectorAll('[data-slot="markdown"] h2')];
    elements.forEach((element) => {
      element.id = slugify(element.textContent ?? '');
      element.classList.add('scroll-mt-20');
    });
    const pending = pendingHeadingRef.current;
    pendingHeadingRef.current = null;
    if (pending) document.getElementById(pending)?.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0 });

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = firstVisible(entries);
        if (visible) onActiveChange(visible.target.id);
      },
      { rootMargin: '0px 0px -70% 0px' },
    );
    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [articleRef, pendingHeadingRef, slug, onActiveChange]);
};

interface DocsNavProps {
  slug: string;
  onOpen: (slug: string) => void;
}

const DocsNav = ({ slug, onOpen }: DocsNavProps) => (
  <nav aria-label="Docs" className="flex flex-col gap-6">
    {GROUPS.map((group) => (
      <div key={group} className="flex flex-col gap-1">
        <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">{group}</p>
        {DOC_PAGES.filter((item) => item.group === group).map((item) => (
          <button
            key={item.slug}
            type="button"
            aria-current={item.slug === slug ? 'page' : undefined}
            onClick={() => onOpen(item.slug)}
            className={cn(
              'flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-start text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
              item.slug === slug
                ? 'bg-muted font-medium text-foreground'
                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
            )}
          >
            {item.title}
            {item.isNew && <Badge variant="secondary">New</Badge>}
          </button>
        ))}
      </div>
    ))}
  </nav>
);

interface DocsHeaderProps {
  isNavOpen: boolean;
  onNavToggle: () => void;
  onOpen: (slug: string, heading?: string) => void;
}

const DocsHeader = ({ isNavOpen, onNavToggle, onOpen }: DocsHeaderProps) => (
  <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
    <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-3 px-4 sm:px-6">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={isNavOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={isNavOpen}
        className="lg:hidden"
        onClick={onNavToggle}
      >
        {isNavOpen ? <X /> : <Menu />}
      </Button>
      <button
        type="button"
        onClick={() => onOpen(DOC_PAGES[0].slug)}
        className="flex shrink-0 items-center gap-2 text-sm font-semibold"
      >
        <BookOpen aria-hidden className="size-4" />
        Hirael Docs
      </button>
      <span className="max-sm:hidden">
        <Badge variant="outline">v8.11</Badge>
      </span>
      <nav aria-label="Sections" className="ms-4 hidden items-center gap-1 md:flex">
        <Button type="button" variant="ghost" size="sm" onClick={() => onOpen('introduction')}>
          Guides
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => onOpen('data-grid')}>
          Components
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => onOpen('changelog')}>
          Changelog
        </Button>
      </nav>
      <div className="ms-auto flex max-w-64 min-w-0 flex-1 justify-end">
        <DocSearch onSelect={onOpen} />
      </div>
    </div>
  </header>
);

const DocsSite = () => {
  const [slug, setSlug] = React.useState(DOC_PAGES[0].slug);
  const [activeHeading, setActiveHeading] = React.useState<string | null>(null);
  const [isNavOpen, setIsNavOpen] = React.useState(false);
  const articleRef = React.useRef<HTMLElement>(null);
  const pendingHeadingRef = React.useRef<string | null>(null);

  const index = DOC_PAGES.findIndex((page) => page.slug === slug);
  const page = DOC_PAGES[index];
  const tocItems = headingsOf(page.body).map((heading) => ({ ...heading, level: 2 }));

  useHeadingTracking({ articleRef, pendingHeadingRef, slug, onActiveChange: setActiveHeading });

  const handleOpen = (nextSlug: string, heading?: string) => {
    setIsNavOpen(false);
    setActiveHeading(null);
    if (nextSlug !== slug) {
      pendingHeadingRef.current = heading ?? null;
      setSlug(nextSlug);

      return;
    }
    if (heading) document.getElementById(heading)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };

  return (
    <div data-slot="docs-site" className="min-h-svh bg-background text-foreground">
      <DocsHeader isNavOpen={isNavOpen} onNavToggle={() => setIsNavOpen(!isNavOpen)} onOpen={handleOpen} />
      {isNavOpen && (
        <div className="fixed inset-x-0 top-14 bottom-0 z-20 overflow-y-auto bg-background p-4 lg:hidden">
          <DocsNav slug={slug} onOpen={handleOpen} />
        </div>
      )}
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[14rem_1fr] xl:grid-cols-[14rem_1fr_13rem]">
        <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] overflow-y-auto py-8 lg:block">
          <DocsNav slug={slug} onOpen={handleOpen} />
        </aside>
        <main key={page.slug} className={cn(ENTER, 'min-w-0 py-8')}>
          <DocArticle
            page={page}
            articleRef={articleRef}
            previous={DOC_PAGES[index - 1]}
            next={DOC_PAGES[index + 1]}
            onOpen={handleOpen}
          />
        </main>
        <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] py-8 xl:block">
          <TableOfContents items={tocItems} activeId={activeHeading} />
        </aside>
      </div>
    </div>
  );
};

export default DocsSite;
