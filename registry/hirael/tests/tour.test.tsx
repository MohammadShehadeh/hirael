import * as React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/tour';
import * as radix from '@/registry/hirael/bases/radix/components/tour';

const registry = {
  radix,
  base,
};

describe.each(Object.entries(registry))('Tour (%s)', (_, { Tour, TourTrigger }) => {
  const setup = (props: Partial<React.ComponentProps<typeof Tour>> = {}) => {
    const onFinish = vi.fn();
    const onStepChange = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <Tour
        steps={[
          { target: '#first', title: 'First step', description: 'About the first target.' },
          { target: '#missing', title: 'Missing step' },
          { target: '#last', title: 'Last step' },
        ]}
        scrollIntoView={false}
        onFinish={onFinish}
        onStepChange={onStepChange}
        onOpenChange={onOpenChange}
        {...props}
      >
        <TourTrigger>Start tour</TourTrigger>
        <div id="first">First target</div>
        <div id="last">Last target</div>
      </Tour>,
    );
    const user = userEvent.setup();
    const start = () => user.click(screen.getByRole('button', { name: 'Start tour' }));

    return { user, start, onFinish, onStepChange, onOpenChange };
  };

  it('should open on the first step with its title and description', async () => {
    const { start } = setup();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await start();
    const card = await screen.findByRole('dialog', { name: 'First step' });
    expect(card).toHaveAccessibleDescription('About the first target.');
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
  });

  it('should pass over a step whose target is not on the page', async () => {
    const { user, start, onStepChange } = setup();
    await start();
    await screen.findByRole('dialog', { name: 'First step' });

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByRole('dialog', { name: 'Last step' })).toBeInTheDocument();
    expect(onStepChange).toHaveBeenLastCalledWith(2);

    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(await screen.findByRole('dialog', { name: 'First step' })).toBeInTheDocument();
    expect(onStepChange).toHaveBeenLastCalledWith(0);
  });

  it('should call onFinish and close after the last step', async () => {
    const { user, start, onFinish, onOpenChange } = setup();
    await start();
    await screen.findByRole('dialog', { name: 'First step' });
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByRole('dialog', { name: 'Last step' });

    await user.click(screen.getByRole('button', { name: 'Finish' }));
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should close without finishing on skip and on Escape', async () => {
    const { user, start, onFinish } = setup();
    await start();
    await screen.findByRole('dialog', { name: 'First step' });
    await user.click(screen.getByRole('button', { name: 'Skip' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await start();
    await screen.findByRole('dialog', { name: 'First step' });
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('should move between steps with the arrow keys', async () => {
    const { user, start } = setup();
    await start();
    await screen.findByRole('dialog', { name: 'First step' });

    await user.keyboard('{ArrowRight}');
    expect(await screen.findByRole('dialog', { name: 'Last step' })).toBeInTheDocument();

    await user.keyboard('{ArrowLeft}');
    expect(await screen.findByRole('dialog', { name: 'First step' })).toBeInTheDocument();
  });

  it('should count only the steps on the page and finish on the last of them', async () => {
    const { user, start, onFinish } = setup({
      steps: [
        { target: '#missing-before', title: 'Missing before' },
        { target: '#first', title: 'First step' },
        { target: '#last', title: 'Last step' },
        { target: '#missing-after', title: 'Missing after' },
      ],
    });
    await start();
    const first = await screen.findByRole('dialog', { name: 'First step' });
    expect(first).toHaveTextContent('1 / 2');
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    const last = await screen.findByRole('dialog', { name: 'Last step' });
    expect(last).toHaveTextContent('2 / 2');

    await user.click(screen.getByRole('button', { name: 'Finish' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('should close without finishing when no target is on the page', async () => {
    const { start, onFinish, onOpenChange } = setup({
      steps: [
        { target: '#missing-one', title: 'Missing one' },
        { target: '#missing-two', title: 'Missing two' },
      ],
    });
    await start();

    await waitFor(() => expect(onOpenChange).toHaveBeenLastCalledWith(false));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('should stay usable when the arrow key is pressed twice in a row', async () => {
    const { user, start } = setup({
      steps: [
        { target: '#first', title: 'First step' },
        { target: '#last', title: 'Second step' },
        { target: '#first', title: 'Third step' },
      ],
    });
    await start();
    await screen.findByRole('dialog', { name: 'First step' });

    // The second press may land while the next card is still opening; it must not strand the tour.
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(await screen.findByRole('dialog', { name: /Second step|Third step/ })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('should call the latest onFinish', async () => {
    const stale = vi.fn();
    const latest = vi.fn();
    const steps = [{ target: '#first', title: 'First step' }];
    const tree = (onFinish: () => void) => (
      <Tour steps={steps} scrollIntoView={false} onFinish={() => onFinish()}>
        <TourTrigger>Start tour</TourTrigger>
        <div id="first">First target</div>
      </Tour>
    );
    const { rerender } = render(tree(stale));
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Start tour' }));
    await screen.findByRole('dialog', { name: 'First step' });

    rerender(tree(latest));
    await user.click(screen.getByRole('button', { name: 'Finish' }));
    expect(latest).toHaveBeenCalledTimes(1);
    expect(stale).not.toHaveBeenCalled();
  });

  it('should use the given labels', async () => {
    const { start } = setup({ labels: { next: 'Continue', back: 'Previous', skip: 'Not now' } });
    await start();
    await screen.findByRole('dialog', { name: 'First step' });

    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Not now' })).toBeInTheDocument();
  });
});
