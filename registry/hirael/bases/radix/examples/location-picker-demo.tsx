'use client';

import * as React from 'react';

import { useT } from '@/lib/demo-locale';
import {
  LocationPicker,
  LocationPickerLocate,
  LocationPickerMap,
  LocationPickerSearch,
  LocationPickerValue,
  type LngLat,
} from '@/registry/hirael/bases/radix/components/location-picker';

const LocationPickerDemo = () => {
  const t = useT();
  const [value, setValue] = React.useState<LngLat>({ lng: 35.9106, lat: 31.9539 });

  return (
    <LocationPicker value={value} onValueChange={setValue} zoom={13} className="w-full max-w-2xl">
      <LocationPickerSearch
        placeholder={t({ en: 'Search for a place', ar: 'ابحث عن مكان' })}
        noResultsMessage={t({ en: 'No places found', ar: 'لا توجد أماكن' })}
      />
      <LocationPickerMap
        label={t({
          en: 'Map. Click or drag the pin to choose a location.',
          ar: 'خريطة. انقر أو اسحب الدبوس لاختيار موقع.',
        })}
        gestureHints={t({
          en: {
            windows: 'Use Ctrl + scroll to zoom the map',
            mac: 'Use ⌘ + scroll to zoom the map',
            touch: 'Use two fingers to move the map',
          },
          ar: {
            windows: 'استخدم Ctrl مع التمرير لتكبير الخريطة',
            mac: 'استخدم ⌘ مع التمرير لتكبير الخريطة',
            touch: 'استخدم إصبعين لتحريك الخريطة',
          },
        })}
      />
      <div className="flex items-center justify-between gap-3">
        <LocationPickerLocate errorMessage={t({ en: 'Couldn’t get your location', ar: 'تعذّر تحديد موقعك' })}>
          {t({ en: 'Use my location', ar: 'استخدم موقعي' })}
        </LocationPickerLocate>
        <LocationPickerValue />
      </div>
    </LocationPicker>
  );
};

export default LocationPickerDemo;
