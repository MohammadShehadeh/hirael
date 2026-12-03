'use client';

import * as React from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { AnimatePresence, type HTMLMotionProps, MotionConfig, motion } from 'motion/react';
import { X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/base/ui/button';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

interface MorphingDialogContextValue {
  isOpen: boolean;
  layoutId: string;
  finishClosing: () => void;
}

const MorphingDialogContext = React.createContext<MorphingDialogContextValue | null>(null);

const useMorphingDialog = () => {
  const ctx = React.useContext(MorphingDialogContext);
  if (!ctx) {
    throw new Error('MorphingDialog parts must be used within <MorphingDialog>');
  }

  return ctx;
};

export interface MorphingDialogProps {
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const MorphingDialog = ({ children, open: openProp, defaultOpen, onOpenChange }: MorphingDialogProps) => {
  const [isOpen, setOpen] = useControllableState({
    prop: openProp,
    defaultProp: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  const reactId = React.useId();
  const actionsRef = React.useRef<DialogPrimitive.Root.Actions | null>(null);
  const finishClosing = () => actionsRef.current?.unmount();

  // What the dialog itself believes. It trails `isOpen` on the way out so every close, including one made
  // by setting `open` from outside, goes through onOpenChange and can keep the popup for the closing morph.
  const [isDialogOpen, setIsDialogOpen] = React.useState(isOpen);
  if (isOpen && !isDialogOpen) setIsDialogOpen(true);

  React.useEffect(() => {
    if (!isOpen && isDialogOpen) actionsRef.current?.close();
  }, [isOpen, isDialogOpen]);

  const value: MorphingDialogContextValue = { isOpen, layoutId: `morphing-dialog-${reactId}`, finishClosing };

  return (
    <MorphingDialogContext.Provider value={value}>
      <DialogPrimitive.Root
        open={isDialogOpen}
        actionsRef={actionsRef}
        onOpenChange={(next, details) => {
          // Motion plays the closing morph, so the dialog must not hide its popup the moment it closes.
          if (!next) details.preventUnmountOnClose();

          setIsDialogOpen(next);
          if (next !== isOpen) setOpen(next);
        }}
      >
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </DialogPrimitive.Root>
    </MorphingDialogContext.Provider>
  );
};

export type MorphingDialogTriggerProps = HTMLMotionProps<'div'>;

const MorphingDialogTrigger = ({ className, style, onClick, ...props }: MorphingDialogTriggerProps) => {
  const { layoutId } = useMorphingDialog();

  return (
    <DialogPrimitive.Trigger
      nativeButton={false}
      data-slot="morphing-dialog-trigger"
      onClick={(event) => {
        // The trigger renders a div, which Base UI's button-typed event does not describe.
        onClick?.(event as unknown as React.MouseEvent<HTMLDivElement>);
        // Base UI only skips its own handler when told to, so a prevented click leaves the dialog closed.
        if (event.defaultPrevented) event.preventBaseUIHandler();
      }}
      className={cn(
        'cursor-pointer overflow-hidden border border-border bg-card text-card-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        className,
      )}
      render={<motion.div {...props} layoutId={layoutId} style={{ borderRadius: 12, ...style }} />}
    />
  );
};

export type MorphingDialogContentProps = HTMLMotionProps<'div'>;

const MorphingDialogContent = ({ className, style, ...props }: MorphingDialogContentProps) => {
  const { isOpen, layoutId, finishClosing } = useMorphingDialog();

  return (
    <AnimatePresence onExitComplete={finishClosing}>
      {isOpen && (
        // Kept mounted so AnimatePresence, not the dialog, decides when the closing morph has finished.
        <DialogPrimitive.Portal keepMounted data-slot="morphing-dialog-portal">
          <DialogPrimitive.Backdrop
            data-slot="morphing-dialog-overlay"
            className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm"
            render={<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}
          />
          <div
            data-slot="morphing-dialog-positioner"
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <DialogPrimitive.Popup
              data-slot="morphing-dialog-content"
              className={cn(
                'pointer-events-auto relative overflow-hidden border border-border bg-card text-card-foreground shadow-lg focus:outline-none',
                className,
              )}
              render={<motion.div {...props} layoutId={layoutId} style={{ borderRadius: 12, ...style }} />}
            />
          </div>
        </DialogPrimitive.Portal>
      )}
    </AnimatePresence>
  );
};

export type MorphingDialogTitleProps = React.ComponentProps<'h2'>;

const MorphingDialogTitle = ({ className, ...props }: MorphingDialogTitleProps) => {
  return (
    <DialogPrimitive.Title
      data-slot="morphing-dialog-title"
      className={cn('text-lg font-semibold tracking-tight text-foreground', className)}
      {...props}
    />
  );
};

export type MorphingDialogDescriptionProps = React.ComponentProps<'p'>;

const MorphingDialogDescription = ({ className, ...props }: MorphingDialogDescriptionProps) => {
  return (
    <DialogPrimitive.Description
      data-slot="morphing-dialog-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  );
};

export type MorphingDialogCloseProps = React.ComponentProps<typeof Button>;

const MorphingDialogClose = ({ className, children, onClick, ...props }: MorphingDialogCloseProps) => {
  return (
    <DialogPrimitive.Close
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) event.preventBaseUIHandler();
      }}
      render={
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          data-slot="morphing-dialog-close"
          aria-label="Close"
          className={cn('absolute end-3 top-3', className)}
          {...props}
        />
      }
    >
      {children ?? <X className="size-4" />}
    </DialogPrimitive.Close>
  );
};

export {
  MorphingDialog,
  MorphingDialogTrigger,
  MorphingDialogContent,
  MorphingDialogTitle,
  MorphingDialogDescription,
  MorphingDialogClose,
};
