import type * as React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';

import BaseContact from '@/registry/hirael/bases/base/blocks/contact-01/contact-01';
import BaseDashboard02 from '@/registry/hirael/bases/base/blocks/dashboard-02/dashboard-02';
import BaseDashboard04 from '@/registry/hirael/bases/base/blocks/dashboard-04/dashboard-04';
import BaseDashboard05 from '@/registry/hirael/bases/base/blocks/dashboard-05/dashboard-05';
import BaseOnboarding from '@/registry/hirael/bases/base/blocks/onboarding-01/onboarding-01';
import BaseSettings from '@/registry/hirael/bases/base/blocks/settings-01/settings-01';
import RadixContact from '@/registry/hirael/bases/radix/blocks/contact-01/contact-01';
import RadixDashboard02 from '@/registry/hirael/bases/radix/blocks/dashboard-02/dashboard-02';
import RadixDashboard04 from '@/registry/hirael/bases/radix/blocks/dashboard-04/dashboard-04';
import RadixDashboard05 from '@/registry/hirael/bases/radix/blocks/dashboard-05/dashboard-05';
import RadixOnboarding from '@/registry/hirael/bases/radix/blocks/onboarding-01/onboarding-01';
import RadixSettings from '@/registry/hirael/bases/radix/blocks/settings-01/settings-01';

interface SelectCase {
  block: string;
  Block: React.ComponentType;
  name: string;
  label: string;
}

const cases: SelectCase[] = [
  { block: 'radix contact-01', Block: RadixContact, name: 'Topic', label: 'General question' },
  { block: 'base contact-01', Block: BaseContact, name: 'Topic', label: 'General question' },
  { block: 'radix dashboard-02', Block: RadixDashboard02, name: 'Date range', label: 'Last 7 days' },
  { block: 'base dashboard-02', Block: BaseDashboard02, name: 'Date range', label: 'Last 7 days' },
  { block: 'radix dashboard-04', Block: RadixDashboard04, name: 'Week range', label: 'This week' },
  { block: 'base dashboard-04', Block: BaseDashboard04, name: 'Week range', label: 'This week' },
  { block: 'radix dashboard-05', Block: RadixDashboard05, name: 'Time range', label: 'Last 4 hours' },
  { block: 'base dashboard-05', Block: BaseDashboard05, name: 'Time range', label: 'Last 4 hours' },
  { block: 'radix settings-01', Block: RadixSettings, name: 'Language', label: 'English' },
  { block: 'base settings-01', Block: BaseSettings, name: 'Language', label: 'English' },
  { block: 'radix settings-01', Block: RadixSettings, name: 'Time zone', label: 'Amman (GMT+3)' },
  { block: 'base settings-01', Block: BaseSettings, name: 'Time zone', label: 'Amman (GMT+3)' },
  { block: 'radix settings-01', Block: RadixSettings, name: 'Week starts on', label: 'Monday' },
  { block: 'base settings-01', Block: BaseSettings, name: 'Week starts on', label: 'Monday' },
];

// jsdom has none of the layout APIs these blocks and the select popup call.
beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  Element.prototype.scrollIntoView ??= () => {};
  Element.prototype.hasPointerCapture ??= () => false;
});

describe('Block select labels', () => {
  it.each(cases)('should show "$label" for $name in $block', ({ Block, name, label }) => {
    render(<Block />);
    expect(screen.getByRole('combobox', { name }).querySelector('[data-slot="select-value"]')).toHaveTextContent(label);
  });
});

describe.each(Object.entries({ radix: RadixOnboarding, base: BaseOnboarding }))(
  'Onboarding01 (%s)',
  (_, Onboarding) => {
    it('should show the label of the picked role', async () => {
      const user = userEvent.setup();
      render(<Onboarding />);
      await user.type(screen.getByRole('textbox', { name: 'Workspace name' }), 'Hirael Labs');
      await user.click(screen.getByRole('button', { name: 'Continue' }));
      const trigger = await screen.findByRole('combobox', { name: 'What do you do?' });
      await user.click(trigger);
      await user.click(await screen.findByRole('option', { name: 'Engineer' }));
      expect(trigger.querySelector('[data-slot="select-value"]')).toHaveTextContent(/^Engineer$/);
    });
  },
);
