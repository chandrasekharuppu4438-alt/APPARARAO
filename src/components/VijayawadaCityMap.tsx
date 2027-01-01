import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map,
  useMap,
} from '@vis.gl/react-google-maps';
import { Building2, MapPin, Navigation } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  VJA_DIRECTIONS,
  type VjaDirection,
  type VjaLocationNode,
  type VjaPropertyListing,
} from '../data/vijayawada360';
import { SITE } from '../data/directory';
import { MapErrorBoundary } from './MapErrorBoundary';

interface VijayawadaCityMapProps {
  locations: VjaLocationNode[];
  properties: VjaPropertyListing[];
  activeDirection: VjaDirection | 'all';
  focusLocation?: VjaLocationNode | null;
  heightClass?: string;
  onOpenLocality: (loc: VjaLocationNode) => void;
}

const DEFAULT_CENTER = { lat: 16.51155, lng: 80.668213 };

function MapAutoFocus({
  target,
  zoom,
}: {
  target: { lat: number; lng: number };
  zoom: number;
}) {
  const map = useMap();
  useEffect(() => {
    if (!map) return;
    map.panTo(target);
    map.setZoom(zoom);
  }, [map, target.lat, target.lng, zoom]);
  return null;
}

function getDirectionColor(direction: VjaDirection): string {
  return VJA_DIRECTIONS.find((d) => d.id === direction)?.color ?? '#0B2545';
}

export function VijayawadaCityMap({
  locations,
  properties,
  activeDirection,
  focusLocation,
  heightClass = 'h-[460px]',
  onOpenLocality,
}: VijayawadaCityMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [selectedLoc, setSelectedLoc] = useState<VjaLocationNode | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [selectedProp, setSelectedProp] = useState<VjaPropertyListing | null>(null);
  const [showProperties, setShowProperties] = useState(true);

  const mappableLocations = useMemo(
    () =>
      locations.filter(
        (l) =>
          l.lat !== undefined &&
          l.lng !== undefined &&
          ['locality', 'neighbourhood', 'colony', 'layout'].includes(l.level)
      ),
    [locations]
  );

  const mappableProperties = useMemo(
    () =>
      showProperties
        ? properties.filter(
            (p) => p.status === 'active' && p.lat !== undefined && p.lng !== undefined
          )
        : [],
    [properties, showProperties]
  );

  const focusTarget = useMemo(() => {
    if (focusLocation && focusLocation.lat !== undefined && focusLocation.lng !== undefined) {
      return {
        center: { lat: focusLocation.lat, lng: focusLocation.lng },
        zoom: 14,
      };
    }
    if (activeDirection !== 'all') {
      const dir = VJA_DIRECTIONS.find((d) => d.id === activeDirection);
      if (dir) {
        return {
          center: dir.center,
          zoom: activeDirection === 'outer' ? 11 : 13,
        };
      }
    }
    return { center: DEFAULT_CENTER, zoom: 12 };
  }, [activeDirection, focusLocation]);

  if (!apiKey) {
    return (
      <div
        className={`w-full ${heightClass} rounded-2xl border border-slate-200 bg-[#F4F7FA] flex flex-col items-center justify-center p-6 text-center`}
      >
        <MapPin className="w-8 h-8 text-[#0284C7] mb-2" />
        <p className="font-display font-bold text-sm text-[#0B2545]">
          Interactive Vijayawada 360° Map
        </p>
        <p className="text-xs text-slate-600 mt-1 max-w-sm">
          Google Maps key is required to display live markers across{' '}
          {mappableLocations.length} GPS-tagged Vijayawada locations.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Compact Legend & Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {VJA_DIRECTIONS.map((d) => (
            <span
              key={d.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 font-medium"
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: d.color }}
              />
              {d.shortTitle}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowProperties((s) => !s)}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold transition-colors ${
            showProperties
              ? 'bg-[#0B2545] text-white border-[#0B2545]'
              : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7]'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          Property Markers ({mappableProperties.length})
        </button>
      </div>

      <div
        className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100`}
      >
        <MapErrorBoundary label="Vijayawada 360° Map" coords={DEFAULT_CENTER}>
          <APIProvider apiKey={apiKey}>
          <Map
            defaultCenter={DEFAULT_CENTER}
            defaultZoom={12}
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            gestureHandling="cooperative"
            disableDefaultUI={false}
            onTilesLoaded={() => setMapReady(true)}
          >
            <MapAutoFocus target={focusTarget.center} zoom={focusTarget.zoom} />

            {/* Head Office Marker */}
            {mapReady && (
              <AdvancedMarker
                position={SITE.officeCoords}
                title="Ajarealventures Head Office (Vijayawada)"
              >
                <div className="w-7 h-7 rounded-full bg-amber-500 border-2 border-amber-950 shadow-md flex items-center justify-center text-white">
                  <MapPin className="w-3.5 h-3.5" />
                </div>
              </AdvancedMarker>
            )}

            {/* Locality Markers */}
            {mapReady && mappableLocations.map((loc) => (
              <AdvancedMarker
                key={loc.id}
                position={{ lat: loc.lat!, lng: loc.lng! }}
                title={`${loc.name} (${loc.direction.toUpperCase()})`}
                onClick={() => {
                  setSelectedProp(null);
                  setSelectedLoc(loc);
                }}
              >
                <div
                  className={`rounded-full border-2 border-white shadow-md transition-transform ${
                    focusLocation?.id === loc.id ? 'w-5 h-5 scale-110' : 'w-3.5 h-3.5'
                  }`}
                  style={{ backgroundColor: getDirectionColor(loc.direction) }}
                />
              </AdvancedMarker>
            ))}

            {/* Registered Property Markers */}
            {mapReady && mappableProperties.map((prop) => (
              <AdvancedMarker
                key={`prop-${prop.id}`}
                position={{ lat: prop.lat!, lng: prop.lng! }}
                title={prop.title}
                onClick={() => {
                  setSelectedLoc(null);
                  setSelectedProp(prop);
                }}
              >
                <div className="w-4 h-4 rounded-full bg-green-600 border-2 border-green-950 shadow-sm" />
              </AdvancedMarker>
            ))}

            {mapReady && selectedLoc && selectedLoc.lat !== undefined && selectedLoc.lng !== undefined && (
              <InfoWindow
                position={{ lat: selectedLoc.lat, lng: selectedLoc.lng }}
                pixelOffset={[0, -20]}
                onCloseClick={() => setSelectedLoc(null)}
              >
                <div className="p-1 max-w-[230px] text-slate-900 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                      {selectedLoc.direction}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                        selectedLoc.verificationStatus === 'verified'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {selectedLoc.verificationStatus === 'verified' ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                  <p className="font-bold text-sm leading-snug">{selectedLoc.name}</p>
                  <p className="text-[11px] text-slate-600">
                    PIN: {selectedLoc.pinCode || 'Pending'} ·{' '}
                    {selectedLoc.wardRef || 'Ward pending'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {selectedLoc.insideVmc ? 'Inside VMC Reference' : 'Outer Growth Corridor'}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenLocality(selectedLoc)}
                    className="w-full mt-1 py-1.5 px-2.5 rounded bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                  >
                    <Navigation className="w-3 h-3" />
                    Open Locality Page
                  </button>
                </div>
              </InfoWindow>
            )}

            {mapReady && selectedProp && selectedProp.lat !== undefined && selectedProp.lng !== undefined && (
              <InfoWindow
                position={{ lat: selectedProp.lat, lng: selectedProp.lng }}
                pixelOffset={[0, -20]}
                onCloseClick={() => setSelectedProp(null)}
              >
                <div className="p-1 max-w-[230px] text-slate-900 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                    {selectedProp.category}
                  </span>
                  <p className="font-bold text-sm leading-snug">{selectedProp.title}</p>
                  <p className="text-xs font-semibold text-[#0284C7]">
                    {selectedProp.priceLabel} · {selectedProp.areaSize} {selectedProp.areaUnit}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {selectedProp.localityName}
                    {selectedProp.colony ? `, ${selectedProp.colony}` : ''}
                  </p>
                </div>
              </InfoWindow>
            )}
          </Map>
        </APIProvider>
        </MapErrorBoundary>
      </div>
    </div>
  );
}
