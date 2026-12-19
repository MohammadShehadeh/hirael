'use client';

import * as React from 'react';
import { ArrowLeft, ArrowRight, Check, Pencil, ThumbsDown, ThumbsUp } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Callout } from '@/registry/hirael/bases/radix/components/callout';
import { CodeBlock } from '@/registry/hirael/bases/radix/components/code-block';
import { CopyButton } from '@/registry/hirael/bases/radix/components/copy-button';
import { Markdown } from '@/registry/hirael/bases/radix/components/markdown';
import {
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineDot,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from '@/registry/hirael/bases/radix/components/timeline';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/registry/hirael/bases/radix/ui/breadcrumb';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/registry/hirael/bases/radix/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/registry/hirael/bases/radix/ui/tabs';
import { Textarea } from '@/registry/hirael/bases/radix/ui/textarea';

import { INSTALLERS, type DocPage, type PropRow, type Release } from './data';
import { DocPreview } from './doc-previews';

const PAGER_LINK = 'flex flex-col gap-1 rounded-lg border border-border p-4 transition-colors hover:bg-muted/50';

interface InstallTabsProps {
  item: string;
}

const InstallTabs = ({ item }: InstallTabsProps) => (
  <section aria-labelledby="docs-install" className="flex flex-col gap-3">
    <h2 id="docs-install" className="text-xl font-semibold tracking-tight">
      Installation
    </h2>
    <Tabs defaultValue={INSTALLERS[0]}>
      <TabsList>
        {INSTALLERS.map((installer) => (
          <TabsTrigger key={installer} value={installer}>
            {installer.split(' ')[0]}
          </TabsTrigger>
        ))}
      </TabsList>
      {INSTALLERS.map((installer) => (
        <TabsContent key={installer} value={installer}>
          <CodeBlock code={`${installer} shadcn@latest add https://hirael.com/r/${item}.json`} language="bash" />
        </TabsContent>
      ))}
    </Tabs>
  </section>
);

interface PropsTableProps {
  rows: PropRow[];
}

const PropsTable = ({ rows }: PropsTableProps) => (
  <section aria-labelledby="docs-props" className="flex flex-col gap-3">
    <h2 id="docs-props" className="text-xl font-semibold tracking-tight">
      Props
    </h2>
    <div className="overflow-hidden rounded-xl border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Prop</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Default</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.name}>
              <TableCell>
                <span className="flex flex-col gap-0.5 whitespace-normal">
                  <span className="font-medium">{row.name}</span>
                  <span className="text-xs text-muted-foreground">{row.description}</span>
                </span>
              </TableCell>
              <TableCell>
                <span className="text-muted-foreground">{row.type}</span>
              </TableCell>
              <TableCell>
                <span className="text-muted-foreground">{row.defaultValue ?? 'None'}</span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  </section>
);

interface ReleaseListProps {
  releases: Release[];
}

const ReleaseList = ({ releases }: ReleaseListProps) => (
  <Timeline>
    {releases.map((release, index) => (
      <TimelineItem key={release.version}>
        <TimelineDot tone={index === 0 ? 'success' : 'muted'} />
        <TimelineContent>
          <TimelineTime>
            Version {release.version}, {release.date}
          </TimelineTime>
          <TimelineTitle>{release.title}</TimelineTitle>
          <TimelineDescription>
            <ul className="flex list-disc flex-col gap-1 ps-4">
              {release.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </TimelineDescription>
        </TimelineContent>
      </TimelineItem>
    ))}
  </Timeline>
);

type FeedbackState = 'asking' | 'explaining' | 'thanked';

const PageFeedback = () => {
  const [state, setState] = React.useState<FeedbackState>('asking');

  if (state === 'thanked') {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Check aria-hidden className="size-4 text-success" />
        Thanks, that helps us fix the docs.
      </p>
    );
  }
  if (state === 'explaining') {
    return (
      <form
        className="flex max-w-md flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setState('thanked');
        }}
      >
        <Textarea aria-label="What was missing?" placeholder="What was missing or wrong?" rows={3} />
        <Button type="submit" size="sm" className="self-start">
          Send feedback
        </Button>
      </form>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">Was this page helpful?</span>
      <Button type="button" variant="outline" size="sm" onClick={() => setState('thanked')}>
        <ThumbsUp />
        Yes
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={() => setState('explaining')}>
        <ThumbsDown />
        No
      </Button>
    </div>
  );
};

interface PagerProps {
  previous?: DocPage;
  next?: DocPage;
  onOpen: (slug: string) => void;
}

const Pager = ({ previous, next, onOpen }: PagerProps) => (
  <nav aria-label="Pagination" className="grid gap-4 sm:grid-cols-2">
    {previous && (
      <button type="button" onClick={() => onOpen(previous.slug)} className={cn(PAGER_LINK, 'text-start')}>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <ArrowLeft aria-hidden className="size-3.5 rtl:rotate-180" />
          Previous
        </span>
        <span className="text-sm font-medium">{previous.title}</span>
      </button>
    )}
    {next && (
      <button
        type="button"
        onClick={() => onOpen(next.slug)}
        className={cn(PAGER_LINK, 'items-end text-end sm:col-start-2')}
      >
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          Next
          <ArrowRight aria-hidden className="size-3.5 rtl:rotate-180" />
        </span>
        <span className="text-sm font-medium">{next.title}</span>
      </button>
    )}
  </nav>
);

interface DocArticleProps extends PagerProps {
  page: DocPage;
  articleRef: React.RefObject<HTMLElement | null>;
}

export const DocArticle = ({ page, articleRef, previous, next, onOpen }: DocArticleProps) => (
  <div className="flex flex-col gap-10">
    <article ref={articleRef} className="flex max-w-3xl flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>Docs</BreadcrumbItem>
            <BreadcrumbSeparator className="rtl:rotate-180" />
            <BreadcrumbItem>{page.group}</BreadcrumbItem>
            <BreadcrumbSeparator className="rtl:rotate-180" />
            <BreadcrumbItem>
              <BreadcrumbPage>{page.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="flex items-center gap-3 text-3xl font-semibold tracking-tight text-balance">
            {page.title}
            {page.isNew && <Badge variant="secondary">New</Badge>}
          </h1>
          <CopyButton value={`# ${page.title}\n\n${page.description}\n\n${page.body}`} label="Copy page" />
        </div>
        <p className="text-lg text-pretty text-muted-foreground">{page.description}</p>
      </header>
      {page.callout && (
        <Callout variant={page.callout.variant} title={page.callout.title}>
          {page.callout.body}
        </Callout>
      )}
      {page.preview && <DocPreview name={page.preview} />}
      {page.install && <InstallTabs item={page.install} />}
      <Markdown>{page.body}</Markdown>
      {page.releases && <ReleaseList releases={page.releases} />}
      {page.props && <PropsTable rows={page.props} />}
    </article>
    <div className="flex max-w-3xl flex-col gap-6 border-t border-border pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageFeedback />
        <span className="flex items-center gap-3 text-xs text-muted-foreground">
          Updated {page.updated}
          <a href="https://github.com" className="flex items-center gap-1 hover:text-foreground">
            <Pencil aria-hidden className="size-3" />
            Edit this page
          </a>
        </span>
      </div>
      <Pager previous={previous} next={next} onOpen={onOpen} />
    </div>
  </div>
);
