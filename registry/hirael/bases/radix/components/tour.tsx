'use client';

import * as React from 'react';
import { ACTIONS, EVENTS, useJoyride, type EventData, type Step, type TooltipRenderProps } from 'react-joyride';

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

const TourLabelsContext = React.createContext<TourLabels | undefined>(undefined);

const useTour = () => {
  const ctx = React.useContext(TourContext);
  if (!ctx) {
    throw new Error('Tour compound parts must be used inside <Tour>');
  }

  return ctx;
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

const TourCard = ({ index, size, isLastStep, step, backProps, primaryProps, skipProps }: TooltipRenderProps) => {
  const labels = React.useContext(TourLabelsContext);
  const titleId = React.useId();
  const descriptionId = React.useId();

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
        {index + 1} / {size}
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
        <Button data-slot="tour-skip" variant="ghost" size="sm" onClick={skipProps.onClick}>
          {labels?.skip ?? 'Skip'}
        </Button>
        <div className="flex items-center gap-2">
          <Button data-slot="tour-back" variant="outline" size="sm" onClick={backProps.onClick} disabled={index === 0}>
            {labels?.back ?? 'Back'}
          </Button>
          {/* Joyride moves focus to the element marked data-action="primary" when a step opens. */}
          <Button
            data-slot="tour-next"
            data-action={primaryProps['data-action']}
            size="sm"
            onClick={primaryProps.onClick}
          >
            {isLastStep ? (labels?.finish ?? 'Finish') : (labels?.next ?? 'Next')}
          </Button>
        </div>
      </div>
    </div>
  );
};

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

  // Joyride reports what happened; the step index stays ours, so `step` and `onStepChange` keep working.
  const handleEvent = ({ action, index, type }: EventData) => {
    if (type === EVENTS.TOUR_END) {
      stop();

      return;
    }
    const missing = type === EVENTS.TARGET_NOT_FOUND;
    if (type !== EVENTS.STEP_AFTER && !missing) return;
    if (action === ACTIONS.CLOSE) {
      stop();

      return;
    }
    // A step whose target is not on the page is passed over in the direction of travel.
    const target = index + (action === ACTIONS.PREV ? -1 : 1);
    if (target >= 0 && target < steps.length) {
      setStep(target);

      return;
    }
    // Walking off the end finishes the tour; a tour that opens with no target on the page only closes.
    if (target >= steps.length && action === ACTIONS.NEXT) onFinish?.();
    stop();
  };

  const { controls, Tour: overlay } = useJoyride({
    steps: steps.map((item): Step => ({
      target: item.target,
      title: item.title,
      content: item.description,
      placement: item.side ?? 'bottom',
    })),
    run: open,
    stepIndex: step,
    continuous: true,
    scrollToFirstStep: scrollIntoView,
    onEvent: handleEvent,
    tooltipComponent: TourCard,
    loaderComponent: null,
    floatingOptions: { hideArrow: true, shiftOptions: { padding: 16 } },
    options: {
      skipBeacon: true,
      skipScroll: !scrollIntoView,
      spotlightPadding,
      spotlightRadius: 8,
      offset: 12,
      blockTargetInteraction: true,
      overlayClickAction: false,
      targetWaitTimeout: 0,
      zIndex: 50,
    },
    styles: {
      floater: { filter: 'none' },
      spotlight: { stroke: 'var(--ring)', strokeOpacity: 0.6, strokeWidth: 2 },
    },
  });

  const next = () => controls.next();

  const back = () => {
    if (step > 0) controls.prev();
  };

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const rtl = getComputedStyle(document.body).direction === 'rtl';
      if ((event.key === 'ArrowRight') !== rtl) controls.next();
      else if (step > 0) controls.prev();
    };
    document.addEventListener('keydown', onKeyDown);

    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, step, controls]);

  const ctx: TourContextValue = { open, step, start, stop, next, back };

  return (
    <TourContext.Provider value={ctx}>
      {children}
      <TourLabelsContext.Provider value={labels}>{overlay}</TourLabelsContext.Provider>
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
