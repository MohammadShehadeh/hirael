import * as React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MotionGlobalConfig } from 'motion/react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/morphing-dialog';
import * as radix from '@/registry/hirael/bases/radix/components/morphing-dialog';

const registry = {
  radix,
  base,
};

// Motion drops a zero-sized measurement, and jsdom measures everything as zero, so without a box the
// closing morph never reports that it finished and the dialog never leaves the page.
const MEASURED_BOX = { x: 0, y: 0, top: 0, left: 0, right: 100, bottom: 100, width: 100, height: 100 };

beforeAll(() => {
  MotionGlobalConfig.skipAnimations = true;
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ ...MEASURED_BOX, toJSON: () => MEASURED_BOX });
});

afterAll(() => {
  MotionGlobalConfig.skipAnimations = false;
  vi.restoreAllMocks();
});

describe.each(Object.entries(registry))(
  'MorphingDialog (%s)',
  (
    _,
    {
      MorphingDialog,
      MorphingDialogTrigger,
      MorphingDialogContent,
      MorphingDialogTitle,
      MorphingDialogDescription,
      MorphingDialogClose,
    },
  ) => {
    interface SetupOptions {
      root?: Partial<React.ComponentProps<typeof MorphingDialog>>;
      onTriggerClick?: React.MouseEventHandler<HTMLDivElement>;
      onCloseClick?: React.MouseEventHandler<HTMLButtonElement>;
    }

    const tree = ({ root, onTriggerClick, onCloseClick }: SetupOptions = {}) => (
      <MorphingDialog {...root}>
        <MorphingDialogTrigger onClick={onTriggerClick}>Open card</MorphingDialogTrigger>
        <MorphingDialogContent>
          <MorphingDialogTitle>Card title</MorphingDialogTitle>
          <MorphingDialogDescription>Card description</MorphingDialogDescription>
          <MorphingDialogClose onClick={onCloseClick} />
        </MorphingDialogContent>
      </MorphingDialog>
    );

    const setup = (options: SetupOptions = {}) => {
      const view = render(tree(options));

      return { user: userEvent.setup(), ...view };
    };

    const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    it('should open from the trigger as a labelled dialog and close from the close button', async () => {
      const onOpenChange = vi.fn();
      const { user } = setup({ root: { onOpenChange } });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      await user.click(screen.getByText('Open card'));
      const dialog = await screen.findByRole('dialog', { name: 'Card title' });
      expect(dialog).toHaveAccessibleDescription('Card description');
      expect(onOpenChange).toHaveBeenLastCalledWith(true);

      await user.click(screen.getByRole('button', { name: 'Close' }));
      await closed();
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it('should open with the keyboard and close on Escape', async () => {
      const { user } = setup();
      screen.getByText('Open card').focus();
      await user.keyboard('{Enter}');
      expect(await screen.findByRole('dialog', { name: 'Card title' })).toBeInTheDocument();

      await user.keyboard('{Escape}');
      await closed();
    });

    it('should stay closed when the trigger click is prevented', async () => {
      const { user } = setup({ onTriggerClick: (event) => event.preventDefault() });
      await user.click(screen.getByText('Open card'));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should stay open when the close click is prevented', async () => {
      const { user } = setup({ onCloseClick: (event) => event.preventDefault() });
      await user.click(screen.getByText('Open card'));
      await screen.findByRole('dialog', { name: 'Card title' });

      await user.click(screen.getByRole('button', { name: 'Close' }));
      expect(screen.getByRole('dialog', { name: 'Card title' })).toBeInTheDocument();
    });

    it('should follow a controlled open prop', async () => {
      const onOpenChange = vi.fn();
      const { rerender } = setup({ root: { open: true, onOpenChange } });
      await screen.findByRole('dialog', { name: 'Card title' });

      rerender(tree({ root: { open: false, onOpenChange } }));
      await closed();
      expect(onOpenChange).not.toHaveBeenCalled();
    });
  },
);
