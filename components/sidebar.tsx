'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Anchor,
  BookOpen,
  Bot,
  CalendarDays,
  Compass,
  Eye,
  FileUp,
  Globe,
  History,
  LayoutDashboard,
  LayoutTemplate,
  Megaphone,
  Sparkles,
  Table2,
  TextCursorInput,
  type LucideIcon,
  Wrench,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { DOC_EXTRA_LINKS, DOC_PAGES, docHref } from '@/lib/docs-nav';
import { CATEGORIES_BY_GROUP, type CategoryGroup } from '@/components/block-categories';
import { CommandMenu } from '@/components/command-menu';
import { SidebarSponsors } from '@/components/sponsors-card';
import {
  BLOCKS_BY_KIND,
  CATEGORY_LABELS,
  COMPONENT_CATEGORY_ORDER,
  REGISTRY_BY_CATEGORY,
  TEMPLATES,
  UTILITIES_BY_KIND,
  UTILITY_KIND_LABELS,
  UTILITY_KIND_ORDER,
  type UtilityKind,
  entryHref,
} from '@/registry/hirael/registry-meta';

type Section = 'docs' | 'components' | 'blocks' | 'templates' | 'utilities' | 'changelog';

const COMPONENT_CATEGORY_ICONS: Record<(typeof COMPONENT_CATEGORY_ORDER)[number], LucideIcon> = {
  inputs: TextCursorInput,
  pickers: CalendarDays,
  files: FileUp,
  data: Table2,
  display: Eye,
  animation: Sparkles,
  navigation: Compass,
  ai: Bot,
};

const UTILITY_KIND_ICONS: Record<UtilityKind, LucideIcon> = {
  hooks: Anchor,
  utils: Wrench,
};

const BLOCK_GROUP_ICONS: Record<CategoryGroup, LucideIcon> = {
  marketing: Megaphone,
  site: Globe,
  app: LayoutDashboard,
};

const isCurrentPath = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

const sectionForPath = (pathname: string): Section => {
  if (isCurrentPath(pathname, '/docs')) return 'docs';
  if (isCurrentPath(pathname, '/blocks')) return 'blocks';
  if (isCurrentPath(pathname, '/templates')) return 'templates';
  if (isCurrentPath(pathname, '/utilities')) return 'utilities';
  if (pathname === '/changelog') return 'changelog';

  return 'components';
};

export interface SidebarRelease {
  slug: string;
  label: string;
  date: string;
}

export interface DocsSidebarProps {
  releases: SidebarRelease[];
}

export interface DocsSidebarNavProps {
  releases: SidebarRelease[];
  className?: string;
  onNavigate?: (hash: string) => void;
}

const scrollCurrentPageIntoView = (tree: HTMLElement) => {
  const current = tree.querySelector<HTMLElement>('[aria-current="page"]');
  if (!current) return;
  const scroller = tree.parentElement ?? tree;
  const box = scroller.getBoundingClientRect();
  const row = current.getBoundingClientRect();
  const isOutOfSight = row.top < box.top || row.bottom > box.bottom;
  if (isOutOfSight) current.scrollIntoView({ block: 'center' });
};

interface RootPageLinkProps {
  href: string;
  isCurrent: boolean;
  children: React.ReactNode;
}

const RootPageLink = ({ href, isCurrent, children }: RootPageLinkProps) => {
  return (
    <Link
      href={href}
      aria-current={isCurrent ? 'page' : undefined}
      className={cn(
        'relative flex items-center gap-2 px-2 py-1.5 text-sm transition-colors',
        isCurrent
          ? 'bg-accent text-foreground before:absolute before:inset-y-0 before:-inset-s-2 before:w-0.5 before:bg-foreground'
          : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
      )}
    >
      {children}
    </Link>
  );
};

interface FolderProps {
  icon: LucideIcon;
  label: string;
  href?: string;
  children: React.ReactNode;
}

const Folder = ({ icon: Icon, label, href, children }: FolderProps) => {
  const header = (
    <>
      <Icon className="size-4 text-muted-foreground" aria-hidden />
      <span>{label}</span>
    </>
  );

  const headerClass = 'flex items-center gap-2 px-2 py-1.5 text-sm text-foreground/80';

  return (
    <div className="flex flex-col">
      {href ? (
        <Link href={href} className={cn(headerClass, 'rounded-md transition-colors hover:text-foreground')}>
          {header}
        </Link>
      ) : (
        <div className={headerClass}>{header}</div>
      )}
      <ul className="ms-4 flex flex-col border-s border-border ps-2">{children}</ul>
    </div>
  );
};

interface FolderPageLinkProps {
  href: string;
  isCurrent: boolean;
  count?: number;
  children: React.ReactNode;
}

const FolderPageLink = ({ href, isCurrent, count, children }: FolderPageLinkProps) => {
  return (
    <li>
      <Link
        href={href}
        aria-current={isCurrent ? 'page' : undefined}
        className={cn(
          'relative flex items-center gap-2 px-2.5 py-1.5 text-sm transition-colors',
          isCurrent
            ? 'bg-accent text-foreground before:absolute before:inset-y-0 before:-inset-s-2.25 before:w-0.5 before:bg-foreground'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        <span className="truncate">{children}</span>
        {count !== undefined && <span className="ms-auto text-xs text-muted-foreground tabular-nums">{count}</span>}
      </Link>
    </li>
  );
};

interface SectionTreeProps {
  pathname: string;
}

const DocsTree = ({ pathname }: SectionTreeProps) => {
  return (
    <Folder icon={BookOpen} label="Guide">
      {DOC_PAGES.map((page) => {
        const href = docHref(page.slug);

        return (
          <FolderPageLink key={href} href={href} isCurrent={pathname === href}>
            {page.title}
          </FolderPageLink>
        );
      })}
      {DOC_EXTRA_LINKS.map((link) => (
        <FolderPageLink key={link.href} href={link.href} isCurrent={pathname === link.href}>
          {link.title}
        </FolderPageLink>
      ))}
    </Folder>
  );
};

const ComponentTree = ({ pathname }: SectionTreeProps) => {
  return (
    <>
      <RootPageLink href="/components" isCurrent={pathname === '/components'}>
        Overview
      </RootPageLink>
      {COMPONENT_CATEGORY_ORDER.map((category) => {
        const components = REGISTRY_BY_CATEGORY[category];
        if (!components.length) return null;

        return (
          <Folder
            key={category}
            icon={COMPONENT_CATEGORY_ICONS[category]}
            label={CATEGORY_LABELS[category]}
            href={`/components/${category}`}
          >
            {components.map((entry) => {
              const href = entryHref(entry);

              return (
                <FolderPageLink key={entry.name} href={href} isCurrent={isCurrentPath(pathname, href)}>
                  {entry.title}
                </FolderPageLink>
              );
            })}
          </Folder>
        );
      })}
    </>
  );
};

const BlockTree = ({ pathname }: SectionTreeProps) => {
  return (
    <>
      <RootPageLink href="/blocks" isCurrent={pathname === '/blocks'}>
        Overview
      </RootPageLink>
      {CATEGORIES_BY_GROUP.map(({ group, label, categories }) => (
        <Folder key={group} icon={BLOCK_GROUP_ICONS[group]} label={label}>
          {categories.map((category) => {
            const href = `/blocks/${category.slug}`;
            const blockCount = category.blockKind ? BLOCKS_BY_KIND[category.blockKind].length : 0;

            return (
              <FolderPageLink
                key={category.slug}
                href={href}
                isCurrent={isCurrentPath(pathname, href)}
                count={blockCount > 0 ? blockCount : undefined}
              >
                {category.title}
              </FolderPageLink>
            );
          })}
        </Folder>
      ))}
    </>
  );
};

const TemplateTree = ({ pathname }: SectionTreeProps) => {
  return (
    <>
      <RootPageLink href="/templates" isCurrent={pathname === '/templates'}>
        Overview
      </RootPageLink>
      <Folder icon={LayoutTemplate} label="Templates">
        {TEMPLATES.map((entry) => {
          const href = entryHref(entry);

          return (
            <FolderPageLink key={entry.name} href={href} isCurrent={isCurrentPath(pathname, href)}>
              {entry.title}
            </FolderPageLink>
          );
        })}
      </Folder>
    </>
  );
};

const UtilityTree = ({ pathname }: SectionTreeProps) => {
  return (
    <>
      <RootPageLink href="/utilities" isCurrent={pathname === '/utilities'}>
        Overview
      </RootPageLink>
      {UTILITY_KIND_ORDER.map((kind) => (
        <Folder key={kind} icon={UTILITY_KIND_ICONS[kind]} label={UTILITY_KIND_LABELS[kind]}>
          {UTILITIES_BY_KIND[kind].map((entry) => {
            const href = entryHref(entry);

            return (
              <FolderPageLink key={entry.name} href={href} isCurrent={isCurrentPath(pathname, href)}>
                {entry.title}
              </FolderPageLink>
            );
          })}
        </Folder>
      ))}
    </>
  );
};

interface ReleaseTreeProps {
  releases: SidebarRelease[];
  onNavigate?: (hash: string) => void;
}

const ReleaseTree = ({ releases, onNavigate }: ReleaseTreeProps) => {
  if (!releases.length) return null;

  return (
    <Folder icon={History} label="Releases">
      {releases.map((release) => {
        const hash = `#release-${release.slug}`;

        return (
          <li key={release.slug}>
            <a
              href={hash}
              onClick={() => onNavigate?.(hash)}
              className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
            >
              <span className="truncate">{release.label}</span>
              <span className="ms-auto text-xs text-muted-foreground">{release.date}</span>
            </a>
          </li>
        );
      })}
    </Folder>
  );
};

export const DocsSidebarNav = ({ releases, className, onNavigate }: DocsSidebarNavProps) => {
  const pathname = usePathname();
  const ref = React.useRef<HTMLElement>(null);
  const section = sectionForPath(pathname);

  React.useEffect(() => {
    if (ref.current) scrollCurrentPageIntoView(ref.current);
  }, [pathname]);

  return (
    <nav ref={ref} aria-label="Sidebar" className={cn('flex flex-col gap-4', className)}>
      <CommandMenu variant="field" />
      <div className="flex flex-col gap-3">
        {section === 'docs' && <DocsTree pathname={pathname} />}
        {section === 'components' && <ComponentTree pathname={pathname} />}
        {section === 'blocks' && <BlockTree pathname={pathname} />}
        {section === 'templates' && <TemplateTree pathname={pathname} />}
        {section === 'utilities' && <UtilityTree pathname={pathname} />}
        {section === 'changelog' && <ReleaseTree releases={releases} onNavigate={onNavigate} />}
      </div>
    </nav>
  );
};

export const DocsSidebar = ({ releases }: DocsSidebarProps) => {
  return (
    <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-sidebar shrink-0 overflow-y-auto border-e border-border md:block">
      <div className="flex min-h-full flex-col gap-8 p-4">
        <DocsSidebarNav releases={releases} />
        <SidebarSponsors />
      </div>
    </aside>
  );
};
