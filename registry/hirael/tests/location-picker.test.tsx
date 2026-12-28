import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/location-picker';
import * as radix from '@/registry/hirael/bases/radix/components/location-picker';

const registry = { radix, base };

const PLACES = [
  { name: 'Rainbow Street', detail: 'Amman, Jordan', lng: 35.92, lat: 31.95 },
  { name: 'Citadel', detail: 'Amman, Jordan', lng: 35.93, lat: 31.96 },
];

describe.each(Object.entries(registry))(
  'LocationPicker (%s)',
  (_, { LocationPicker, LocationPickerSearch, LocationPickerValue, formatLngLat }) => {
    it('should format coordinates latitude first', () => {
      expect(formatLngLat({ lng: 35.910612, lat: 31.953912 })).toBe('31.95391, 35.91061');
    });

    it('should search, then move the value to the picked place', async () => {
      const user = userEvent.setup();
      const geocode = vi.fn(async () => PLACES);
      const onValueChange = vi.fn();
      render(
        <LocationPicker geocode={geocode} onValueChange={onValueChange}>
          <LocationPickerSearch />
          <LocationPickerValue />
        </LocationPicker>,
      );
      await user.type(screen.getByRole('combobox'), 'Amman');
      expect(await screen.findByRole('option', { name: /Citadel/ })).toBeInTheDocument();
      expect(geocode).toHaveBeenCalledWith('Amman', expect.any(AbortSignal));

      await user.keyboard('{ArrowDown}{Enter}');
      expect(onValueChange).toHaveBeenCalledWith(expect.objectContaining({ name: 'Citadel' }));
      expect(screen.getByText('31.96000, 35.93000')).toBeInTheDocument();
    });

    it('should stay closed after a pick and not search for the picked name', async () => {
      const user = userEvent.setup();
      const geocode = vi.fn(async () => PLACES);
      render(
        <LocationPicker geocode={geocode}>
          <LocationPickerSearch />
        </LocationPicker>,
      );
      const search = screen.getByRole('combobox');
      await user.type(search, 'Amman');
      await user.click(await screen.findByRole('option', { name: /Citadel/ }));
      const searches = geocode.mock.calls.length;

      await new Promise((resolve) => setTimeout(resolve, 800));
      expect(search).toHaveValue('Citadel');
      expect(geocode).toHaveBeenCalledTimes(searches);
      expect(screen.queryByRole('option')).not.toBeInTheDocument();
    });

    it('should hide the results when focus leaves and show them when it returns', async () => {
      const user = userEvent.setup();
      render(
        <LocationPicker geocode={async () => PLACES}>
          <LocationPickerSearch />
        </LocationPicker>,
      );
      await user.type(screen.getByRole('combobox'), 'Amman');
      await screen.findByRole('option', { name: /Citadel/ });

      await user.click(document.body);
      expect(screen.queryByRole('option')).not.toBeInTheDocument();
      await user.click(screen.getByRole('combobox'));
      expect(screen.getByRole('option', { name: /Citadel/ })).toBeInTheDocument();
    });

    it('should say when nothing matches', async () => {
      const user = userEvent.setup();
      render(
        <LocationPicker geocode={async () => []}>
          <LocationPickerSearch />
        </LocationPicker>,
      );
      await user.type(screen.getByRole('combobox'), 'zzzz');
      expect(await screen.findByText('No places found')).toBeInTheDocument();
    });
  },
);
