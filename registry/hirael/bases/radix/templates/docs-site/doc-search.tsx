'use client';

import {
  CommandPalette,
  CommandPaletteDialog,
  CommandPaletteEmpty,
  CommandPaletteGroup,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList,
  CommandPaletteRecents,
  CommandPaletteTrigger,
} from '@/registry/hirael/bases/radix/components/command-palette';

import { DOC_PAGES, GROUPS, headingsOf } from './data';

interface SearchTarget {
  slug: string;
  heading?: string;
}

const RECENTS_KEY = 'hirael-docs-site-search';

// Recents store only an id and label, so the target is encoded in the id and read back from it.
const recentIdOf = ({ slug, heading }: SearchTarget) => (heading ? `${slug}#${heading}` : slug);

const targetOf = (recentId: string): SearchTarget => {
  const [slug, heading] = recentId.split('#');

  return { slug, heading };
};

interface DocSearchProps {
  onSelect: (slug: string, heading?: string) => void;
}

export const DocSearch = ({ onSelect }: DocSearchProps) => (
  <CommandPalette recentsKey={RECENTS_KEY}>
    <CommandPaletteTrigger>
      <span>Search docs</span>
    </CommandPaletteTrigger>
    <CommandPaletteDialog title="Search docs" description="Find a page or a section">
      <CommandPaletteInput placeholder="Search pages and sections" />
      <CommandPaletteList>
        <CommandPaletteEmpty>No results.</CommandPaletteEmpty>
        <CommandPaletteRecents heading="Recent">
          {(recent) => (
            <CommandPaletteItem
              recentId={recent.id}
              label={recent.label}
              onSelect={() => {
                const target = targetOf(recent.id);
                onSelect(target.slug, target.heading);
              }}
            />
          )}
        </CommandPaletteRecents>
        {GROUPS.map((group) => (
          <CommandPaletteGroup key={group} heading={group}>
            {DOC_PAGES.filter((page) => page.group === group).flatMap((page) => [
              <CommandPaletteItem
                key={page.slug}
                recentId={recentIdOf({ slug: page.slug })}
                label={page.title}
                value={`${page.title} ${page.description}`}
                onSelect={() => onSelect(page.slug)}
              />,
              ...headingsOf(page.body).map((heading) => (
                <CommandPaletteItem
                  key={`${page.slug}-${heading.id}`}
                  recentId={recentIdOf({ slug: page.slug, heading: heading.id })}
                  label={`${page.title}: ${heading.text}`}
                  onSelect={() => onSelect(page.slug, heading.id)}
                />
              )),
            ])}
          </CommandPaletteGroup>
        ))}
      </CommandPaletteList>
    </CommandPaletteDialog>
  </CommandPalette>
);
