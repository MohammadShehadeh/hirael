'use client';

import * as React from 'react';
import type { Map as MapLibreMap, Marker as MapLibreMarker } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { LocateFixed, MapPin, Search } from 'lucide-react';
import { z } from 'zod';

import { cn } from '@/lib/utils';
import { useControllableState } from '@/registry/hirael/hooks/use-controllable-state';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/hirael/bases/radix/ui/input-group';
import { Spinner } from '@/registry/hirael/bases/radix/ui/spinner';

export interface LngLat {
  lng: number;
  lat: number;
}

export interface Place extends LngLat {
  name: string;
  /** Second line, such as the city and country. */
  detail?: string;
}

export interface MapStyles {
  light: string;
  dark: string;
}

export type Geocode = (query: string, signal?: AbortSignal) => Promise<Place[]>;

/**
 * Loads MapLibre on mount, so it stays out of the first bundle and off the server. Bundlers don't emit its worker
 * file beside the chunk, so the worker comes from the CDN copy of the same version unless you call `setWorkerUrl`
 * with your own first.
 */
export const loadMapLibre = () =>
  import('maplibre-gl').then((maplibre) => {
    if (!maplibre.getWorkerUrl()) {
      maplibre.setWorkerUrl(
        `https://cdn.jsdelivr.net/npm/maplibre-gl@${maplibre.getVersion()}/dist/maplibre-gl-worker.mjs`,
      );
    }

    return maplibre;
  });

/** Free OpenStreetMap styles from OpenFreeMap; no key needed. */
export const DEFAULT_MAP_STYLES: MapStyles = {
  light: 'https://tiles.openfreemap.org/styles/positron',
  dark: 'https://tiles.openfreemap.org/styles/dark',
};

const GEOCODE_TIMEOUT_MS = 8000;

const photonResponseSchema = z.object({
  features: z.array(
    z.object({
      geometry: z.object({ coordinates: z.tuple([z.number(), z.number()]) }),
      properties: z.object({
        name: z.string().optional(),
        street: z.string().optional(),
        housenumber: z.string().optional(),
        city: z.string().optional(),
        state: z.string().optional(),
        country: z.string().optional(),
      }),
    }),
  ),
});

type PhotonFeature = z.infer<typeof photonResponseSchema>['features'][number];

const placeFromPhoton = ({ geometry, properties }: PhotonFeature, query: string): Place => {
  const street = [properties.street, properties.housenumber].filter(Boolean).join(' ');

  return {
    lng: geometry.coordinates[0],
    lat: geometry.coordinates[1],
    name: properties.name ?? (street || properties.city || query),
    detail: [properties.city, properties.state, properties.country].filter(Boolean).join(', '),
  };
};

/** Place search on Photon, the free OpenStreetMap geocoder. Swap it through `geocode` for your own provider. */
export const photonGeocode: Geocode = async (query, signal) => {
  const timeout = AbortSignal.timeout(GEOCODE_TIMEOUT_MS);
  const response = await fetch(`https://photon.komoot.io/api/?limit=5&q=${encodeURIComponent(query)}`, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok) return [];

  const parsed = photonResponseSchema.safeParse(await response.json());
  if (!parsed.success) return [];

  return parsed.data.features.map((feature) => placeFromPhoton(feature, query));
};

export const formatLngLat = ({ lat, lng }: LngLat, digits = 5) => `${lat.toFixed(digits)}, ${lng.toFixed(digits)}`;

/** Follows the `dark` class on the root element, the way shadcn themes switch. */
export const useDarkTheme = () =>
  React.useSyncExternalStore(
    (onChange) => {
      const observer = new MutationObserver(onChange);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

      return () => observer.disconnect();
    },
    () => document.documentElement.classList.contains('dark'),
    () => false,
  );

interface LocationPickerContextValue {
  value: LngLat;
  setValue: (value: LngLat) => void;
  zoom: number;
  geocode: Geocode;
  flyTo: (value: LngLat) => void;
  mapRef: React.RefObject<MapLibreMap | null>;
}

const LocationPickerContext = React.createContext<LocationPickerContextValue | null>(null);

const useLocationPicker = () => {
  const ctx = React.useContext(LocationPickerContext);
  if (!ctx) throw new Error('LocationPicker parts must be used inside <LocationPicker>');

  return ctx;
};

const LONDON: LngLat = { lng: -0.1276, lat: 51.5072 };
const PLACE_ZOOM = 14;

export interface LocationPickerProps extends Omit<React.ComponentProps<'div'>, 'defaultValue'> {
  value?: LngLat;
  defaultValue?: LngLat;
  onValueChange?: (value: LngLat) => void;
  /** Starting zoom, from 0 (the world) to about 18 (a building). */
  zoom?: number;
  /** Turns a query into places; defaults to Photon. */
  geocode?: Geocode;
}

const LocationPicker = ({
  value: valueProp,
  defaultValue = LONDON,
  onValueChange,
  zoom = 12,
  geocode = photonGeocode,
  className,
  ...props
}: LocationPickerProps) => {
  const [value, setValue] = useControllableState({
    prop: valueProp,
    defaultProp: defaultValue,
    onChange: onValueChange,
  });
  const mapRef = React.useRef<MapLibreMap | null>(null);

  const flyTo = (next: LngLat) => {
    setValue(next);
    mapRef.current?.flyTo({ center: [next.lng, next.lat], zoom: Math.max(mapRef.current.getZoom(), PLACE_ZOOM) });
  };

  return (
    <LocationPickerContext.Provider value={{ value, setValue, zoom, geocode, flyTo, mapRef }}>
      <div data-slot="location-picker" className={cn('flex flex-col gap-2', className)} {...props} />
    </LocationPickerContext.Provider>
  );
};

const PIN_CLASS = 'size-5 cursor-grab touch-none rounded-full border-[3px] border-background bg-primary shadow-md';

export interface MapGestureHints {
  windows: string;
  mac: string;
  touch: string;
}

const DEFAULT_GESTURE_HINTS: MapGestureHints = {
  windows: 'Use Ctrl + scroll to zoom the map',
  mac: 'Use ⌘ + scroll to zoom the map',
  touch: 'Use two fingers to move the map',
};

const hintLocale = ({ windows, mac, touch }: MapGestureHints) => ({
  'CooperativeGesturesHandler.WindowsHelpText': windows,
  'CooperativeGesturesHandler.MacHelpText': mac,
  'CooperativeGesturesHandler.MobileHelpText': touch,
});

/** Builds the map once; later values move the marker and later themes swap the style, without a rebuild. */
const usePickerMap = (styles: MapStyles, gestureHints: MapGestureHints) => {
  const { value, setValue, zoom, mapRef } = useLocationPicker();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const markerRef = React.useRef<MapLibreMarker | null>(null);
  const styleUrl = useDarkTheme() ? styles.dark : styles.light;
  const [isLoaded, setIsLoaded] = React.useState(false);
  const initialRef = React.useRef({ value, zoom, styleUrl, gestureHints, setValue });

  React.useLayoutEffect(() => {
    initialRef.current.setValue = setValue;
  });

  React.useEffect(() => {
    let isCancelled = false;
    let map: MapLibreMap | null = null;
    void loadMapLibre().then(({ Map, Marker }) => {
      if (isCancelled || !containerRef.current) return;
      const { value: start, zoom: startZoom, styleUrl: startStyle, gestureHints: hints } = initialRef.current;
      map = new Map({
        container: containerRef.current,
        style: startStyle,
        center: [start.lng, start.lat],
        zoom: startZoom,
        attributionControl: { compact: true },
        // One finger and a plain wheel scroll the page past the map instead of getting stuck in it.
        cooperativeGestures: true,
        locale: hintLocale(hints),
      });
      // A styled element instead of the default SVG pin, whose colour attribute can't read a theme variable.
      const pin = document.createElement('div');
      pin.className = PIN_CLASS;
      const marker = new Marker({ element: pin, draggable: true }).setLngLat([start.lng, start.lat]).addTo(map);
      marker.on('dragend', () => initialRef.current.setValue(marker.getLngLat()));
      map.on('click', (event) => initialRef.current.setValue({ lng: event.lngLat.lng, lat: event.lngLat.lat }));
      map.on('load', () => setIsLoaded(true));
      markerRef.current = marker;
      mapRef.current = map;
    });

    return () => {
      isCancelled = true;
      map?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [mapRef]);

  React.useEffect(() => {
    markerRef.current?.setLngLat([value.lng, value.lat]);
  }, [value]);

  React.useEffect(() => {
    if (mapRef.current && isLoaded) mapRef.current.setStyle(styleUrl);
  }, [styleUrl, isLoaded, mapRef]);

  return { containerRef, isLoaded };
};

export interface LocationPickerMapProps extends React.ComponentProps<'div'> {
  /** Map style URLs for each theme; the map follows the `dark` class on the root element. */
  styles?: MapStyles;
  /** Accessible name of the map. */
  label?: string;
  /** Shown over the map when someone scrolls it or drags it with one finger. */
  gestureHints?: MapGestureHints;
}

const LocationPickerMap = ({
  styles = DEFAULT_MAP_STYLES,
  label = 'Map. Click or drag the pin to choose a location.',
  gestureHints = DEFAULT_GESTURE_HINTS,
  className,
  children,
  ...props
}: LocationPickerMapProps) => {
  const { containerRef, isLoaded } = usePickerMap(styles, gestureHints);

  return (
    <div
      data-slot="location-picker-map"
      className={cn('relative h-72 overflow-hidden rounded-lg border border-border bg-muted', className)}
      {...props}
    >
      {/* MapLibre styles its container position: relative, so the fill needs to win over it. */}
      <div ref={containerRef} role="application" aria-label={label} className="absolute! inset-0" />
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
          <Spinner />
        </div>
      )}
      {children}
    </div>
  );
};

const MIN_QUERY_LENGTH = 3;
const SEARCH_DEBOUNCE_MS = 300;

type SearchState =
  | { status: 'idle' }
  /** The last results stay listed while the next search runs, so the list doesn't flicker shut. */
  | { status: 'loading'; previous: Place[] | null }
  | { status: 'done'; places: Place[] };

const listedPlaces = (state: SearchState) => {
  if (state.status === 'done') return state.places;
  if (state.status === 'loading') return state.previous;

  return null;
};

/** Debounced geocoding; a newer query aborts the one still in flight. */
const usePlaceSearch = (query: string) => {
  const { geocode } = useLocationPicker();
  const [state, setState] = React.useState<SearchState>({ status: 'idle' });

  React.useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < MIN_QUERY_LENGTH) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setState((current) => ({ status: 'loading', previous: listedPlaces(current) }));
      void geocode(trimmed, controller.signal)
        .then((places) => setState({ status: 'done', places }))
        .catch(() => {
          if (!controller.signal.aborted) setState({ status: 'done', places: [] });
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, geocode]);

  return { state, reset: () => setState({ status: 'idle' }) };
};

interface PlaceResultsProps {
  id: string;
  places: Place[];
  highlighted: number;
  noResultsMessage: string;
  onHighlight: (index: number) => void;
  onSelect: (place: Place) => void;
}

const PlaceResults = ({ id, places, highlighted, noResultsMessage, onHighlight, onSelect }: PlaceResultsProps) => (
  <ul
    id={id}
    role="listbox"
    className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
  >
    {places.length === 0 && <li className="px-2 py-1.5 text-sm text-muted-foreground">{noResultsMessage}</li>}
    {places.map((place, index) => (
      <li
        key={`${place.lng},${place.lat}`}
        id={`${id}-${index}`}
        role="option"
        aria-selected={index === highlighted}
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => onSelect(place)}
        onPointerMove={() => onHighlight(index)}
        className={cn(
          'flex cursor-default items-start gap-2 rounded-sm px-2 py-1.5 text-sm',
          index === highlighted && 'bg-accent text-accent-foreground',
        )}
      >
        <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate">{place.name}</span>
          {place.detail && <span className="truncate text-xs text-muted-foreground">{place.detail}</span>}
        </span>
      </li>
    ))}
  </ul>
);

/** The search text and the places to list for it. */
const usePlaceField = () => {
  const [text, setText] = React.useState('');
  // Apart from the text, so filling in the picked place's name doesn't search for it.
  const [query, setQuery] = React.useState('');
  const [isOpen, setIsOpen] = React.useState(false);
  const { state, reset } = usePlaceSearch(query);

  const handleTextChange = (next: string) => {
    setText(next);
    setQuery(next);
    setIsOpen(true);
  };

  const fillIn = (name: string) => {
    setText(name);
    setQuery('');
    reset();
  };

  return {
    text,
    places: isOpen && query.trim().length >= MIN_QUERY_LENGTH ? listedPlaces(state) : null,
    isLoading: state.status === 'loading',
    setIsOpen,
    handleTextChange,
    fillIn,
  };
};

export interface LocationPickerSearchProps extends Omit<React.ComponentProps<'input'>, 'onSelect'> {
  noResultsMessage?: string;
  /** Fires with the place picked from the results. */
  onPlaceSelect?: (place: Place) => void;
}

const listSteps = new Map([
  ['ArrowDown', 1],
  ['ArrowUp', -1],
]);

interface ResultKeysOptions {
  places: Place[] | null;
  onPick: (place: Place) => void;
  onClose: () => void;
}

const useResultKeys = ({ places, onPick, onClose }: ResultKeysOptions) => {
  const [highlighted, setHighlighted] = React.useState(0);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      onClose();

      return;
    }
    if (!places?.length) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      onPick(places[highlighted]);

      return;
    }

    const step = listSteps.get(event.key);
    if (!step) return;

    event.preventDefault();
    setHighlighted((highlighted + step + places.length) % places.length);
  };

  return { highlighted, setHighlighted, handleKeyDown };
};

const LocationPickerSearch = ({
  placeholder = 'Search for a place',
  noResultsMessage = 'No places found',
  onPlaceSelect,
  onFocus,
  onBlur,
  className,
  ...props
}: LocationPickerSearchProps) => {
  const { flyTo } = useLocationPicker();
  const { text, places, isLoading, setIsOpen, handleTextChange, fillIn } = usePlaceField();
  const listId = React.useId();

  const handlePlaceSelect = (place: Place) => {
    flyTo(place);
    fillIn(place.name);
    onPlaceSelect?.(place);
  };

  const { highlighted, setHighlighted, handleKeyDown } = useResultKeys({
    places,
    onPick: handlePlaceSelect,
    onClose: () => setIsOpen(false),
  });

  return (
    <div data-slot="location-picker-search" className={cn('relative', className)}>
      <InputGroup>
        <InputGroupAddon>{isLoading ? <Spinner /> : <Search />}</InputGroupAddon>
        <InputGroupInput
          role="combobox"
          aria-expanded={places !== null}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={places?.length ? `${listId}-${highlighted}` : undefined}
          placeholder={placeholder}
          value={text}
          onFocus={(event) => {
            onFocus?.(event);
            setIsOpen(true);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            setIsOpen(false);
          }}
          onChange={(event) => {
            handleTextChange(event.target.value);
            setHighlighted(0);
          }}
          onKeyDown={handleKeyDown}
          {...props}
        />
      </InputGroup>
      {places && (
        <PlaceResults
          id={listId}
          places={places}
          highlighted={highlighted}
          noResultsMessage={noResultsMessage}
          onHighlight={setHighlighted}
          onSelect={handlePlaceSelect}
        />
      )}
    </div>
  );
};

type LocateStatus = 'idle' | 'locating' | 'error';

const GEOLOCATION_TIMEOUT_MS = 10_000;

export interface LocationPickerLocateProps extends React.ComponentProps<typeof Button> {
  errorMessage?: string;
}

const LocationPickerLocate = ({
  children = 'Use my location',
  errorMessage = 'Couldn’t get your location',
  ...props
}: LocationPickerLocateProps) => {
  const { flyTo } = useLocationPicker();
  const [status, setStatus] = React.useState<LocateStatus>('idle');

  const handleLocate = () => {
    if (!navigator.geolocation) return setStatus('error');

    setStatus('locating');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setStatus('idle');
        flyTo({ lng: coords.longitude, lat: coords.latitude });
      },
      () => setStatus('error'),
      { enableHighAccuracy: true, timeout: GEOLOCATION_TIMEOUT_MS },
    );
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      data-slot="location-picker-locate"
      disabled={status === 'locating'}
      onClick={handleLocate}
      {...props}
    >
      {status === 'locating' ? <Spinner /> : <LocateFixed />}
      {status === 'error' ? errorMessage : children}
    </Button>
  );
};

const LocationPickerValue = ({ className, ...props }: React.ComponentProps<'output'>) => {
  const { value } = useLocationPicker();

  return (
    <output
      data-slot="location-picker-value"
      dir="ltr"
      className={cn('text-xs text-muted-foreground tabular-nums', className)}
      {...props}
    >
      {formatLngLat(value)}
    </output>
  );
};

export { LocationPicker, LocationPickerLocate, LocationPickerMap, LocationPickerSearch, LocationPickerValue };
