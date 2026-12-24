'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';

import { cn } from '@/lib/utils';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

export interface LightboxItem {
  src: string;
  alt?: string;
  caption?: string;
  thumbnail?: string;
}

interface LightboxContextValue {
  items: LightboxItem[];
  index: number;
  zoomed: boolean;
  toggleZoom: () => void;
  goTo: (index: number) => void;
  next: () => void;
  prev: () => void;
  canPrev: boolean;
  canNext: boolean;
}

const LightboxContext = React.createContext<LightboxContextValue | null>(null);

const wrap = (i: number, count: number) => ((i % count) + count) % count;

const useLightbox = () => {
  const ctx = React.useContext(LightboxContext);
  if (!ctx) {
    throw new Error('Lightbox compound components must be used inside <Lightbox>');
  }

  return ctx;
};

interface PreloadOptions {
  items: LightboxItem[];
  index: number;
  loop: boolean;
  isEnabled: boolean;
}

const usePreloadNeighbours = ({ items, index, loop, isEnabled }: PreloadOptions) => {
  const count = items.length;

  React.useEffect(() => {
    if (!isEnabled || count === 0) return;
    for (const i of [index - 1, index + 1]) {
      const item = items[loop ? wrap(i, count) : i];
      if (item) {
        const img = new window.Image();
        img.src = item.src;
      }
    }
  }, [isEnabled, index, items, count, loop]);
};

export interface LightboxProps {
  items: LightboxItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  loop?: boolean;
  children?: React.ReactNode;
}

const Lightbox = ({
  items,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  loop = true,
  children,
}: LightboxProps) => {
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });

  const count = items.length;
  const [unclampedIndex, setIndex] = useControllableState({
    prop: indexProp,
    defaultProp: defaultIndex,
    onChange: onIndexChange,
  });
  const index = Math.min(Math.max(unclampedIndex, 0), Math.max(count - 1, 0));

  const [zoomed, setZoomed] = React.useState(false);
  const toggleZoom = () => setZoomed(!zoomed);

  const goTo = (i: number) => {
    if (count === 0) return;
    setIndex(loop ? wrap(i, count) : Math.min(Math.max(i, 0), count - 1));
    setZoomed(false);
  };

  const next = () => goTo(index + 1);
  const prev = () => goTo(index - 1);

  const canPrev = loop ? count > 1 : index > 0;
  const canNext = loop ? count > 1 : index < count - 1;

  usePreloadNeighbours({ items, index, loop, isEnabled: open });

  const value: LightboxContextValue = { items, index, zoomed, toggleZoom, goTo, next, prev, canPrev, canNext };

  return (
    <LightboxContext.Provider value={value}>
      <DialogPrimitive.Root data-slot="lightbox" open={open} onOpenChange={setOpen}>
        {children}
      </DialogPrimitive.Root>
    </LightboxContext.Provider>
  );
};

interface LightboxTriggerProps extends React.ComponentProps<typeof DialogPrimitive.Trigger> {
  index?: number;
}

const LightboxTrigger = ({ index = 0, onClick, ...props }: LightboxTriggerProps) => {
  const { goTo } = useLightbox();

  return (
    <DialogPrimitive.Trigger
      data-slot="lightbox-trigger"
      onClick={(event) => {
        goTo(index);
        onClick?.(event);
      }}
      {...props}
    />
  );
};

const LightboxClose = (props: React.ComponentProps<typeof DialogPrimitive.Close>) => {
  return <DialogPrimitive.Close data-slot="lightbox-close" {...props} />;
};

const LightboxPortalContext = React.createContext(false);

/** Wrap `LightboxContent` in this to compose your own overlay; the content then skips its built-in portal and overlay. */
const LightboxPortal = (props: React.ComponentProps<typeof DialogPrimitive.Portal>) => {
  return (
    <LightboxPortalContext.Provider value>
      <DialogPrimitive.Portal data-slot="lightbox-portal" {...props} />
    </LightboxPortalContext.Provider>
  );
};

const LightboxOverlay = ({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) => {
  return (
    <DialogPrimitive.Overlay
      data-slot="lightbox-overlay"
      className={cn(
        'fixed inset-0 z-50 bg-black/90 backdrop-blur-sm',
        'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0',
        'duration-200 ease-out motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  );
};

const chromeButtonClass =
  'inline-flex items-center justify-center rounded-md bg-background/60 p-2 text-foreground backdrop-blur-sm transition-colors hover:bg-background/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none';

export interface LightboxLabels {
  zoomIn: string;
  zoomOut: string;
  close: string;
  previous: string;
  next: string;
  /** Dialog title for an item without `alt`. */
  image: (index: number, count: number) => string;
}

const defaultLabels: LightboxLabels = {
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  close: 'Close',
  previous: 'Previous image',
  next: 'Next image',
  image: (index, count) => `Image ${index + 1} of ${count}`,
};

const ZOOM_SCALE = 2;

/** Pointer travel, in pixels, past which a press is a drag and no longer a tap. */
const TAP_SLOP = 4;

/** Horizontal travel, in pixels, past which a drag turns to the next or previous image. */
const SWIPE_DISTANCE = 64;

const isEditableTarget = (target: EventTarget) => {
  if (!(target instanceof HTMLElement)) return false;

  return target.isContentEditable || target.closest('input, textarea, select') !== null;
};

const isRtl = (el: HTMLElement) => getComputedStyle(el).direction === 'rtl';

interface Point {
  x: number;
  y: number;
}

const clampPan = (x: number, y: number, viewport: HTMLElement | null, image: HTMLElement | null): Point => {
  if (!viewport || !image) return { x, y };
  const maxX = Math.max(0, (image.offsetWidth * ZOOM_SCALE - viewport.clientWidth) / 2);
  const maxY = Math.max(0, (image.offsetHeight * ZOOM_SCALE - viewport.clientHeight) / 2);

  return { x: Math.min(maxX, Math.max(-maxX, x)), y: Math.min(maxY, Math.max(-maxY, y)) };
};

const usePanOffset = (index: number, zoomed: boolean) => {
  const [pan, setPan] = React.useState({ x: 0, y: 0 });

  const panKey = `${index}:${zoomed}`;
  const [lastPanKey, setLastPanKey] = React.useState(panKey);
  if (lastPanKey !== panKey) {
    setLastPanKey(panKey);
    setPan({ x: 0, y: 0 });
  }

  return { pan, setPan };
};

interface PanDrag {
  pointerId: number;
  startX: number;
  startY: number;
  panX: number;
  panY: number;
  moved: boolean;
}

const useDragTracker = () => {
  const [dragging, setDragging] = React.useState(false);
  const dragRef = React.useRef<PanDrag | null>(null);

  const beginDrag = (event: React.PointerEvent<HTMLDivElement>, pan: Point) => {
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
    setDragging(true);
  };

  const activeDrag = (pointerId: number) => {
    const drag = dragRef.current;

    return drag?.pointerId === pointerId ? drag : null;
  };

  const endDrag = (pointerId: number) => {
    const drag = activeDrag(pointerId);
    if (!drag) return null;
    dragRef.current = null;
    setDragging(false);

    return drag;
  };

  return { dragging, beginDrag, activeDrag, endDrag };
};

interface ViewportRefs {
  viewportRef: React.RefObject<HTMLDivElement | null>;
  imageRef: React.RefObject<HTMLImageElement | null>;
}

const usePanAndSwipe = ({ viewportRef, imageRef }: ViewportRefs) => {
  const { index, zoomed, toggleZoom, next, prev } = useLightbox();
  const { pan, setPan } = usePanOffset(index, zoomed);
  const { dragging, beginDrag, activeDrag, endDrag } = useDragTracker();

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    beginDrag(event, pan);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = activeDrag(event.pointerId);
    if (!drag) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.abs(dx) > TAP_SLOP || Math.abs(dy) > TAP_SLOP) drag.moved = true;
    if (zoomed) setPan(clampPan(drag.panX + dx, drag.panY + dy, viewportRef.current, imageRef.current));
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = endDrag(event.pointerId);
    if (!drag) return;
    const dx = event.clientX - drag.startX;
    if (!zoomed && Math.abs(dx) > SWIPE_DISTANCE) {
      const swipedForward = dx < 0 !== isRtl(event.currentTarget);
      if (swipedForward) next();
      else prev();

      return;
    }
    if (!drag.moved && event.target instanceof Element && event.target.closest('[data-slot=lightbox-image]')) {
      toggleZoom();
    }
  };

  const handlePointerCancel = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = endDrag(event.pointerId);
    if (!drag) return;
    if (zoomed) setPan({ x: drag.panX, y: drag.panY });
  };

  return { pan, dragging, handlePointerDown, handlePointerMove, handlePointerUp, handlePointerCancel };
};

interface LightboxViewportProps extends ViewportRefs {
  item: LightboxItem | undefined;
  gesture: ReturnType<typeof usePanAndSwipe>;
}

const LightboxViewport = ({ item, gesture, viewportRef, imageRef }: LightboxViewportProps) => {
  const { zoomed } = useLightbox();
  const { pan, dragging } = gesture;

  return (
    <div
      ref={viewportRef}
      data-slot="lightbox-viewport"
      className="flex min-h-0 w-full flex-1 touch-none items-center justify-center overflow-hidden p-14 select-none"
      onPointerDown={gesture.handlePointerDown}
      onPointerMove={gesture.handlePointerMove}
      onPointerUp={gesture.handlePointerUp}
      onPointerCancel={gesture.handlePointerCancel}
    >
      {item && ( // eslint-disable-next-line @next/next/no-img-element -- photos can be any remote image
        <img
          ref={imageRef}
          data-slot="lightbox-image"
          src={item.src}
          alt={item.alt ?? ''}
          draggable={false}
          className={cn(
            'max-h-full max-w-full object-contain transition-transform duration-200 motion-reduce:transition-none',
            zoomed ? 'cursor-grab' : 'cursor-zoom-in',
            dragging && zoomed && 'cursor-grabbing transition-none',
          )}
          style={{
            transform: zoomed ? `translate(${pan.x}px, ${pan.y}px) scale(${ZOOM_SCALE})` : undefined,
          }}
        />
      )}
    </div>
  );
};

interface LightboxChromeProps {
  labels: LightboxLabels;
}

const LightboxChrome = ({ labels }: LightboxChromeProps) => {
  const { items, index, zoomed, toggleZoom, next, prev, canPrev, canNext } = useLightbox();

  return (
    <>
      <span
        data-slot="lightbox-counter"
        className="absolute start-3 top-3 rounded-full bg-background/60 px-2.5 py-1 text-xs text-foreground tabular-nums backdrop-blur-sm"
      >
        {index + 1} / {items.length}
      </span>
      <div className="absolute end-3 top-3 flex items-center gap-2">
        <button
          type="button"
          data-slot="lightbox-zoom"
          aria-label={zoomed ? labels.zoomOut : labels.zoomIn}
          aria-pressed={zoomed}
          onClick={toggleZoom}
          className={chromeButtonClass}
        >
          {zoomed ? <ZoomOut className="size-4" /> : <ZoomIn className="size-4" />}
        </button>
        <DialogPrimitive.Close data-slot="lightbox-close" aria-label={labels.close} className={chromeButtonClass}>
          <X className="size-4" />
        </DialogPrimitive.Close>
      </div>
      {canPrev && (
        <button
          type="button"
          data-slot="lightbox-prev"
          aria-label={labels.previous}
          onClick={prev}
          className={cn(chromeButtonClass, 'absolute start-3 top-1/2 -translate-y-1/2')}
        >
          <ChevronLeft className="size-5 rtl:rotate-180" />
        </button>
      )}
      {canNext && (
        <button
          type="button"
          data-slot="lightbox-next"
          aria-label={labels.next}
          onClick={next}
          className={cn(chromeButtonClass, 'absolute end-3 top-1/2 -translate-y-1/2')}
        >
          <ChevronRight className="size-5 rtl:rotate-180" />
        </button>
      )}
    </>
  );
};

type LightboxKeyActions = Pick<LightboxContextValue, 'items' | 'goTo' | 'next' | 'prev' | 'toggleZoom'>;

const actionForKey = (key: string, rtl: boolean, { items, goTo, next, prev, toggleZoom }: LightboxKeyActions) => {
  const actionByKey: Partial<Record<string, () => void>> = {
    ArrowRight: rtl ? prev : next,
    ArrowLeft: rtl ? next : prev,
    Home: () => goTo(0),
    End: () => goTo(items.length - 1),
    z: toggleZoom,
    Z: toggleZoom,
  };

  return actionByKey[key];
};

export interface LightboxContentProps extends React.ComponentProps<typeof DialogPrimitive.Content> {
  /** Accessible names for the built-in controls. */
  labels?: Partial<LightboxLabels>;
}

const LightboxContent = ({ labels, className, children, onKeyDown, ...props }: LightboxContentProps) => {
  const lightbox = useLightbox();
  const { items, index } = lightbox;
  const inPortal = React.useContext(LightboxPortalContext);
  const item = items[index];
  const text = { ...defaultLabels, ...labels };
  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const imageRef = React.useRef<HTMLImageElement | null>(null);
  const gesture = usePanAndSwipe({ viewportRef, imageRef });

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || isEditableTarget(event.target)) return;
    const action = actionForKey(event.key, isRtl(event.currentTarget), lightbox);
    if (!action) return;
    event.preventDefault();
    action();
  };

  const content = (
    <DialogPrimitive.Content
      data-slot="lightbox-content"
      aria-describedby={undefined}
      onKeyDown={handleKeyDown}
      className={cn(
        'fixed inset-0 z-50 flex flex-col outline-none',
        'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
        'duration-200 ease-out motion-reduce:animate-none',
        className,
      )}
      {...props}
    >
      <DialogPrimitive.Title className="sr-only">{item?.alt || text.image(index, items.length)}</DialogPrimitive.Title>
      <LightboxViewport item={item} gesture={gesture} viewportRef={viewportRef} imageRef={imageRef} />
      {item?.caption && (
        <p
          data-slot="lightbox-caption"
          className="mx-auto mb-3 max-w-prose rounded-md bg-background/60 px-3 py-1.5 text-center text-sm text-foreground backdrop-blur-sm"
        >
          {item.caption}
        </p>
      )}
      {children}
      <LightboxChrome labels={text} />
    </DialogPrimitive.Content>
  );

  if (inPortal) return content;

  return (
    <LightboxPortal>
      <LightboxOverlay />
      {content}
    </LightboxPortal>
  );
};

const defaultThumbnailLabel = (index: number) => `Go to image ${index + 1}`;

export interface LightboxThumbnailsProps extends React.ComponentProps<'div'> {
  /** Accessible name for a thumbnail whose item has no `alt`. */
  getLabel?: (index: number) => string;
}

const LightboxThumbnails = ({ getLabel = defaultThumbnailLabel, className, ...props }: LightboxThumbnailsProps) => {
  const { items, index, goTo } = useLightbox();
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);

  React.useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    refs.current[index]?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  }, [index]);

  return (
    <div
      data-slot="lightbox-thumbnails"
      className={cn('mx-auto mb-3 flex max-w-full gap-2 overflow-x-auto p-1', className)}
      {...props}
    >
      {items.map((item, i) => (
        <button
          key={`${item.src}-${i}`}
          type="button"
          ref={(el) => {
            refs.current[i] = el;
          }}
          data-slot="lightbox-thumbnail"
          data-active={i === index || undefined}
          aria-label={item.alt ?? getLabel(i)}
          aria-current={i === index ? 'true' : undefined}
          onClick={() => goTo(i)}
          className={cn(
            'size-14 shrink-0 overflow-hidden rounded-md opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none',
            i === index && 'opacity-100 ring-2 ring-ring',
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- photos can be any remote image */}
          <img src={item.thumbnail ?? item.src} alt="" draggable={false} className="size-full object-cover" />
        </button>
      ))}
    </div>
  );
};

export {
  Lightbox,
  LightboxTrigger,
  LightboxClose,
  LightboxPortal,
  LightboxOverlay,
  LightboxContent,
  LightboxThumbnails,
};
