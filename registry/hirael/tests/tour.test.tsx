import * as React from 'react';
import { render, screen } from '@testing-library/react';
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

  it('should use the given labels', async () => {
    const { start } = setup({ labels: { next: 'Continue', back: 'Previous', skip: 'Not now' } });
    await start();
    await screen.findByRole('dialog', { name: 'First step' });

    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Not now' })).toBeInTheDocument();
  });
});
