/// <reference types="google.maps" />
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SITE } from '../data/directory';
import { MapErrorBoundary } from './MapErrorBoundary';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';

interface TargetPin {
  title: string;
  subtitle: string;
  position: { lat: number; lng: number };
  isOffice: boolean;
}

const OFFICE_PIN: TargetPin = {
  title: SITE.officeName,
  subtitle: `${SITE.officeCity} · ${SITE.officeCoordsText}`,
  position: SITE.officeCoords,
  isOffice: true,
};

function isQuotaError(err: unknown): boolean {
  const s = String(err ?? '');
  return (
    s.includes('RESOURCE_EXHAUSTED') ||
    s.includes('OVER_QUERY_LIMIT') ||
    s.includes('QuotaExceededError') ||
    s.includes('429')
  );
}

function InnerCityMap({ query, label }: { query?: string; label?: string }) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const [mapReady, setMapReady] = useState(false);
  const [pin, setPin] = useState<TargetPin>(OFFICE_PIN);
  const [infoOpen, setInfoOpen] = useState(true);
  const cacheRef = useRef<Record<string, TargetPin>>({});
  const lastQueryRef = useRef<string>('');

  useEffect(() => {
    const cleanQuery = (query ?? '').trim();
    if (!cleanQuery || cleanQuery.toLowerCase().includes('vijayawada')) {
      setPin(OFFICE_PIN);
      setInfoOpen(true);
      if (map) {
        map.panTo(OFFICE_PIN.position);
        map.setZoom(15);
      }
      return;
    }

    const cached = cacheRef.current[cleanQuery];
    if (cached) {
      setPin(cached);
      setInfoOpen(true);
      if (map) {
        map.panTo(cached.position);
        map.setZoom(12);
      }
      return;
    }

    if (!placesLib || lastQueryRef.current === cleanQuery) return;
    lastQueryRef.current = cleanQuery;

    let cancelled = false;
    placesLib.Place.searchByText({
      textQuery: cleanQuery,
      fields: ['displayName', 'location', 'formattedAddress'],
      maxResultCount: 1,
      region: 'IN',
    })
      .then((res: { places?: google.maps.places.Place[] }) => {
        if (cancelled) return;
        const first = res?.places?.[0];
        if (first?.location) {
          const next: TargetPin = {
            title: label ?? `${cleanQuery} Hub`,
            subtitle: first.formattedAddress ?? cleanQuery,
            position: {
              lat: first.location.lat(),
              lng: first.location.lng(),
            },
            isOffice: false,
          };
          cacheRef.current[cleanQuery] = next;
          setPin(next);
          setInfoOpen(true);
          if (map) {
            map.panTo(next.position);
            map.setZoom(12);
          }
        }
      })
      .catch((err: unknown) => {
        if (!cancelled && isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [query, label, placesLib, map]);

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${pin.position.lat},${pin.position.lng}`;

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      defaultCenter={OFFICE_PIN.position}
      defaultZoom={15}
      gestureHandling="cooperative"
      streetViewControl={false}
      mapTypeControl={false}
      className="w-full h-full"
      onTilesLoaded={() => setMapReady(true)}
    >
      {mapReady && (
        <AdvancedMarker
          position={pin.position}
          title={pin.title}
          onClick={() => setInfoOpen(true)}
        >
          <div
            className={`w-8 h-8 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white ${
              pin.isOffice ? 'bg-[#0B2545]' : 'bg-[#0284C7]'
            }`}
          >
            <MapPin className="w-4 h-4" />
          </div>
        </AdvancedMarker>
      )}

      {mapReady && infoOpen && (
        <InfoWindow
          position={pin.position}
          pixelOffset={[0, -36]}
          onCloseClick={() => setInfoOpen(false)}
          maxWidth={260}
        >
          <div className="p-1 text-slate-900 space-y-1.5">
            <p className="font-display font-bold text-sm">{pin.title}</p>
            <p className="text-xs text-slate-600 leading-snug">{pin.subtitle}</p>
            <div className="pt-1 flex items-center gap-3 text-xs font-semibold">
              <a href={SITE.phoneHref} className="text-[#0284C7] hover:underline">
                {SITE.phoneDisplay}
              </a>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-700 hover:underline inline-flex items-center gap-0.5"
              >
                Directions
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

export function SingleLocationMap({
  query,
  label,
  heightClass = 'h-[360px] sm:h-[420px]',
}: {
  query?: string;
  label?: string;
  heightClass?: string;
}) {
  const [quotaHit, setQuotaHit] = useState(false);

  useEffect(() => {
    const onQuota = () => setQuotaHit(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const fallbackUrl = `https://www.google.com/maps/search/?api=1&query=${SITE.officeCoords.lat},${SITE.officeCoords.lng}`;

  return (
    <div
      className={`w-full ${heightClass} rounded-xl overflow-hidden border border-slate-200 bg-slate-100`}
    >
      {MAPS_API_KEY && !quotaHit ? (
        <MapErrorBoundary label={label} coords={SITE.officeCoords}>
          <APIProvider apiKey={MAPS_API_KEY} language="en" region="IN">
            <InnerCityMap query={query} label={label} />
          </APIProvider>
        </MapErrorBoundary>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-50 to-slate-100">
          <div className="w-11 h-11 rounded-full bg-[#0284C7]/10 text-[#0284C7] flex items-center justify-center mb-3">
            <MapPin className="w-5 h-5" />
          </div>
          <p className="font-display text-lg font-bold text-[#0B2545]">
            {label ?? SITE.officeName}
          </p>
          <p className="text-xs font-mono text-slate-500 mt-1 tabular-nums">
            GPS: {SITE.officeCoordsText}
          </p>
          <a
            href={fallbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg"
          >
            <Navigation className="w-3.5 h-3.5" />
            Open in Google Maps
          </a>
        </div>
      )}
    </div>
  );
}
