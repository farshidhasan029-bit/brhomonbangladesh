import { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  AlertCircle,
  ArrowRight,
  Car,
  Compass,
  Footprints,
  LocateFixed,
  MapPin,
  Navigation,
  Search,
  TrafficCone,
  X,
} from 'lucide-react';
import { DESTINATIONS, Destination, REGIONAL_ZONES, RegionId } from '../data/destinations';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import { Lang } from '../i18n/translations';

interface BangladeshAtlasProps {
  destinations?: Destination[];
  activeRegion: RegionId;
  focusedDestinationId?: string | null;
  onFocusDestination?: (destId: string) => void;
  onSelectRegion: (region: RegionId) => void;
  onJumpToExpeditions: () => void;
  onInspectDestination: (dest: Destination) => void;
  onStartBooking?: (dest: Destination) => void;
  lang?: Lang;
}

type MapTypeOption = 'roadmap' | 'terrain' | 'satellite' | 'hybrid';
type RouteTravelMode = 'DRIVING' | 'WALKING';

interface RouteMetrics {
  distanceKm: string;
  durationLabel: string;
}

interface CustomOrigin {
  label: string;
  lat: number;
  lng: number;
  isGps?: boolean;
}

const BANGLADESH_CENTER = { lat: 23.685, lng: 90.3563 };
const DEFAULT_ORIGIN: CustomOrigin = {
  label: 'Dhaka Departure Hub',
  lat: 23.7937,
  lng: 90.4066,
};

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

function isQuotaError(err: unknown): boolean {
  const text = err instanceof Error ? err.message : String(err);
  return (
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('QuotaExceeded') ||
    text.includes('429')
  );
}

type ComputeRoutesPromise = ReturnType<typeof google.maps.routes.Route.computeRoutes>;

function TrafficLayerOverlay({ enabled }: { enabled: boolean }) {
  const map = useMap();
  const trafficLayerRef = useRef<google.maps.TrafficLayer | null>(null);

  useEffect(() => {
    if (!map || typeof google === 'undefined' || !google.maps?.TrafficLayer) {
      return;
    }

    if (!trafficLayerRef.current) {
      trafficLayerRef.current = new google.maps.TrafficLayer();
    }

    trafficLayerRef.current.setMap(enabled ? map : null);

    return () => {
      trafficLayerRef.current?.setMap(null);
    };
  }, [map, enabled]);

  return null;
}

interface RouteLayerProps {
  origin: CustomOrigin;
  destination: Destination | null;
  travelMode: RouteTravelMode;
  enabled: boolean;
  onRouteMetrics: (metrics: RouteMetrics | null) => void;
  onRouteError: (message: string | null) => void;
  onRouteLoading: (loading: boolean) => void;
}

function RouteLayer({
  origin,
  destination,
  travelMode,
  enabled,
  onRouteMetrics,
  onRouteError,
  onRouteLoading,
}: RouteLayerProps) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: ComputeRoutesPromise } | null>(null);

  const onMetricsRef = useRef(onRouteMetrics);
  const onErrorRef = useRef(onRouteError);
  const onLoadingRef = useRef(onRouteLoading);
  useEffect(() => {
    onMetricsRef.current = onRouteMetrics;
    onErrorRef.current = onRouteError;
    onLoadingRef.current = onRouteLoading;
  });

  const originLat = origin.lat;
  const originLng = origin.lng;
  const destLat = destination?.latLng.lat ?? 0;
  const destLng = destination?.latLng.lng ?? 0;
  const hasDestination = Boolean(destination);

  useEffect(() => {
    if (!enabled || !hasDestination || !routesLib || !map) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;
      onMetricsRef.current(null);
      onErrorRef.current(null);
      onLoadingRef.current(false);
      return;
    }

    const requestKey = `${originLat},${originLng}->${destLat},${destLng}:${travelMode}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise: ComputeRoutesPromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;
      onErrorRef.current(null);
      onLoadingRef.current(true);

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: { lat: originLat, lng: originLng },
        destination: { lat: destLat, lng: destLng },
        travelMode: travelMode as google.maps.TravelMode,
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        onLoadingRef.current(false);

        if (!routes || routes.length === 0) {
          onMetricsRef.current(null);
          onErrorRef.current(
            travelMode === 'WALKING'
              ? 'No continuous walking trail found across rivers/bridges — try Driving mode.'
              : 'No direct road corridor found between these points.'
          );
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: travelMode === 'WALKING' ? '#0D9488' : '#065F46',
            strokeOpacity: 0.92,
            strokeWeight: 5,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport);
        }

        const km = ((primaryRoute.distanceMeters ?? 0) / 1000).toFixed(0);
        const totalMinutes = Math.round((primaryRoute.durationMillis ?? 0) / 60000);
        const hrs = Math.floor(totalMinutes / 60);
        const mins = totalMinutes % 60;
        const suffix = travelMode === 'WALKING' ? 'walk' : 'drive';
        const durationLabel = hrs > 0 ? `${hrs}h ${mins}m ${suffix}` : `${mins}m ${suffix}`;

        onMetricsRef.current({ distanceKm: km, durationLabel });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        onLoadingRef.current(false);
        onMetricsRef.current(null);

        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onErrorRef.current('Unable to compute live route right now.');
        console.error('Route computation failed:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, hasDestination, routesLib, map, originLat, originLng, destLat, destLng, travelMode]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

interface DestinationMarkerProps {
  destination: Destination;
  isSelected: boolean;
  isInfoOpen: boolean;
  onSelect: () => void;
  onCloseInfo: () => void;
  onInspect: () => void;
  onPlotRoute: () => void;
  lang: Lang;
}

function DestinationMarker({
  destination,
  isSelected,
  isInfoOpen,
  onSelect,
  onCloseInfo,
  onInspect,
  onPlotRoute,
  lang,
}: DestinationMarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const displayName = lang === 'bn' ? destination.nameBn : destination.name;
  const displayDistrict = lang === 'bn' ? destination.districtBn : destination.district;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={destination.latLng}
        title={displayName}
        onClick={onSelect}
      >
        <Pin
          background={isSelected ? '#065F46' : '#FFFFFF'}
          borderColor="#065F46"
          glyphColor={isSelected ? '#FFFFFF' : '#065F46'}
          scale={isSelected ? 1.25 : 1.0}
        />
      </AdvancedMarker>

      {isInfoOpen && marker && (
        <InfoWindow anchor={marker} onCloseClick={onCloseInfo} maxWidth={290}>
          <div className="p-1 text-slate-900 font-sans">
            <p className="text-[11px] font-medium text-emerald-800">
              {destination.regionLabel} · {displayDistrict}
            </p>
            <h4 className="font-display text-base font-semibold text-slate-900 mt-0.5">
              {displayName}
            </h4>
            <p className="text-xs text-slate-600 mt-1">{destination.transitFromDhaka}</p>
            <p className="text-[11px] text-emerald-900 font-medium mt-1">
              {destination.liveCondition}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={onPlotRoute}
                className="px-2.5 py-1.5 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-md cursor-pointer whitespace-nowrap"
              >
                Directions
              </button>
              <button
                type="button"
                onClick={onInspect}
                className="px-2.5 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer whitespace-nowrap"
              >
                Permits &amp; Guide
              </button>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface PlaceSearchBarProps {
  onSelectPlace: (place: { label: string; lat: number; lng: number }) => void;
}

function PlaceSearchBar({ onSelectPlace }: PlaceSearchBarProps) {
  const placesLib = useMapsLibrary('places');
  const map = useMap();
  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const { suggestions, isLoading, error, retry, resetSession } =
    useAutocompleteSuggestions(query, ['bd']);

  const handlePickSuggestion = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      const place = suggestion.placePrediction.toPlace();
      try {
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location', 'viewport'],
        });
        if (place.location) {
          const lat = place.location.lat();
          const lng = place.location.lng();
          const label = place.displayName || suggestion.placePrediction.text.text;
          if (map) {
            if (place.viewport) {
              map.fitBounds(place.viewport);
            } else {
              map.panTo({ lat, lng });
              map.setZoom(13);
            }
          }
          onSelectPlace({ label, lat, lng });
        }
        setQuery(suggestion.placePrediction.text.text);
        setDropdownOpen(false);
        resetSession();
      } catch (err: unknown) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        console.error('Place detail fetch halted:', err);
      }
    },
    [placesLib, map, onSelectPlace, resetSession]
  );

  return (
    <div className="relative w-full">
      <div className="relative">
        <Search
          className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setDropdownOpen(true);
          }}
          onFocus={() => setDropdownOpen(true)}
          placeholder="Search any Bangladesh city, ghat, hotel, or landmark..."
          aria-label="Search Bangladesh places on Google Maps"
          className="w-full pl-9 pr-9 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setDropdownOpen(false);
              resetSession();
            }}
            aria-label="Clear place search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {dropdownOpen && (suggestions.length > 0 || isLoading || error) && (
        <div className="absolute z-30 left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
          {isLoading && (
            <p className="px-4 py-2.5 text-xs text-slate-500">Searching Google Places...</p>
          )}
          {error && (
            <div className="px-4 py-2.5 text-xs text-red-700 flex items-center justify-between gap-2">
              <span>Search unavailable right now.</span>
              <button
                type="button"
                onClick={retry}
                className="underline font-medium cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}
          {suggestions.map((s) => {
            const pred = s.placePrediction;
            if (!pred) return null;
            return (
              <button
                key={pred.placeId || pred.text.text}
                type="button"
                onClick={() => void handlePickSuggestion(s)}
                className="w-full text-left px-4 py-2.5 text-sm text-slate-800 hover:bg-emerald-50 border-b last:border-b-0 border-slate-100 flex items-center gap-2.5 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                <span className="truncate">{pred.text.text}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface AtlasInnerProps extends BangladeshAtlasProps {
  hasKey: boolean;
}

function AtlasInner({
  destinations = DESTINATIONS,
  activeRegion,
  focusedDestinationId,
  onFocusDestination,
  onSelectRegion,
  onJumpToExpeditions,
  onInspectDestination,
  onStartBooking,
  lang = 'en',
  hasKey,
}: AtlasInnerProps) {
  const map = useMap();
  const loadingStatus = useApiLoadingStatus();

  const [mapTypeId, setMapTypeId] = useState<MapTypeOption>('roadmap');
  const [trafficEnabled, setTrafficEnabled] = useState(false);
  const [travelMode, setTravelMode] = useState<RouteTravelMode>('DRIVING');
  const [focusedDestId, setFocusedDestId] = useState<string>(destinations[0]?.id ?? DESTINATIONS[0].id);
  const [infoDestId, setInfoDestId] = useState<string | null>(null);
  const [routeEnabled, setRouteEnabled] = useState(false);
  const [origin, setOrigin] = useState<CustomOrigin>(DEFAULT_ORIGIN);
  const [searchedPlacePin, setSearchedPlacePin] = useState<CustomOrigin | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const [routeMetrics, setRouteMetrics] = useState<RouteMetrics | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  useEffect(() => {
    if (!focusedDestinationId) return;
    const target = destinations.find((d) => d.id === focusedDestinationId);
    if (!target) return;
    setFocusedDestId(target.id);
    setInfoDestId(target.id);
    if (map) {
      map.panTo(target.latLng);
      map.setZoom(11);
    }
  }, [focusedDestinationId, destinations, map]);

  const focusedZone =
    REGIONAL_ZONES.find((z) => z.id === activeRegion) ?? REGIONAL_ZONES[0];

  const focusedDestination =
    destinations.find((d) => d.id === focusedDestId) ??
    destinations.find((d) => d.regionId === activeRegion) ??
    destinations[0];

  const handleSelectZone = (regionId: Exclude<RegionId, 'all'>) => {
    onSelectRegion(regionId);
    const match = destinations.find((d) => d.regionId === regionId);
    if (match) {
      setFocusedDestId(match.id);
      setInfoDestId(match.id);
      onFocusDestination?.(match.id);
      if (map && !routeEnabled) {
        map.panTo(match.latLng);
        map.setZoom(9);
      }
    }
  };

  const handlePickSpotPill = (dest: Destination) => {
    setFocusedDestId(dest.id);
    setInfoDestId(dest.id);
    onSelectRegion(dest.regionId);
    onFocusDestination?.(dest.id);
    if (map && !routeEnabled) {
      map.panTo(dest.latLng);
      map.setZoom(11);
    }
  };

  const handleUseMyGps = () => {
    setGpsError(null);
    if (!('geolocation' in navigator)) {
      setGpsError('Browser GPS is unavailable on this device.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        const gpsOrigin: CustomOrigin = {
          label: 'My Live GPS Location',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          isGps: true,
        };
        setOrigin(gpsOrigin);
        setSearchedPlacePin(null);
        if (map && !routeEnabled) {
          map.panTo({ lat: gpsOrigin.lat, lng: gpsOrigin.lng });
          map.setZoom(12);
        }
      },
      (err) => {
        setGpsLoading(false);
        setGpsError(
          err.code === 1
            ? 'Location permission was declined — search your departure city above.'
            : 'Unable to acquire GPS fix right now.'
        );
      },
      { enableHighAccuracy: true, timeout: 9000 }
    );
  };

  const handleResetView = () => {
    setRouteEnabled(false);
    setInfoDestId(null);
    if (map) {
      map.panTo(BANGLADESH_CENTER);
      map.setZoom(7);
    }
  };

  const apiFailed =
    !hasKey ||
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE;

  return (
    <section id="live-map" className="py-16 md:py-20 border-t border-slate-200 bg-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-7">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              {lang === 'bn'
                ? 'সারা বাংলাদেশের লাইভ মানচিত্র, স্যাটেলাইট ভিউ ও রুট খুঁজুন'
                : 'Interactive Google Map of Bangladesh'}
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            Search any town or ghat, pan and zoom with Street View, check live traffic, or plot real-time directions from your GPS location.
          </p>
        </div>

        {/* Quick Spot Selector Strip */}
        <div className="flex flex-wrap items-center gap-2">
          {destinations.map((dest) => {
            const active = dest.id === focusedDestination.id;
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => handlePickSpotPill(dest)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-emerald-800 border-emerald-800 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{lang === 'bn' ? dest.nameBn : dest.name.split('&')[0].trim()}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Live Interactive Google Map */}
          <div className="lg:col-span-8 flex flex-col gap-3">
            {/* Search + Layer Switcher + Live Traffic + GPS Bar */}
            <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between">
              <div className="flex-1 min-w-0">
                <PlaceSearchBar
                  onSelectPlace={(place) => {
                    setSearchedPlacePin(place);
                    setOrigin(place);
                    setGpsError(null);
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleUseMyGps}
                  disabled={gpsLoading}
                  title="Use current GPS coordinates as starting point"
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    origin.isGps
                      ? 'bg-emerald-50 border-emerald-700 text-emerald-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>{gpsLoading ? 'Locating...' : 'My Location'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTrafficEnabled((prev) => !prev)}
                  aria-pressed={trafficEnabled}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    trafficEnabled
                      ? 'bg-amber-50 border-amber-600 text-amber-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <TrafficCone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Traffic</span>
                </button>

                <div
                  className="flex items-center gap-0.5 p-1 bg-slate-100 border border-slate-200 rounded-lg"
                  role="group"
                  aria-label="Map layer mode"
                >
                  {(['roadmap', 'terrain', 'satellite', 'hybrid'] as MapTypeOption[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setMapTypeId(mode)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap cursor-pointer ${
                        mapTypeId === mode
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {gpsError && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                {gpsError}
              </p>
            )}

            {/* Explicit Height Google Maps Canvas */}
            <div className="relative w-full h-[460px] lg:h-[540px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              {apiFailed ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-50">
                  <AlertCircle className="w-8 h-8 text-amber-700 mb-3" aria-hidden="true" />
                  <p className="font-display text-lg font-semibold text-slate-900">
                    Google Maps failed to initialize
                  </p>
                  <p className="text-sm text-slate-600 mt-1 max-w-md">
                    Verify your Google Maps API key or network connection and reload the preview.
                  </p>
                </div>
              ) : (
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  defaultCenter={BANGLADESH_CENTER}
                  defaultZoom={7}
                  mapTypeId={mapTypeId}
                  gestureHandling="greedy"
                  zoomControl={true}
                  scaleControl={true}
                  streetViewControl={true}
                  fullscreenControl={true}
                  mapTypeControl={false}
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  style={{ width: '100%', height: '100%' }}
                >
                  <TrafficLayerOverlay enabled={trafficEnabled} />

                  {/* Origin / Live GPS Marker */}
                  <AdvancedMarker
                    position={{ lat: origin.lat, lng: origin.lng }}
                    title={origin.label}
                  >
                    <Pin
                      background={origin.isGps ? '#2563EB' : '#0F172A'}
                      borderColor={origin.isGps ? '#1E3A8A' : '#0F172A'}
                      glyphColor="#FFFFFF"
                      scale={0.95}
                    />
                  </AdvancedMarker>

                  {/* Searched Place Pin */}
                  {searchedPlacePin && (
                    <AdvancedMarker
                      position={{ lat: searchedPlacePin.lat, lng: searchedPlacePin.lng }}
                      title={searchedPlacePin.label}
                    >
                      <Pin background="#D97706" borderColor="#92400E" glyphColor="#FFFFFF" scale={1.0} />
                    </AdvancedMarker>
                  )}

                  {/* Verified Bangladesh Destination Pins */}
                  {destinations.map((dest) => (
                    <DestinationMarker
                      key={dest.id}
                      destination={dest}
                      isSelected={dest.id === focusedDestination.id}
                      isInfoOpen={infoDestId === dest.id}
                      lang={lang}
                      onSelect={() => {
                        setFocusedDestId(dest.id);
                        setInfoDestId(dest.id);
                        onSelectRegion(dest.regionId);
                        onFocusDestination?.(dest.id);
                      }}
                      onCloseInfo={() => setInfoDestId(null)}
                      onInspect={() => onInspectDestination(dest)}
                      onPlotRoute={() => {
                        setFocusedDestId(dest.id);
                        setRouteEnabled(true);
                      }}
                    />
                  ))}

                  {/* Live Google Routes API Polyline Layer */}
                  <RouteLayer
                    origin={origin}
                    destination={focusedDestination}
                    travelMode={travelMode}
                    enabled={routeEnabled}
                    onRouteMetrics={setRouteMetrics}
                    onRouteError={setRouteError}
                    onRouteLoading={setRouteLoading}
                  />
                </GoogleMap>
              )}
            </div>

            {/* Live Route & Controls Strip */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-700">
                <span className="font-medium text-slate-900">
                  From: {origin.label}
                </span>
                {origin.label !== DEFAULT_ORIGIN.label && (
                  <button
                    type="button"
                    onClick={() => {
                      setOrigin(DEFAULT_ORIGIN);
                      setSearchedPlacePin(null);
                      setGpsError(null);
                    }}
                    className="text-emerald-800 underline underline-offset-2 cursor-pointer"
                  >
                    Reset to Dhaka
                  </button>
                )}
                {routeLoading && <span className="text-slate-500">Computing live route...</span>}
                {routeMetrics && routeEnabled && !routeLoading && (
                  <span className="font-mono-tabular font-semibold text-emerald-800">
                    {routeMetrics.distanceKm} km · {routeMetrics.durationLabel}
                  </span>
                )}
                {routeError && (
                  <span className="text-amber-800 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {routeError}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {/* Travel Mode Selector */}
                <div
                  className="inline-flex items-center p-0.5 bg-white border border-slate-200 rounded-lg"
                  role="group"
                  aria-label="Route travel mode"
                >
                  <button
                    type="button"
                    onClick={() => setTravelMode('DRIVING')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                      travelMode === 'DRIVING'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Car className="w-3 h-3" aria-hidden="true" />
                    <span>Drive</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTravelMode('WALKING')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                      travelMode === 'WALKING'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Footprints className="w-3 h-3" aria-hidden="true" />
                    <span>Walk</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setRouteEnabled((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    routeEnabled
                      ? 'bg-emerald-800 border-emerald-800 text-white'
                      : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {routeEnabled ? 'Hide Route' : `Directions to ${focusedDestination.district}`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleResetView}
                  title="Reset map zoom to full Bangladesh"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg whitespace-nowrap cursor-pointer"
                >
                  <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Bangladesh View</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Selected Pin Details + Regional Corridors */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-4">
            {/* Active Pin Snapshot Card */}
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-medium text-emerald-800">
                    {focusedDestination.division} · {focusedDestination.district} ·{' '}
                    {focusedDestination.upazila}
                  </p>
                  <h3 className="font-display text-lg font-semibold text-slate-900 mt-0.5">
                    {lang === 'bn' ? focusedDestination.nameBn : focusedDestination.name}
                  </h3>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {focusedDestination.transitFromDhaka}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setRouteEnabled(true)}
                  className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap cursor-pointer transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Plot Live Route</span>
                </button>
                {onStartBooking && (
                  <button
                    type="button"
                    onClick={() => onStartBooking(focusedDestination)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg whitespace-nowrap cursor-pointer transition-colors shadow-xs"
                  >
                    <span>Book Trip Here →</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onInspectDestination(focusedDestination)}
                  className="px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg whitespace-nowrap cursor-pointer transition-colors"
                >
                  Permits &amp; Guide
                </button>
              </div>
            </div>

            {/* 5 Regional Corridors */}
            <div className="space-y-2">
              {REGIONAL_ZONES.map((zone) => {
                const isSelected = zone.id === focusedZone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => handleSelectZone(zone.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                      isSelected
                        ? 'bg-emerald-50/70 border-emerald-700'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <MapPin
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isSelected ? 'text-emerald-800' : 'text-slate-400'
                            }`}
                            aria-hidden="true"
                          />
                          <h4 className="font-semibold text-slate-900 text-sm truncate">
                            {zone.name}
                          </h4>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 pl-5 line-clamp-1">
                          {zone.signature}
                        </p>
                      </div>
                      <span className="font-mono-tabular text-[11px] text-slate-500 whitespace-nowrap shrink-0">
                        {zone.bestMonths}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectRegion(focusedZone.id);
                onJumpToExpeditions();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Browse {focusedZone.name} Highlights</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BangladeshAtlas(props: BangladeshAtlasProps) {
  const hasKey = Boolean(MAPS_API_KEY);

  if (!hasKey) {
    return <AtlasInner {...props} hasKey={false} />;
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      language="en"
      region="BD"
      libraries={['marker', 'routes', 'places']}
    >
      <AtlasInner {...props} hasKey={true} />
    </APIProvider>
  );
}
