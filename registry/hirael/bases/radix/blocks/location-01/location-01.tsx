'use client';

import * as React from 'react';
import type { Map as MapLibreMap, Marker as MapLibreMarker } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { ArrowUpRight, MapPin, Phone, Search } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  DEFAULT_MAP_STYLES,
  loadMapLibre,
  useDarkTheme,
} from '@/registry/hirael/bases/radix/components/location-picker';
import { buttonVariants } from '@/registry/hirael/bases/radix/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/hirael/bases/radix/ui/input-group';
import { Label } from '@/registry/hirael/bases/radix/ui/label';
import { Switch } from '@/registry/hirael/bases/radix/ui/switch';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

/** Opening and closing hour per weekday, Sunday first; null is closed all day. */
type WeekHours = readonly ([number, number] | null)[];

interface Store {
  id: string;
  city: string;
  name: string;
  address: string;
  phone: string;
  timeZone: string;
  lng: number;
  lat: number;
  hours: WeekHours;
}

const WEEKDAYS: WeekHours = [null, [9, 18], [9, 18], [9, 18], [9, 18], [9, 20], [10, 16]];
const GULF: WeekHours = [
  [10, 22],
  [10, 22],
  [10, 22],
  [10, 22],
  [10, 22],
  [14, 22],
  [10, 22],
];

const STORES: Store[] = [
  {
    id: 'amman',
    city: 'Amman',
    name: 'Hirael Amman',
    address: '24 Rainbow Street, Jabal Amman',
    phone: '+962 6 555 0142',
    timeZone: 'Asia/Amman',
    lng: 35.9282,
    lat: 31.9516,
    hours: [[10, 19], [10, 19], [10, 19], [10, 19], [10, 19], null, [10, 19]],
  },
  {
    id: 'dubai',
    city: 'Dubai',
    name: 'Hirael Dubai',
    address: 'Gate Village 4, DIFC',
    phone: '+971 4 555 0198',
    timeZone: 'Asia/Dubai',
    lng: 55.2797,
    lat: 25.2131,
    hours: GULF,
  },
  {
    id: 'london',
    city: 'London',
    name: 'Hirael London',
    address: '18 Redchurch Street, Shoreditch',
    phone: '+44 20 5550 0123',
    timeZone: 'Europe/London',
    lng: -0.0754,
    lat: 51.5246,
    hours: WEEKDAYS,
  },
  {
    id: 'berlin',
    city: 'Berlin',
    name: 'Hirael Berlin',
    address: 'Torstraße 102, Mitte',
    phone: '+49 30 5550 1877',
    timeZone: 'Europe/Berlin',
    lng: 13.4003,
    lat: 52.5292,
    hours: WEEKDAYS,
  },
  {
    id: 'toronto',
    city: 'Toronto',
    name: 'Hirael Toronto',
    address: '788 Queen Street West',
    phone: '+1 416 555 0164',
    timeZone: 'America/Toronto',
    lng: -79.4096,
    lat: 43.6458,
    hours: WEEKDAYS,
  },
];

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

// One formatter per store, built once: each reads the clock in that store's own time zone.
const STORE_CLOCKS = new Map(
  STORES.map((store) => [
    store.id,
    new Intl.DateTimeFormat('en-US', {
      timeZone: store.timeZone,
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
    }),
  ]),
);

const clock = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

/** The weekday and hour it is right now where the store is. */
const localTime = (store: Store, now: number) => {
  const formatter = STORE_CLOCKS.get(store.id);
  if (!formatter) throw new Error(`No clock for store ${store.id}`);

  const parts = formatter.formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? '';

  return { day: WEEKDAY_INDEX[part('weekday')], hour: Number(part('hour')) + Number(part('minute')) / 60 };
};

interface OpeningStatus {
  isOpen: boolean;
  label: string;
}

const openingStatus = (store: Store, now: number): OpeningStatus => {
  const { day, hour } = localTime(store, now);
  const today = store.hours[day];
  if (today && hour >= today[0] && hour < today[1]) return { isOpen: true, label: `Open until ${clock(today[1])}` };
  if (today && hour < today[0]) return { isOpen: false, label: `Closed, opens ${clock(today[0])}` };

  for (let offset = 1; offset <= 7; offset++) {
    const next = store.hours[(day + offset) % 7];
    if (!next) continue;
    const when = offset === 1 ? 'tomorrow' : DAY_NAMES[(day + offset) % 7];

    return { isOpen: false, label: `Closed, opens ${when} ${clock(next[0])}` };
  }

  return { isOpen: false, label: 'Closed' };
};

const matchesQuery = (store: Store, needle: string) =>
  !needle || `${store.name} ${store.city} ${store.address}`.toLowerCase().includes(needle);

const MINUTE = 60_000;

// Opening status depends on the visitor's clock, so it's left out of the server render and filled in after.
const useNow = () =>
  React.useSyncExternalStore(
    (onChange) => {
      const timer = window.setInterval(onChange, MINUTE);

      return () => window.clearInterval(timer);
    },
    () => Math.floor(Date.now() / MINUTE) * MINUTE,
    () => null,
  );

const PIN_CLASS =
  'size-4 cursor-pointer rounded-full border-[3px] border-background bg-foreground/60 shadow-md transition-transform';
const SELECTED_ZOOM = 13;

// MapLibre adds its own positioning class to the element, so state is toggled class by class.
const setPinSelected = (element: HTMLElement, isSelected: boolean) => {
  element.classList.toggle('bg-primary', isSelected);
  element.classList.toggle('scale-150', isSelected);
  element.classList.toggle('bg-foreground/60', !isSelected);
};

const createPin = (store: Store, onSelect: (id: string) => void) => {
  const pin = document.createElement('button');
  pin.type = 'button';
  pin.className = PIN_CLASS;
  pin.setAttribute('aria-label', store.name);
  pin.addEventListener('click', () => onSelect(store.id));

  return pin;
};

interface StoreMapProps {
  stores: Store[];
  selectedId: string;
  onSelect: (id: string) => void;
}

/** Builds the map and its pins once; selection and filtering then restyle the pins and move the camera. */
const useStoreMap = ({ stores, selectedId, onSelect }: StoreMapProps) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<MapLibreMap | null>(null);
  const markersRef = React.useRef(new Map<string, MapLibreMarker>());
  const onSelectRef = React.useRef(onSelect);
  const styleUrl = useDarkTheme() ? DEFAULT_MAP_STYLES.dark : DEFAULT_MAP_STYLES.light;
  const styleRef = React.useRef(styleUrl);
  const [isLoaded, setIsLoaded] = React.useState(false);

  React.useLayoutEffect(() => {
    onSelectRef.current = onSelect;
  });

  React.useEffect(() => {
    let isCancelled = false;
    let map: MapLibreMap | null = null;
    const markers = markersRef.current;
    void loadMapLibre().then(({ LngLatBounds, Map, Marker }) => {
      if (isCancelled || !containerRef.current) return;
      const bounds = new LngLatBounds();
      STORES.forEach((store) => bounds.extend([store.lng, store.lat]));
      map = new Map({
        container: containerRef.current,
        style: styleRef.current,
        bounds,
        fitBoundsOptions: { padding: 48 },
        attributionControl: { compact: true },
      });
      for (const store of STORES) {
        const pin = createPin(store, (id) => onSelectRef.current(id));
        markers.set(store.id, new Marker({ element: pin }).setLngLat([store.lng, store.lat]).addTo(map));
      }
      map.on('load', () => setIsLoaded(true));
      mapRef.current = map;
    });

    return () => {
      isCancelled = true;
      map?.remove();
      markers.clear();
      mapRef.current = null;
    };
  }, []);

  React.useEffect(() => {
    if (mapRef.current && isLoaded) mapRef.current.setStyle(styleUrl);
  }, [styleUrl, isLoaded]);

  React.useEffect(() => {
    const visibleIds = new Set(stores.map((store) => store.id));
    for (const [id, marker] of markersRef.current) {
      setPinSelected(marker.getElement(), id === selectedId);
      marker.getElement().hidden = !visibleIds.has(id);
    }
    const store = STORES.find((item) => item.id === selectedId);
    if (store && isLoaded) mapRef.current?.flyTo({ center: [store.lng, store.lat], zoom: SELECTED_ZOOM, speed: 1.4 });
  }, [selectedId, stores, isLoaded]);

  return { containerRef };
};

const StoreMap = (props: StoreMapProps) => {
  const { containerRef } = useStoreMap(props);

  return (
    <div className="relative min-h-72 bg-muted">
      {/* MapLibre styles its container position: relative, so the fill needs to win over it. */}
      <div ref={containerRef} role="application" aria-label="Map of stores" className="absolute! inset-0" />
    </div>
  );
};

interface StoreStatusProps {
  status: OpeningStatus;
}

const StoreStatus = ({ status }: StoreStatusProps) => (
  <span
    className={cn(
      'flex shrink-0 items-center gap-1.5 text-xs',
      status.isOpen ? 'text-success' : 'text-muted-foreground',
    )}
  >
    <span
      aria-hidden
      className={cn('size-1.5 rounded-full', status.isOpen ? 'bg-success' : 'bg-muted-foreground/50')}
    />
    {status.isOpen ? 'Open' : 'Closed'}
  </span>
);

interface StoreActionsProps {
  store: Store;
}

const StoreActions = ({ store }: StoreActionsProps) => (
  <div className="flex flex-wrap gap-2 bg-muted/70 px-4 pb-4">
    <a
      href={`https://www.openstreetmap.org/directions?to=${store.lat}%2C${store.lng}`}
      target="_blank"
      rel="noreferrer"
      className={buttonVariants({ size: 'sm' })}
    >
      Directions
      <ArrowUpRight className="rtl:-scale-x-100" />
    </a>
    <a href={`tel:${store.phone.replace(/\s/g, '')}`} className={buttonVariants({ size: 'sm', variant: 'outline' })}>
      <Phone />
      <span dir="ltr">{store.phone}</span>
    </a>
  </div>
);

interface StoreRowProps {
  store: Store;
  status: OpeningStatus | null;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

const StoreRow = ({ store, status, isSelected, onSelect }: StoreRowProps) => (
  <li className="border-b border-border last:border-b-0">
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={() => onSelect(store.id)}
      className={cn(
        'flex w-full flex-col items-start gap-1.5 px-4 py-4 text-start transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted/50',
        isSelected && 'bg-muted/70 hover:bg-muted/70',
      )}
    >
      <span className="flex w-full items-center justify-between gap-3">
        <span className="text-sm font-medium">{store.name}</span>
        {status && <StoreStatus status={status} />}
      </span>
      <span className="flex items-start gap-1.5 text-sm text-muted-foreground">
        <MapPin aria-hidden className="mt-0.5 size-3.5 shrink-0" />
        {store.address}, {store.city}
      </span>
      {status && <span className="text-xs text-muted-foreground">{status.label}</span>}
    </button>
    {isSelected && <StoreActions store={store} />}
  </li>
);

interface StoreFiltersProps {
  query: string;
  isOpenNowOnly: boolean;
  onQueryChange: (query: string) => void;
  onOpenNowOnlyChange: (isOpenNowOnly: boolean) => void;
}

const StoreFilters = ({ query, isOpenNowOnly, onQueryChange, onOpenNowOnlyChange }: StoreFiltersProps) => (
  <div className="flex flex-col gap-3 border-b border-border p-4">
    <InputGroup>
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput
        aria-label="Search by city or address"
        placeholder="City or address"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
    </InputGroup>
    <div className="flex items-center justify-between gap-3">
      <Label htmlFor="location-open-now">Open now</Label>
      <Switch id="location-open-now" checked={isOpenNowOnly} onCheckedChange={onOpenNowOnlyChange} />
    </div>
  </div>
);

interface StoreListProps {
  stores: Store[];
  now: number | null;
  selectedId: string;
  onSelect: (id: string) => void;
}

const StoreList = ({ stores, now, selectedId, onSelect }: StoreListProps) => (
  <>
    <ul aria-label="Studios" className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      {stores.length === 0 && (
        <li className="flex flex-col items-center gap-1 px-6 py-12 text-center">
          <span className="text-sm font-medium">No studios match</span>
          <span className="text-sm text-muted-foreground">Try another city, or turn off Open now.</span>
        </li>
      )}
      {stores.map((store) => (
        <StoreRow
          key={store.id}
          store={store}
          status={now === null ? null : openingStatus(store, now)}
          isSelected={store.id === selectedId}
          onSelect={onSelect}
        />
      ))}
    </ul>
    <p aria-live="polite" className="border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
      {stores.length} of {STORES.length} studios
    </p>
  </>
);

const Location01 = () => {
  const now = useNow();
  const [query, setQuery] = React.useState('');
  const [isOpenNowOnly, setIsOpenNowOnly] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState(STORES[0].id);

  const needle = query.trim().toLowerCase();
  const stores = STORES.filter(
    (store) => matchesQuery(store, needle) && (!isOpenNowOnly || now === null || openingStatus(store, now).isOpen),
  );

  return (
    <section data-slot="location" className="bg-background px-4 py-16 sm:px-6 md:py-24">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
        <div data-slot="location-header" className="flex max-w-2xl flex-col gap-3">
          <h2 className={cn(ENTER, 'text-3xl font-semibold tracking-tight text-balance sm:text-4xl')}>
            Visit a studio
          </h2>
          <p style={stagger(1)} className={cn(ENTER, 'text-base text-pretty text-muted-foreground')}>
            Five studios where you can try the kit, book a workshop or pick up an order. Hours are shown in each
            studio’s local time.
          </p>
        </div>

        <div
          data-slot="location-card"
          style={stagger(2)}
          className={cn(
            ENTER,
            'grid overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-xs lg:h-[36rem] lg:grid-cols-[24rem_1fr]',
          )}
        >
          <div className="flex min-h-0 flex-col border-b border-border lg:border-e lg:border-b-0">
            <StoreFilters
              query={query}
              isOpenNowOnly={isOpenNowOnly}
              onQueryChange={setQuery}
              onOpenNowOnlyChange={setIsOpenNowOnly}
            />
            <StoreList stores={stores} now={now} selectedId={selectedId} onSelect={setSelectedId} />
          </div>

          <StoreMap stores={stores} selectedId={selectedId} onSelect={setSelectedId} />
        </div>
      </div>
    </section>
  );
};

export default Location01;
