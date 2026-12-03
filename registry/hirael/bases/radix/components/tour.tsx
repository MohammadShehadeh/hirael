'use client';

import * as React from 'react';
import {
  ACTIONS,
  EVENTS,
  LIFECYCLE,
  useJoyride,
  type EventData,
  type Step,
  type TooltipRenderProps,
} from 'react-joyride';

import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

export interface TourStep {
  target: string | React.RefObject<HTMLElement | null>;
  title: React.ReactNode;
  description?: React.ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
}

export interface TourLabels {
  next?: React.ReactNode;
  back?: React.ReactNode;
  skip?: React.ReactNode;
  finish?: React.ReactNode;
}

interface TourContextValue {
  open: boolean;
  step: number;
  start: (at?: number) => void;
  stop: () => void;
  next: () => void;
  back: () => void;
}

const TourContext = React.createContext<TourContextValue | null>(null);

interface TourCardContextValue {
  steps: TourStep[];
  labels?: TourLabels;
}

const TourCardContext = React.createContext<TourCardContextValue>({ steps: [] });

const resolveTarget = (target: TourStep['target']): HTMLElement | null =>
  typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target.current;

const useTour = () => {
  const ctx = React.useContext(TourContext);
  if (!ctx) {
    throw new Error('Tour compound parts must be used inside <Tour>');
  }

  return ctx;
};

const TourCard = ({ index, step, primaryProps }: TooltipRenderProps) => {
  const { next, back, stop } = useTour();
  const { steps, labels } = React.useContext(TourCardContext);
  const titleId = React.useId();
  const descriptionId = React.useId();

  // Steps whose target is not on the page are passed over, so the counter and the buttons leave them out.
  const available = steps.flatMap((item, i) => (resolveTarget(item.target) ? [i] : []));
  const position = available.indexOf(index);
  const isFirst = !available.some((i) => i < index);
  const isLast = !available.some((i) => i > index);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={step.content ? descriptionId : undefined}
      data-slot="tour-card"
      className="w-72 max-w-[calc(100vw-2rem)] rounded-md border border-border bg-popover p-4 text-popover-foreground shadow-lg"
    >
      <p data-slot="tour-counter" className="text-xs text-muted-foreground uppercase tabular-nums">
        {(position === -1 ? 0 : position) + 1} / {Math.max(available.length, 1)}
      </p>
      <h2 id={titleId} data-slot="tour-title" className="mt-1.5 text-sm leading-tight font-semibold">
        {step.title}
      </h2>
      {step.content && (
        <p
          id={descriptionId}
          data-slot="tour-description"
          className="mt-1 text-xs leading-relaxed text-muted-foreground"
        >
          {step.content}
        </p>
      )}
      <div data-slot="tour-controls" className="mt-4 flex items-center justify-between gap-2">
        <Button data-slot="tour-skip" variant="ghost" size="sm" onClick={stop}>
          {labels?.skip ?? 'Skip'}
        </Button>
        <div className="flex items-center gap-2">
          <Button data-slot="tour-back" variant="outline" size="sm" onClick={back} disabled={isFirst}>
            {labels?.back ?? 'Back'}
          </Button>
          {/* Joyride moves focus to the element marked data-action="primary" when a step opens. */}
          <Button data-slot="tour-next" data-action={primaryProps['data-action']} size="sm" onClick={next}>
            {isLast ? (labels?.finish ?? 'Finish') : (labels?.next ?? 'Next')}
          </Button>
        </div>
      </div>
    </div>
  );
};

type TourDestination = number | 'finish' | 'close';

/** Where the tour goes once Joyride reports that a step ended or that its target is missing. */
const resolveDestination = (
  { action, index }: EventData,
  stepCount: number,
  shownStep: number | null,
): TourDestination => {
  if (action === ACTIONS.CLOSE) return 'close';

  // A step whose target is not on the page is passed over in the direction of travel.
  const target = index + (action === ACTIONS.PREV ? -1 : 1);
  if (target >= 0 && target < stepCount) return target;

  // A tour that never showed a card has nothing to finish and nowhere to return to.
  if (shownStep === null) return 'close';
  // Going back with no earlier target on the page returns to the step that was showing.
  if (target < 0) return shownStep;

  return 'finish';
};

const buildJoyrideStep = (item: TourStep): Step => ({
  target: item.target,
  title: item.title,
  content: item.description,
  placement: item.side ?? 'bottom',
});

const BEHAVIOR_OPTIONS = {
  skipBeacon: true,
  spotlightRadius: 8,
  offset: 12,
  blockTargetInteraction: true,
  overlayClickAction: false,
  targetWaitTimeout: 0,
  zIndex: 50,
} as const;

// The card brings its own border and shadow, so Joyride's arrow and drop shadow are turned off.
const FLOATING_OPTIONS = { hideArrow: true, shiftOptions: { padding: 16 } };
const OVERLAY_STYLES = {
  floater: { filter: 'none' },
  spotlight: { stroke: 'var(--ring)', strokeOpacity: 0.6, strokeWidth: 2 },
};

interface TourOverlayParams {
  steps: TourStep[];
  open: boolean;
  step: number;
  scrollIntoView: boolean;
  spotlightPadding: number;
  onStepChange: (step: number) => void;
  onStop: () => void;
  onFinish?: () => void;
}

/** Runs Joyride with the step index kept by the caller, so `step` and `onStepChange` keep working. */
const useTourOverlay = (params: TourOverlayParams) => {
  const { steps, open, step, scrollIntoView, spotlightPadding } = params;
  // The step whose card is on screen, or null while none has been shown since the tour opened.
  const shownStepRef = React.useRef<number | null>(null);

  const handleEvent = (event: EventData) => {
    if (event.type === EVENTS.TOUR_START) shownStepRef.current = null;
    if (event.type === EVENTS.TOOLTIP) shownStepRef.current = event.index;
    if (event.type === EVENTS.TOUR_END) return params.onStop();
    if (event.type !== EVENTS.STEP_AFTER && event.type !== EVENTS.TARGET_NOT_FOUND) return;

    const destination = resolveDestination(event, steps.length, shownStepRef.current);
    if (typeof destination === 'number') return params.onStepChange(destination);

    if (destination === 'finish') params.onFinish?.();
    params.onStop();
  };

  // Joyride compares function props by their source text and keeps the first one it saw, so the handler
  // it holds reads the latest closure through this ref.
  const handleEventRef = React.useRef(handleEvent);
  React.useEffect(() => {
    handleEventRef.current = handleEvent;
  });

  const { controls, Tour: overlay } = useJoyride({
    steps: steps.map(buildJoyrideStep),
    run: open,
    stepIndex: step,
    continuous: true,
    scrollToFirstStep: scrollIntoView,
    onEvent: (event) => handleEventRef.current(event),
    tooltipComponent: TourCard,
    loaderComponent: null,
    floatingOptions: FLOATING_OPTIONS,
    options: { ...BEHAVIOR_OPTIONS, skipScroll: !scrollIntoView, spotlightPadding },
    styles: OVERLAY_STYLES,
  });

  // Joyride only reports a move made while a card is showing; one made mid-transition would strand the tour.
  const isShowingCard = () => controls.info().lifecycle === LIFECYCLE.TOOLTIP;

  const next = () => {
    if (isShowingCard()) controls.next();
  };

  const back = () => {
    if (step > 0 && isShowingCard()) controls.prev();
  };

  return { next, back, overlay };
};

/** Arrow keys move through the tour while it is open, mirrored when the page reads right to left. */
const useArrowKeys = (open: boolean, next: () => void, back: () => void) => {
  const moveRef = React.useRef({ next, back });
  React.useEffect(() => {
    moveRef.current = { next, back };
  });

  React.useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;

      event.preventDefault();
      const isRtl = getComputedStyle(document.body).direction === 'rtl';
      const isForward = (event.key === 'ArrowRight') !== isRtl;
      if (isForward) moveRef.current.next();
      if (!isForward) moveRef.current.back();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);
};

export interface TourProps {
  steps: TourStep[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  step?: number;
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  onFinish?: () => void;
  scrollIntoView?: boolean;
  spotlightPadding?: number;
  labels?: TourLabels;
  children?: React.ReactNode;
}

const Tour = ({
  steps,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  step: stepProp,
  defaultStep = 0,
  onStepChange,
  onFinish,
  scrollIntoView = true,
  spotlightPadding = 8,
  labels,
  children,
}: TourProps) => {
  const [open, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen,
    onChange: onOpenChange,
  });
  const [step, setStep] = useControllableState({
    prop: stepProp,
    defaultProp: defaultStep,
    onChange: onStepChange,
  });

  const stop = () => setOpen(false);
  const start = (at?: number) => {
    setStep(at ?? 0);
    setOpen(true);
  };

  const { next, back, overlay } = useTourOverlay({
    steps,
    open,
    step,
    scrollIntoView,
    spotlightPadding,
    onStepChange: setStep,
    onStop: stop,
    onFinish,
  });
  useArrowKeys(open, next, back);

  const ctx: TourContextValue = { open, step, start, stop, next, back };

  return (
    <TourContext.Provider value={ctx}>
      {children}
      <TourCardContext.Provider value={{ steps, labels }}>{overlay}</TourCardContext.Provider>
    </TourContext.Provider>
  );
};

export interface TourTriggerProps extends React.ComponentProps<typeof Button> {
  /** Step index to start at, 0-based. */
  at?: number;
}

const TourTrigger = ({ at, onClick, ...props }: TourTriggerProps) => {
  const { start } = useTour();

  return (
    <Button
      {...props}
      data-slot="tour-trigger"
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) start(at);
      }}
    />
  );
};

export { Tour, TourTrigger, useTour };
