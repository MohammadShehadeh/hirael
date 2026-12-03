'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { AnimatePresence, type HTMLMotionProps, MotionConfig, motion } from 'motion/react';
import { X } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';

interface MorphingDialogContextValue {
  isOpen: boolean;
  layoutId: string;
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
  const value: MorphingDialogContextValue = { isOpen, layoutId: `morphing-dialog-${reactId}` };

  return (
    <MorphingDialogContext.Provider value={value}>
      <DialogPrimitive.Root open={isOpen} onOpenChange={setOpen}>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </DialogPrimitive.Root>
    </MorphingDialogContext.Provider>
  );
};

export type MorphingDialogTriggerProps = HTMLMotionProps<'div'>;

const MorphingDialogTrigger = ({ className, children, style, onKeyDown, ...props }: MorphingDialogTriggerProps) => {
  const { layoutId } = useMorphingDialog();

  return (
    <DialogPrimitive.Trigger asChild>
      <motion.div
        {...props}
        layoutId={layoutId}
        data-slot="morphing-dialog-trigger"
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || (event.key !== 'Enter' && event.key !== ' ')) return;
          // The trigger is a card, not a <button>, so the keyboard has to click it.
          event.preventDefault();
          event.currentTarget.click();
        }}
        style={{ borderRadius: 12, ...style }}
        className={cn(
          'cursor-pointer overflow-hidden border border-border bg-card text-card-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
          className,
        )}
      >
        {children}
      </motion.div>
    </DialogPrimitive.Trigger>
  );
};

export type MorphingDialogContentProps = HTMLMotionProps<'div'>;

const MorphingDialogContent = ({ className, children, style, ...props }: MorphingDialogContentProps) => {
  const { isOpen, layoutId } = useMorphingDialog();

  return (
    // Force-mounted so AnimatePresence, not the dialog, decides when the closing morph has finished.
    <DialogPrimitive.Portal forceMount>
      <AnimatePresence>
        {isOpen && (
          <div data-slot="morphing-dialog-portal">
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                data-slot="morphing-dialog-overlay"
                className="fixed inset-0 z-50 bg-background/70 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </DialogPrimitive.Overlay>
            <div
              data-slot="morphing-dialog-positioner"
              className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <DialogPrimitive.Content asChild forceMount>
                <motion.div
                  {...props}
                  layoutId={layoutId}
                  data-slot="morphing-dialog-content"
                  style={{ borderRadius: 12, ...style }}
                  className={cn(
                    'pointer-events-auto relative overflow-hidden border border-border bg-card text-card-foreground shadow-lg focus:outline-none',
                    className,
                  )}
                >
                  {children}
                </motion.div>
              </DialogPrimitive.Content>
            </div>
          </div>
        )}
      </AnimatePresence>
    </DialogPrimitive.Portal>
  );
};

export type MorphingDialogTitleProps = React.ComponentProps<typeof DialogPrimitive.Title>;

const MorphingDialogTitle = ({ className, ...props }: MorphingDialogTitleProps) => {
  return (
    <DialogPrimitive.Title
      data-slot="morphing-dialog-title"
      className={cn('text-lg font-semibold tracking-tight text-foreground', className)}
      {...props}
    />
  );
};

export type MorphingDialogDescriptionProps = React.ComponentProps<typeof DialogPrimitive.Description>;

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

const MorphingDialogClose = ({ className, children, ...props }: MorphingDialogCloseProps) => {
  return (
    <DialogPrimitive.Close asChild>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        data-slot="morphing-dialog-close"
        aria-label="Close"
        className={cn('absolute end-3 top-3', className)}
        {...props}
      >
        {children ?? <X className="size-4" />}
      </Button>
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
