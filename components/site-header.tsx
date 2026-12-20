'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { NAV_LINKS, SITE } from '@/lib/site';
import { CommandMenu } from '@/components/command-menu';
import { GithubLink } from '@/components/github-link';
import { Hint } from '@/components/hint';
import { Logo } from '@/components/logo';
import { CustomizerTrigger } from '@/components/customizer-sheet';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { Separator } from '@/registry/hirael/bases/radix/ui/separator';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/registry/hirael/bases/radix/ui/drawer';

const isActivePath = (pathname: string, href: string) => {
  if (href === '/') return pathname === '/';

  return pathname === href || pathname.startsWith(`${href}/`);
};

interface SectionNavProps {
  className?: string;
}

export const SectionNav = ({ className }: SectionNavProps) => {
  const pathname = usePathname();

  return (
    <nav aria-label="Sections" className={cn('items-center gap-1', className)}>
      {NAV_LINKS.map((link) => {
        const isActive = isActivePath(pathname, link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-[13px] tracking-tight transition-colors',
              isActive ? 'bg-accent text-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
};

const MobileMenu = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = React.useState(false);

  const [lastPathname, setLastPathname] = React.useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setIsOpen(false);
  }

  return (
    <Drawer direction="bottom" open={isOpen} onOpenChange={setIsOpen}>
      <Hint label="Menu">
        <DrawerTrigger asChild>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Open menu" className="lg:hidden">
            <Menu className="size-3.5" />
          </Button>
        </DrawerTrigger>
      </Hint>
      <DrawerContent>
        <DrawerHeader className="flex flex-row items-center justify-between text-start">
          <DrawerTitle className="flex items-center">
            <Logo className="h-8" />
            <span className="sr-only">Navigation</span>
          </DrawerTitle>
          <Hint label="Close">
            <DrawerClose asChild>
              <Button type="button" variant="ghost" size="icon" aria-label="Close menu">
                <X className="size-3.5" />
              </Button>
            </DrawerClose>
          </Hint>
        </DrawerHeader>
        <Separator />
        <nav className="flex flex-col gap-0.5 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {NAV_LINKS.map((link) => {
            const isActive = isActivePath(pathname, link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'rounded-xl px-3 py-2.5 text-sm transition-colors',
                  isActive
                    ? 'bg-accent text-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </DrawerContent>
    </Drawer>
  );
};

export interface SiteHeaderProps {
  className?: string;
  stars?: number | null;
}

export const SiteHeader = ({ className, stars }: SiteHeaderProps) => (
  <header
    className={cn('sticky top-0 z-40 w-full border-b border-border bg-background/85 backdrop-blur-md', className)}
  >
    {/* Equal outer columns center the nav; a wide action row pushes it aside instead of overlapping it. */}
    <div className="container grid h-14 min-w-0 grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-3">
      <Link
        href="/"
        aria-label={`${SITE.name} | home`}
        className="flex min-w-0 shrink-0 items-center justify-self-start rounded-full py-1 transition-opacity hover:opacity-80"
      >
        <Logo className="h-7 sm:h-8" />
      </Link>

      <SectionNav className="col-start-2 hidden lg:flex" />

      <div className="col-start-3 flex shrink-0 items-center gap-0.5 justify-self-end sm:gap-1.5">
        <GithubLink stars={stars} />
        <CommandMenu />
        {/* Between lg and 90rem the label would push the nav off center. */}
        <CustomizerTrigger labelClassName="hidden sm:max-lg:inline min-[90rem]:inline" />
        <ThemeToggle />
        <MobileMenu />
      </div>
    </div>
  </header>
);
