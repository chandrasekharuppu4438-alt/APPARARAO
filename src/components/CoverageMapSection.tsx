/// <reference types="google.maps" />
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BUSINESS_INFO,
  CITY_HUBS,
  buildWhatsAppUrl,
  type CityHub,
} from '../data/catalog';
import { MapErrorBoundary } from './MapErrorBoundary';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';

interface SelectedMapTarget {
  name: string;
  subtitle: string;
  position: { lat: number; lng: number };
  isHeadOffice: boolean;
}

const HEAD_OFFICE_TARGET: SelectedMapTarget = {
  name: BUSINESS_INFO.officeLabel,
  subtitle: `${BUSINESS_INFO.officeRegion} · ${BUSINESS_INFO.officeCoordsText}`,
  position: BUSINESS_INFO.officeCoords,
  isHeadOffice: true,
};

function isQuotaError(err: unknown): boolean {
  const text = String(err ?? '');
  return (
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('QuotaExceededError') ||
    text.includes('429')
  );
}

interface InnerMapProps {
  selectedCity: CityHub;
  onStatusChange: (status: string | null) => void;
}

function InteractiveOfficeMap({ selectedCity, onStatusChange }: InnerMapProps) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');

  const [target, setTarget] = useState<SelectedMapTarget>(HEAD_OFFICE_TARGET);
  const [infoOpen, setInfoOpen] = useState(true);
  const [mapReady, setMapReady] = useState(false);

  // Cache live Places API (New) lookups to avoid redundant billable requests
  const cacheRef = useRef<Record<string, SelectedMapTarget>>({
    Vijayawada: HEAD_OFFICE_TARGET,
  });

  const lastSearchedCityRef = useRef<string>('Vijayawada');

  const focusTarget = useCallback(
    (next: SelectedMapTarget) => {
      setTarget(next);
      setInfoOpen(true);
      if (map) {
        map.panTo(next.position);
        map.setZoom(next.isHeadOffice ? 15 : 11);
      }
    },
    [map]
  );

  useEffect(() => {
    const cityName = selectedCity.name;
    if (cityName === lastSearchedCityRef.current && !selectedCity.isHeadOffice) {
      return;
    }

    if (selectedCity.isHeadOffice) {
      lastSearchedCityRef.current = cityName;
      onStatusChange(null);
      focusTarget(HEAD_OFFICE_TARGET);
      return;
    }

    const cached = cacheRef.current[cityName];
    if (cached) {
      lastSearchedCityRef.current = cityName;
      onStatusChange(null);
      focusTarget(cached);
      return;
    }

    if (!placesLib) return;

    let cancelled = false;
    lastSearchedCityRef.current = cityName;
    onStatusChange(`Locating ${cityName} service zone…`);

    placesLib.Place.searchByText({
      textQuery: selectedCity.searchQuery,
      fields: ['displayName', 'location', 'formattedAddress'],
      maxResultCount: 1,
      region: 'IN',
    })
      .then((res: { places?: google.maps.places.Place[] }) => {
        if (cancelled) return;
        const firstPlace = res?.places?.[0];
        if (firstPlace?.location) {
          const resolved: SelectedMapTarget = {
            name: `${selectedCity.name} Service Zone`,
            subtitle:
              firstPlace.formattedAddress ??
              `${selectedCity.zone} · ${selectedCity.state}`,
            position: {
              lat: firstPlace.location.lat(),
              lng: firstPlace.location.lng(),
            },
            isHeadOffice: false,
          };
          cacheRef.current[cityName] = resolved;
          onStatusChange(null);
          focusTarget(resolved);
        } else {
          onStatusChange(
            `Showing head office pin — request doorstep service in ${selectedCity.name} via phone or WhatsApp.`
          );
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onStatusChange(
          `Unable to load ${cityName} map focus right now. Head office remains pinned at ${BUSINESS_INFO.officeCoordsText}.`
        );
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCity, placesLib, focusTarget, onStatusChange]);

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${target.position.lat},${target.position.lng}`;

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      defaultCenter={BUSINESS_INFO.officeCoords}
      defaultZoom={15}
      gestureHandling="cooperative"
      streetViewControl={false}
      mapTypeControl={false}
      className="w-full h-full"
      onTilesLoaded={() => setMapReady(true)}
    >
      {mapReady && (
        <AdvancedMarker
          position={target.position}
          title={target.name}
          onClick={() => setInfoOpen(true)}
        >
          <div
            className={`w-8 h-8 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white ${
              target.isHeadOffice ? 'bg-[#0F5C6E]' : 'bg-[#0F172A]'
            }`}
          >
            <MapPin className="w-4 h-4" />
          </div>
        </AdvancedMarker>
      )}

      {mapReady && infoOpen && (
        <InfoWindow
          position={target.position}
          pixelOffset={[0, -36]}
          onCloseClick={() => setInfoOpen(false)}
          maxWidth={270}
        >
          <div className="p-1 text-slate-900 space-y-2">
            <div>
              <p className="font-display font-bold text-sm leading-tight">
                {target.name}
              </p>
              <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                {target.subtitle}
              </p>
            </div>
            <div className="pt-1.5 border-t border-slate-200 flex items-center gap-3 text-xs font-medium">
              <a
                href={BUSINESS_INFO.phoneHref}
                className="text-[#0F5C6E] hover:underline whitespace-nowrap"
              >
                {BUSINESS_INFO.phoneDisplay}
              </a>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-700 hover:text-slate-900 hover:underline whitespace-nowrap"
              >
                Directions
              </a>
            </div>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

export function CoverageMapSection() {
  const [activeState, setActiveState] = useState<'Andhra Pradesh' | 'Telangana'>(
    'Andhra Pradesh'
  );
  const [selectedCity, setSelectedCity] = useState<CityHub>(CITY_HUBS[0]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mapsQuotaHit, setMapsQuotaHit] = useState(false);

  useEffect(() => {
    const handler = () => setMapsQuotaHit(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const filteredCities = CITY_HUBS.filter((c) => c.state === activeState);

  const openOfficeInGoogleMaps = `https://www.google.com/maps/search/?api=1&query=${BUSINESS_INFO.officeCoords.lat},${BUSINESS_INFO.officeCoords.lng}`;

  return (
    <section id="coverage" className="py-16 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Serving Andhra Pradesh & Telangana
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Headquartered in Vijayawada ({BUSINESS_INFO.officeCoordsText}) with mobile
            inspection and installation crews covering major residential corridors across
            both states.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left City Hubs Column */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div>
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-5">
                {(['Andhra Pradesh', 'Telangana'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setActiveState(st)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                      activeState === st
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {filteredCities.map((hub) => {
                  const isActive = selectedCity.name === hub.name;
                  return (
                    <button
                      key={hub.name}
                      type="button"
                      onClick={() => setSelectedCity(hub)}
                      className={`w-full py-3.5 px-3 text-left flex items-center justify-between gap-4 transition-colors ${
                        isActive
                          ? 'bg-[#0F5C6E]/[0.06] text-slate-900'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div>
                        <span className="font-display text-base font-semibold block">
                          {hub.name}
                        </span>
                        <span className="text-xs text-slate-500">{hub.zone}</span>
                      </div>
                      <span
                        className={`text-xs font-medium whitespace-nowrap ${
                          isActive ? 'text-[#0F5C6E]' : 'text-slate-400'
                        }`}
                      >
                        {isActive ? 'Selected' : 'View on map'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Office Contact Card */}
            <div className="pt-5 border-t border-slate-200 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-base font-semibold text-slate-900">
                    {BUSINESS_INFO.officeLabel}
                  </p>
                  <p className="text-sm text-slate-600 mt-0.5">
                    {BUSINESS_INFO.officeRegion}
                  </p>
                  <p className="font-mono text-xs text-slate-500 mt-1 tabular-nums">
                    GPS: {BUSINESS_INFO.officeCoordsText}
                  </p>
                </div>
                <a
                  href={openOfficeInGoogleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5C6E] hover:underline whitespace-nowrap shrink-0 mt-0.5"
                >
                  Open Maps
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-900 hover:text-[#0F5C6E] tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#0F5C6E]" />
                  {BUSINESS_INFO.phoneDisplay}
                </a>
                <a
                  href={buildWhatsAppUrl(
                    `Hello Ajarealventures, I am in ${selectedCity.name}, ${selectedCity.state} and would like to book a free site visit.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#166534] hover:underline"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Visit
                </a>
              </div>
            </div>
          </div>

          {/* Right Map Column */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="relative flex-1 min-h-[380px] sm:min-h-[460px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {MAPS_API_KEY && !mapsQuotaHit ? (
                <MapErrorBoundary
                  label={BUSINESS_INFO.officeLabel}
                  coords={BUSINESS_INFO.officeCoords}
                >
                  <APIProvider apiKey={MAPS_API_KEY} language="en" region="IN">
                    <InteractiveOfficeMap
                      selectedCity={selectedCity}
                      onStatusChange={setStatusMessage}
                    />
                  </APIProvider>
                </MapErrorBoundary>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-50 to-slate-100">
                  <div className="w-12 h-12 rounded-full bg-[#0F5C6E]/10 text-[#0F5C6E] flex items-center justify-center mb-4">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {BUSINESS_INFO.officeLabel}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 max-w-sm">
                    {BUSINESS_INFO.officeRegion} · Mobile installation crews covering
                    Andhra Pradesh & Telangana.
                  </p>
                  <p className="mt-2 font-mono text-xs text-slate-500 tabular-nums">
                    Coordinates: {BUSINESS_INFO.officeCoordsText}
                  </p>
                  <a
                    href={openOfficeInGoogleMaps}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F5C6E] hover:bg-[#0B4755] rounded-lg transition-colors"
                  >
                    <Navigation className="w-4 h-4" />
                    Open Location in Google Maps
                  </a>
                </div>
              )}
            </div>

            {statusMessage && (
              <p className="mt-2.5 text-xs text-slate-500">{statusMessage}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
