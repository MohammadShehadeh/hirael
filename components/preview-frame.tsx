'use client';

import * as React from 'react';
import Link from 'next/link';
import { Check, CircleAlert, Copy, EllipsisVertical, ExternalLink, Moon, Package, RefreshCw, Sun } from 'lucide-react';

import { useTheme } from '@/components/active-theme';
import { Hint } from '@/components/hint';
import { useDeferredMount } from '@/hooks/use-deferred-mount';
import { useMounted } from '@/hooks/use-mounted';
import type { ThemeMode } from '@/lib/customizer';
import { SITE } from '@/lib/site';
import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/hirael/bases/radix/ui/dropdown-menu';
import { REGISTRY_BY_NAME, entryHref, type RegistryEntryMeta } from '@/registry/hirael/registry-meta';

const PREVIEW_ICON_BUTTON = 'size-7';

interface PreviewSrcOptions {
  theme: ThemeMode | null;
  isRtl: boolean;
}

export const previewSrc = (embedHref: string, options: PreviewSrcOptions) => {
  const params = new URLSearchParams({ fit: '1' });
  if (options.theme) params.set('theme', options.theme);
  if (options.isRtl) params.set('dir', 'rtl');

  return `${embedHref}?${params.toString()}`;
};

export interface PreviewTheme {
  /** Shown mode: the toolbar choice, or the site mode after mount. */
  frameMode: ThemeMode;
  /** Toolbar choice, or null while the frame follows the site. */
  previewMode: ThemeMode | null;
  toggle: () => void;
}

export const usePreviewTheme = (): PreviewTheme => {
  const { mode } = useTheme();
  const isMounted = useMounted();
  const [previewMode, setPreviewMode] = React.useState<ThemeMode | null>(null);
  const frameMode = previewMode ?? (isMounted ? mode : 'dark');

  return {
    frameMode,
    previewMode,
    toggle: () => setPreviewMode(frameMode === 'light' ? 'dark' : 'light'),
  };
};

interface PreviewToolbarButtonProps {
  label: string;
  onClick?: () => void;
  href?: string;
  children: React.ReactNode;
}

const PreviewToolbarButton = ({ label, onClick, href, children }: PreviewToolbarButtonProps) => {
  const button = href ? (
    <Button asChild variant="ghost" size="icon-sm" className={PREVIEW_ICON_BUTTON}>
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
        {children}
      </a>
    </Button>
  ) : (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={onClick}
      aria-label={label}
      className={PREVIEW_ICON_BUTTON}
    >
      {children}
    </Button>
  );

  return <Hint label={label}>{button}</Hint>;
};

export interface PreviewThemeButtonProps {
  theme: PreviewTheme;
}

export const PreviewThemeButton = ({ theme }: PreviewThemeButtonProps) => {
  const isLight = theme.frameMode === 'light';

  return (
    <PreviewToolbarButton label={isLight ? 'Switch preview to dark' : 'Switch preview to light'} onClick={theme.toggle}>
      {isLight ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
    </PreviewToolbarButton>
  );
};

export type PreviewZoom = 'fit' | 50 | 75 | 100;

const ZOOM_STEPS: PreviewZoom[] = ['fit', 50, 75, 100];

const parseZoom = (value: string): PreviewZoom => ZOOM_STEPS.find((step) => String(step) === value) ?? 'fit';

export interface PreviewZoomMenuProps {
  value: PreviewZoom;
  onValueChange: (value: PreviewZoom) => void;
  /** The zoom that fits the frame in the page, shown beside Fit. */
  fitPercent: number;
}

export const PreviewZoomMenu = ({ value, onValueChange, fitPercent }: PreviewZoomMenuProps) => {
  const current = value === 'fit' ? fitPercent : value;

  return (
    <DropdownMenu>
      <Hint label="Zoom">
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="xs" aria-label={`Preview zoom, ${current}%`}>
            <span className="tabular-nums">{current}%</span>
          </Button>
        </DropdownMenuTrigger>
      </Hint>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuLabel>Zoom</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={String(value)} onValueChange={(next) => onValueChange(parseZoom(next))}>
          {ZOOM_STEPS.map((step) => (
            <DropdownMenuRadioItem key={step} value={String(step)}>
              {step === 'fit' ? (
                <>
                  Fit
                  <span className="ms-auto text-muted-foreground tabular-nums">{fitPercent}%</span>
                </>
              ) : (
                <span className="tabular-nums">{step}%</span>
              )}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export interface PreviewRefreshButtonProps {
  onRefresh: () => void;
}

export const PreviewRefreshButton = ({ onRefresh }: PreviewRefreshButtonProps) => {
  return (
    <PreviewToolbarButton label="Refresh preview" onClick={onRefresh}>
      <RefreshCw className="size-3.5" />
    </PreviewToolbarButton>
  );
};

export interface PreviewOpenButtonProps {
  href: string;
}

export const PreviewOpenButton = ({ href }: PreviewOpenButtonProps) => {
  return (
    <PreviewToolbarButton label="Open preview" href={href}>
      <ExternalLink className="size-3.5" />
    </PreviewToolbarButton>
  );
};

export const issueHref = (entry: RegistryEntryMeta) => {
  const params = new URLSearchParams({
    template: 'bug_report.yml',
    title: `[bug]: ${entry.title}`,
    'items-affected': entry.name,
    area: 'Showcase site (hirael.com)',
  });

  return `${SITE.githubRepoUrl}/issues/new?${params.toString()}`;
};

interface DependencyItemsProps {
  entry: RegistryEntryMeta;
}

const DependencyItems = ({ entry }: DependencyItemsProps) => {
  const npmDeps = entry.dependencies ?? [];
  const registryDeps = entry.registryDependencies ?? [];
  const knownDeps = registryDeps.flatMap((name) => REGISTRY_BY_NAME[name] ?? []);
  const unknownDeps = registryDeps.filter((name) => !REGISTRY_BY_NAME[name]);

  if (npmDeps.length === 0 && registryDeps.length === 0) {
    return (
      <DropdownMenuItem inset disabled>
        None
      </DropdownMenuItem>
    );
  }

  return (
    <>
      {npmDeps.map((name) => (
        <DropdownMenuItem key={name} inset asChild>
          <a href={`https://www.npmjs.com/package/${name}`} target="_blank" rel="noreferrer noopener">
            {name}
          </a>
        </DropdownMenuItem>
      ))}
      {knownDeps.map((dep) => (
        <DropdownMenuItem key={dep.name} inset asChild>
          <Link href={entryHref(dep)}>{dep.title}</Link>
        </DropdownMenuItem>
      ))}
      {unknownDeps.length > 0 && (
        <p className="py-1.5 ps-8 pe-2 text-xs leading-relaxed text-muted-foreground">{unknownDeps.join(', ')}</p>
      )}
    </>
  );
};

const COPIED_NOTICE_MS = 1200;

interface CopyLinkItemProps {
  url: string;
  /** Called once the copied notice has been shown for a moment. */
  onConfirmed: () => void;
}

// Lives inside the menu content, so closing the menu unmounts it and clears the notice and its timer.
const CopyLinkItem = ({ url, onConfirmed }: CopyLinkItemProps) => {
  const [isCopied, setIsCopied] = React.useState(false);
  const noticeTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  React.useEffect(() => () => clearTimeout(noticeTimer.current), []);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      return;
    }
    setIsCopied(true);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(onConfirmed, COPIED_NOTICE_MS);
  };

  return (
    <DropdownMenuItem
      onSelect={(event) => {
        event.preventDefault();
        void copyLink();
      }}
    >
      {isCopied ? <Check aria-hidden /> : <Copy aria-hidden />}
      {isCopied ? 'Copied link' : 'Copy link'}
    </DropdownMenuItem>
  );
};

export interface PreviewMoreMenuProps {
  entry: RegistryEntryMeta;
}

export const PreviewMoreMenu = ({ entry }: PreviewMoreMenuProps) => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <Hint label="More">
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="More preview actions"
            className={PREVIEW_ICON_BUTTON}
          >
            <EllipsisVertical className="size-3.5" />
          </Button>
        </DropdownMenuTrigger>
      </Hint>
      <DropdownMenuContent align="end" className="w-56">
        <CopyLinkItem url={`${SITE.url}${entryHref(entry)}`} onConfirmed={() => setIsOpen(false)} />
        <DropdownMenuItem asChild>
          <a href={issueHref(entry)} target="_blank" rel="noreferrer noopener">
            <CircleAlert aria-hidden />
            Report an issue
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>
          <span className="flex items-center gap-2">
            <Package aria-hidden className="size-4 text-muted-foreground" />
            Dependencies
          </span>
        </DropdownMenuLabel>
        <DependencyItems entry={entry} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const observeShellHeight = (frame: HTMLIFrameElement, onHeight: (shellHeight: number) => void) => {
  const shell = frame.contentDocument?.querySelector<HTMLElement>('[data-embed-shell]');
  if (!shell) return null;
  const measure = () => {
    const shellHeight = Math.round(shell.getBoundingClientRect().height);
    if (shellHeight > 0) onHeight(shellHeight);
  };
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(shell);

  return observer;
};

export interface PreviewFrameProps extends Omit<React.ComponentProps<'iframe'>, 'src' | 'title' | 'height'> {
  src: string;
  title: string;
  /** Change this to reload the frame. */
  refreshKey?: number;
  /** Height before the first measurement, so a refresh does not collapse the frame. */
  initialHeight: number;
  minHeight: number;
  maxHeight: number;
  /** Load with the page instead of after it, for the one preview a page is about. */
  eager?: boolean;
  /** Called with each measured height, for wrappers that scale the frame. */
  onHeightChange?: (height: number) => void;
}

export const PreviewFrame = ({
  src,
  title,
  refreshKey = 0,
  initialHeight,
  minHeight,
  maxHeight,
  eager = false,
  className,
  style,
  onLoad,
  onHeightChange,
  ...props
}: PreviewFrameProps) => {
  const [height, setHeight] = React.useState<number | null>(null);
  const frameRef = React.useRef<HTMLIFrameElement>(null);
  const placeholderRef = React.useRef<HTMLDivElement>(null);
  const observerRef = React.useRef<ResizeObserver | null>(null);
  const shouldMount = useDeferredMount(placeholderRef, { eager });

  const follow = (frame: HTMLIFrameElement) => {
    observerRef.current?.disconnect();
    observerRef.current = observeShellHeight(frame, (shellHeight) => {
      const next = Math.min(maxHeight, Math.max(minHeight, shellHeight));
      setHeight(next);
      onHeightChange?.(next);
    });
  };

  // Also measure a frame that finished loading before React attached onLoad.
  const followMounted = React.useEffectEvent(follow);

  React.useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    followMounted(frame);

    return () => observerRef.current?.disconnect();
  }, [refreshKey, src, minHeight, maxHeight, shouldMount]);

  if (!shouldMount) {
    return (
      <div
        ref={placeholderRef}
        aria-hidden
        className={cn('block bg-background', className)}
        style={{ ...style, height: initialHeight }}
      />
    );
  }

  return (
    <iframe
      key={refreshKey}
      ref={frameRef}
      src={src}
      title={title}
      onLoad={(event) => {
        follow(event.currentTarget);
        onLoad?.(event);
      }}
      className={cn('block border-0 bg-background', className)}
      style={{ ...style, height: height ?? initialHeight }}
      {...props}
    />
  );
};
