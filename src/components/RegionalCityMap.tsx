import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map,
  useMap,
} from '@vis.gl/react-google-maps';
import { Building2, Crosshair, MapPin, Navigation } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  REGIONAL_DIRECTIONS,
  isRegionalLeaf,
  type RegionalCityConfig,
  type RegionalCoordStatus,
  type RegionalDirection,
  type RegionalLocationNode,
} from '../data/regionalCities';
import { MapErrorBoundary } from './MapErrorBoundary';

export type RegionalPropertyCategory =
  | 'Apartments'
  | 'Gated Villas'
  | 'Open Plots'
  | 'Commercial'
  | 'Duplex Homes'
  | 'Agricultural Land'
  | 'Rental Properties'
  | 'Farmland';

export interface RegionalPropertyListing {
  id: string;
  title: string;
  category: RegionalPropertyCategory;
  priceValue: number;
  priceLabel: string;
  areaSize: number;
  areaUnit: 'sq.ft' | 'sq.yds' | 'acres';
  state?: string;
  district?: string;
  revenueDivision?: string;
  mandal?: string;
  gramPanchayat?: string;
  revenueVillage?: string;
  city: string;
  citySlug?: string;
  corporation?: string;
  corporationClass?: string;
  direction: RegionalDirection | string;
  wardRef?: string;
  localityId: string;
  localityName: string;
  neighbourhood?: string;
  colony?: string;
  layout?: string;
  street?: string;
  pinCode?: string;
  lat?: number;
  lng?: number;
  coordinateStatus?: RegionalCoordStatus | string;
  locationReviewFlag?: boolean;
  agentName: string;
  agentPhone: string;
  description?: string;
  status: 'pending' | 'active' | 'sold' | 'archived';
  ownerId?: string;
}

interface RegionalCityMapProps {
  city: RegionalCityConfig;
  locations: RegionalLocationNode[];
  properties: RegionalPropertyListing[];
  activeDirection: RegionalDirection | 'all';
  focusLocation?: RegionalLocationNode | null;
  heightClass?: string;
  pickerMode?: boolean;
  pickedCoords?: { lat: number; lng: number } | null;
  onPickCoords?: (coords: { lat: number; lng: number }) => void;
  onOpenLocality?: (loc: RegionalLocationNode) => void;
}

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

function getDirColor(city: RegionalCityConfig, loc: RegionalLocationNode): string {
  if (loc.corporationClass === city.greaterClass) return '#475569';
  return REGIONAL_DIRECTIONS.find((d) => d.id === loc.direction)?.color ?? city.accentColor;
}

function formatCoordStatus(status: RegionalCoordStatus): string {
  switch (status) {
    case 'VERIFIED_CENTROID':
      return 'Verified Centroid';
    case 'VERIFIED_BOUNDARY':
      return 'Verified Boundary';
    case 'APPROXIMATE_MARKER':
      return 'Approx Marker';
    default:
      return 'Pending GIS';
  }
}

export function RegionalCityMap({
  city,
  locations,
  properties,
  activeDirection,
  focusLocation,
  heightClass = 'h-[440px]',
  pickerMode = false,
  pickedCoords,
  onPickCoords,
  onOpenLocality,
}: RegionalCityMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [selectedLoc, setSelectedLoc] = useState<RegionalLocationNode | null>(null);
  const [selectedProp, setSelectedProp] = useState<RegionalPropertyListing | null>(null);
  const [showProperties, setShowProperties] = useState(!pickerMode);
  const [mapReady, setMapReady] = useState(false);

  const mappableLocations = useMemo(
    () =>
      locations.filter(
        (l) =>
          l.active &&
          l.lat !== undefined &&
          l.lng !== undefined &&
          (isRegionalLeaf(l) ||
            l.level === 'municipality' ||
            l.level === 'nagar_panchayat' ||
            l.level === 'gram_panchayat')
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

  // Use Record instead of JS Map to avoid shadowing by Google Maps <Map>
  const propertyCountByLoc = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of properties) {
      if (p.status === 'active') {
        counts[p.localityId] = (counts[p.localityId] || 0) + 1;
      }
    }
    return counts;
  }, [properties]);

  const focusTarget = useMemo(() => {
    if (pickerMode && pickedCoords) {
      return { center: pickedCoords, zoom: 15 };
    }
    if (focusLocation && focusLocation.lat !== undefined && focusLocation.lng !== undefined) {
      return {
        center: { lat: focusLocation.lat, lng: focusLocation.lng },
        zoom: 14,
      };
    }
    if (activeDirection !== 'all') {
      return {
        center: city.center,
        zoom: activeDirection === 'growth_corridors' ? 11 : city.defaultZoom,
      };
    }
    return { center: city.center, zoom: city.defaultZoom };
  }, [activeDirection, city.center, city.defaultZoom, focusLocation, pickerMode, pickedCoords]);

  if (!apiKey) {
    return (
      <div
        className={`w-full ${heightClass} rounded-2xl border border-slate-200 bg-[#F4F7FA] flex flex-col items-center justify-center p-6 text-center`}
      >
        <MapPin className="w-8 h-8 text-[#0284C7] mb-2" />
        <p className="font-display font-bold text-sm text-[#0B2545]">
          Interactive {city.name} 360° Map
        </p>
        <p className="text-xs text-slate-600 mt-1 max-w-sm">
          Google Maps key required to display {mappableLocations.length} GPS-tagged markers around{' '}
          {city.name} ({city.center.lat.toFixed(4)}, {city.center.lng.toFixed(4)}).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {!pickerMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {REGIONAL_DIRECTIONS.slice(0, 6).map((d) => (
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
            Active Properties ({mappableProperties.length})
          </button>
        </div>
      )}

      {pickerMode && (
        <p className="text-xs font-medium text-[#0369A1] bg-sky-50 border border-sky-200 rounded-lg px-3 py-2 flex items-center gap-2">
          <Crosshair className="w-4 h-4 shrink-0" />
          Click anywhere on the map to pin exact {city.name} property GPS coordinates.
        </p>
      )}

      <div
        className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100`}
      >
        <MapErrorBoundary label={`${city.name} 360° Map`} coords={city.center}>
          <APIProvider apiKey={apiKey}>
          <Map
            defaultCenter={city.center}
            defaultZoom={city.defaultZoom}
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            gestureHandling="cooperative"
            disableDefaultUI={false}
            onTilesLoaded={() => setMapReady(true)}
            onClick={(e) => {
              if (pickerMode && onPickCoords && e.detail.latLng) {
                onPickCoords({
                  lat: Number(e.detail.latLng.lat.toFixed(6)),
                  lng: Number(e.detail.latLng.lng.toFixed(6)),
                });
              }
            }}
          >
            <MapAutoFocus target={focusTarget.center} zoom={focusTarget.zoom} />

            {mapReady && pickerMode && pickedCoords && (
              <AdvancedMarker position={pickedCoords} title="Selected Property Location">
                <div className="w-7 h-7 rounded-full bg-amber-500 border-2 border-amber-950 shadow-md flex items-center justify-center text-white">
                  <MapPin className="w-3.5 h-3.5" />
                </div>
              </AdvancedMarker>
            )}

            {mapReady && mappableLocations.map((loc) => {
              const isHighlighted =
                focusLocation?.id === loc.id ||
                loc.level === 'municipality' ||
                loc.level === 'nagar_panchayat' ||
                loc.level === 'gram_panchayat';
              return (
                <AdvancedMarker
                  key={loc.id}
                  position={{ lat: loc.lat!, lng: loc.lng! }}
                  title={`${loc.name} (${loc.corporationClass})`}
                  onClick={() => {
                    if (pickerMode) return;
                    setSelectedProp(null);
                    setSelectedLoc(loc);
                  }}
                >
                  <div
                    className={`rounded-full border-2 shadow-md transition-transform ${
                      isHighlighted ? 'w-5 h-5 scale-110' : 'w-3.5 h-3.5'
                    }`}
                    style={{
                      backgroundColor: getDirColor(city, loc),
                      borderColor:
                        loc.corporationClass === city.greaterClass ? '#F59E0B' : '#FFFFFF',
                    }}
                  />
                </AdvancedMarker>
              );
            })}

            {mapReady && mappableProperties.map((prop) => (
              <AdvancedMarker
                key={`reg-prop-${prop.id}`}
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
                <div className="p-1 max-w-[260px] text-slate-900 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1">
                    <span
                      className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        selectedLoc.corporationClass === city.coreClass
                          ? 'bg-[#0B2545] text-white'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {selectedLoc.corporationClass === city.coreClass
                        ? city.coreLabel
                        : city.greaterLabel}
                    </span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                      {formatCoordStatus(selectedLoc.coordinateStatus)}
                    </span>
                  </div>
                  <p className="font-bold text-sm leading-snug">{selectedLoc.name}</p>
                  <p className="text-[11px] text-slate-600">
                    PIN: {selectedLoc.pinCode || 'Pending'}
                    {selectedLoc.wardRef ? ` · ${selectedLoc.wardRef}` : ''}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Active Properties: {propertyCountByLoc[selectedLoc.id] || 0}
                  </p>
                  {onOpenLocality && isRegionalLeaf(selectedLoc) && (
                    <button
                      type="button"
                      onClick={() => onOpenLocality(selectedLoc)}
                      className="w-full mt-1 py-1.5 px-2.5 rounded bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                    >
                      <Navigation className="w-3 h-3" />
                      Open Locality Page
                    </button>
                  )}
                </div>
              </InfoWindow>
            )}

            {mapReady && selectedProp && selectedProp.lat !== undefined && selectedProp.lng !== undefined && (
              <InfoWindow
                position={{ lat: selectedProp.lat, lng: selectedProp.lng }}
                pixelOffset={[0, -20]}
                onCloseClick={() => setSelectedProp(null)}
              >
                <div className="p-1 max-w-[235px] text-slate-900 space-y-1">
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

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
        <span>
          Map centroid: {city.center.lat.toFixed(4)}° N, {city.center.lng.toFixed(4)}° E (only verified coordinates are pinned).
        </span>
        <span>
          {city.adminType === 'municipality' || city.adminType === 'nagar_panchayat'
            ? `${city.bodyName} ${city.expectedWardCount}-ward GIS polygons: pending official shapefile dataset (zero fabricated polygons).`
            : `${city.bodyName}: Gram Panchayat boundary polygons pending official LGD / AP Panchayat GIS dataset.`}
        </span>
      </div>
    </div>
  );
}
