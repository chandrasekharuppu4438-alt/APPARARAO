import {
  addDoc,
  collection,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Compass,
  ExternalLink,
  List,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Phone,
  PlusCircle,
  ScrollText,
  Search,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { SITE, waLink } from '../data/directory';
import type { AgentAssignmentRecord } from '../data/mangalagiriTadepalli';
import {
  REGIONAL_CITIES,
  REGIONAL_DIRECTIONS,
  buildRegionalAudit,
  buildRegionalSeedLocations,
  buildRegionalSeedPins,
  buildRegionalSeedWards,
  getRegionalCity,
  isRegionalLeaf,
  type RegionalCityConfig,
  type RegionalDirection,
  type RegionalLocationNode,
  type RegionalPinRecord,
  type RegionalWardRecord,
} from '../data/regionalCities';
import { db } from '../lib/firebase';
import { useFirebase } from './FirebaseProvider';
import type { RouteView } from './PortalHeader';
import { RegionalAdminView } from './RegionalAdminView';
import { RegionalCityMap, type RegionalPropertyListing } from './RegionalCityMap';

export type RegionalTab = 'explorer' | 'wards' | 'audit' | 'register' | 'admin';

function useMergedRegionalData(city: RegionalCityConfig) {
  const { isAdmin, user } = useFirebase();
  const [fsLocations, setFsLocations] = useState<RegionalLocationNode[]>([]);
  const [fsWards, setFsWards] = useState<RegionalWardRecord[]>([]);
  const [fsPins, setFsPins] = useState<RegionalPinRecord[]>([]);
  const [fsProperties, setFsProperties] = useState<RegionalPropertyListing[]>([]);
  const [fsAssignments, setFsAssignments] = useState<AgentAssignmentRecord[]>([]);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const locQ = isAdmin
          ? query(collection(db, 'regionalLocations'), where('citySlug', '==', city.slug), limit(300))
          : query(
              collection(db, 'regionalLocations'),
              where('citySlug', '==', city.slug),
              where('active', '==', true),
              where('verificationStatus', '==', 'verified'),
              limit(300)
            );
        const snap = await getDocs(locQ);
        if (alive) {
          setFsLocations(
            snap.docs.map((d) => ({ ...(d.data() as RegionalLocationNode), id: d.id }))
          );
        }
      } catch (err) {
        console.warn(`regionalLocations load skipped (${city.slug}):`, err);
      }

      try {
        const wardSnap = await getDocs(
          query(collection(db, 'regionalWards'), where('citySlug', '==', city.slug), limit(100))
        );
        if (alive) {
          setFsWards(
            wardSnap.docs.map((d) => ({ ...(d.data() as Omit<RegionalWardRecord, 'id'>), id: d.id }))
          );
        }
      } catch (err) {
        console.warn(`regionalWards load skipped (${city.slug}):`, err);
      }

      try {
        const pinSnap = await getDocs(
          query(collection(db, 'regionalPinCodes'), where('citySlug', '==', city.slug), limit(40))
        );
        if (alive) {
          setFsPins(
            pinSnap.docs.map((d) => ({ ...(d.data() as Omit<RegionalPinRecord, 'id'>), id: d.id }))
          );
        }
      } catch (err) {
        console.warn(`regionalPinCodes load skipped (${city.slug}):`, err);
      }

      try {
        const propQ = isAdmin
          ? query(collection(db, 'properties'), limit(250))
          : query(collection(db, 'properties'), where('status', '==', 'active'), limit(250));
        const pSnap = await getDocs(propQ);
        if (alive) {
          setFsProperties(
            pSnap.docs.map((d) => ({
              ...(d.data() as Omit<RegionalPropertyListing, 'id'>),
              id: d.id,
            }))
          );
        }
      } catch (err) {
        console.warn('properties load skipped:', err);
      }

      try {
        const aSnap = await getDocs(
          query(collection(db, 'agentAssignments'), where('active', '==', true), limit(150))
        );
        if (alive) {
          setFsAssignments(
            aSnap.docs
              .map((d) => ({ ...(d.data() as Omit<AgentAssignmentRecord, 'id'>), id: d.id }))
              .filter((a) => a.scopeId.startsWith(`${city.slug}-`))
          );
        }
      } catch (err) {
        console.warn('agentAssignments load skipped:', err);
      }
    };
    void load();
    return () => {
      alive = false;
    };
  }, [city.slug, isAdmin, user?.uid, tick]);

  const locations = useMemo(() => {
    const byId: Record<string, RegionalLocationNode> = {};
    for (const seed of buildRegionalSeedLocations(city)) byId[seed.id] = seed;
    for (const fs of fsLocations) byId[fs.id] = fs;
    return Object.values(byId);
  }, [city, fsLocations]);

  const wards = useMemo(() => {
    const byNum: Record<number, RegionalWardRecord> = {};
    for (const seed of buildRegionalSeedWards(city)) byNum[seed.wardNumber] = seed;
    for (const fs of fsWards) byNum[fs.wardNumber] = fs;
    return Object.values(byNum).sort((a, b) => a.wardNumber - b.wardNumber);
  }, [city, fsWards]);

  const pinCodes = useMemo(() => {
    const byPin: Record<string, RegionalPinRecord> = {};
    for (const seed of buildRegionalSeedPins(city)) byPin[seed.pinCode] = seed;
    for (const fs of fsPins) byPin[fs.pinCode] = fs;
    return Object.values(byPin);
  }, [city, fsPins]);

  const cityProperties = useMemo(
    () =>
      fsProperties.filter(
        (p) => p.citySlug === city.slug || p.city?.toLowerCase() === city.name.toLowerCase()
      ),
    [fsProperties, city.slug, city.name]
  );

  return { locations, wards, pinCodes, properties: cityProperties, assignments: fsAssignments, reload };
}

function RegionalCitySwitcherBar({
  activeSlug,
  onNavigate,
}: {
  activeSlug: string;
  onNavigate: (next: RouteView) => void;
}) {
  return (
    <div className="bg-white border-b border-slate-200 sticky top-[92px] sm:top-[108px] z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 overflow-x-auto">
        <div className="flex items-center gap-1.5 min-w-max text-xs">
          <span className="font-bold text-slate-400 uppercase tracking-wider mr-1">
            360° Network:
          </span>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'vja360' })}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold whitespace-nowrap"
          >
            Vijayawada
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'mtmc360' })}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold whitespace-nowrap"
          >
            MTMC
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'guntur360' })}
            className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold whitespace-nowrap"
          >
            Guntur
          </button>
          <span className="text-slate-300 px-1">|</span>
          {REGIONAL_CITIES.map((c) => {
            const active = c.slug === activeSlug;
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => onNavigate({ page: 'regional360', citySlug: c.slug })}
                className={`px-2.5 py-1 rounded-full font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#0B2545] text-white'
                    : 'bg-slate-100 hover:bg-sky-100 text-slate-700 hover:text-[#0B2545]'
                }`}
              >
                {c.shortName}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function Regional360View({
  citySlug,
  initialTab = 'explorer',
  onNavigate,
}: {
  citySlug: string;
  initialTab?: RegionalTab;
  onNavigate: (next: RouteView) => void;
}) {
  const city = getRegionalCity(citySlug) ?? REGIONAL_CITIES[0];
  const { locations, wards, pinCodes, properties, assignments, reload } = useMergedRegionalData(city);

  const [tab, setTab] = useState<RegionalTab>(initialTab);
  const [scopeFilter, setScopeFilter] = useState<'all' | 'core' | 'greater'>('all');
  const [dirFilter, setDirFilter] = useState<RegionalDirection | 'all'>('all');
  const [searchQ, setSearchQ] = useState('');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  useEffect(() => {
    setTab(initialTab);
    setScopeFilter('all');
    setDirFilter('all');
    setSearchQ('');
  }, [city.slug, initialTab]);

  const audit = useMemo(
    () => buildRegionalAudit(city, locations, wards, pinCodes, properties),
    [city, locations, wards, pinCodes, properties]
  );

  const leafLocations = useMemo(
    () => locations.filter((l) => l.active && isRegionalLeaf(l)),
    [locations]
  );

  const filteredLeaves = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return leafLocations.filter((l) => {
      if (scopeFilter === 'core' && l.corporationClass !== city.coreClass) return false;
      if (scopeFilter === 'greater' && l.corporationClass !== city.greaterClass) return false;
      if (dirFilter !== 'all' && l.direction !== dirFilter) return false;
      if (q && !`${l.name} ${l.pinCode || ''} ${l.summary || ''}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [leafLocations, scopeFilter, dirFilter, searchQ, city.coreClass, city.greaterClass]);

  const dirCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const l of leafLocations) {
      counts[l.direction] = (counts[l.direction] || 0) + 1;
    }
    return counts;
  }, [leafLocations]);

  return (
    <div className="bg-[#F8FAFC] min-h-screen">
      <RegionalCitySwitcherBar activeSlug={city.slug} onNavigate={onNavigate} />

      {/* Hero Band */}
      <section className="bg-[#0B1628] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="px-2.5 py-1 rounded bg-white/10 text-amber-300 uppercase tracking-wider">
              {city.code}
            </span>
            <span className="px-2.5 py-1 rounded bg-sky-500/20 text-sky-200">
              {city.adminType === 'municipality'
                ? `${city.district} District · Municipality`
                : city.adminType === 'nagar_panchayat'
                  ? `${city.district} District · Nagar Panchayat`
                  : `${city.district} District · Gram Panchayat (Mandal HQ)`}
            </span>
            {city.revenueDivision && (
              <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-200">
                {city.revenueDivision} Rev. Div · {city.mandal} Mandal
              </span>
            )}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
                {city.name} 360° Complete Location Coverage
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {city.bodyName} — strict separation between{' '}
                <strong className="text-white">{city.coreLabel}</strong> and{' '}
                <strong className="text-amber-300">{city.greaterLabel}</strong>.{' '}
                {city.wardNote}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setTab('register')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold"
              >
                <PlusCircle className="w-4 h-4" />
                Register Property
              </button>
              <a
                href={waLink(`Hello ${SITE.brand}, I am looking for verified properties in ${city.name}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
            {[
              { label: 'Core Localities', val: audit.coreLeafCount },
              { label: 'Greater Market', val: audit.greaterLeafCount },
              {
                label:
                  city.adminType === 'municipality' || city.adminType === 'nagar_panchayat'
                    ? 'Gazette Wards'
                    : 'Municipal Wards',
                val: city.expectedWardCount !== null ? `${city.expectedWardCount}` : 'N/A (GP)',
              },
              { label: 'PIN Master', val: audit.pinMasterCount },
              { label: 'Verified GPS', val: audit.gpsVerifiedLeaves },
              { label: 'Active Listings', val: audit.activeProperties },
            ].map((k) => (
              <div key={k.label} className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                <p className="font-display text-xl font-bold text-white tabular-nums">{k.val}</p>
                <p className="text-[11px] text-slate-300 mt-0.5">{k.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Primary View Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {(
            [
              ['explorer', '360° Explorer', Compass],
              [
                'wards',
                city.adminType === 'municipality' || city.adminType === 'nagar_panchayat'
                  ? `Wards (${city.expectedWardCount}) & PINs`
                  : 'Gram Panchayat & PINs',
                ScrollText,
              ],
              ['audit', 'Coverage Audit', BarChart3],
              ['register', 'Register Property', PlusCircle],
              ['admin', 'Admin Mgmt', ShieldCheck],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                tab === id
                  ? 'bg-[#0B2545] text-white border-[#0B2545]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {tab === 'explorer' && (
          <div className="space-y-6">
            {/* Strict Scope Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['all', `All Areas (${leafLocations.length})`],
                    ['core', `${city.coreLabel} (${audit.coreLeafCount})`],
                    ['greater', `${city.greaterLabel} (${audit.greaterLeafCount})`],
                  ] as const
                ).map(([s, lbl]) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScopeFilter(s)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      scopeFilter === s
                        ? s === 'greater'
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-[#0284C7] text-white border-[#0284C7]'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={searchQ}
                    onChange={(e) => setSearchQ(e.target.value)}
                    placeholder={`Search ${city.name}...`}
                    className="pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-xs w-48 sm:w-64"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700"
                >
                  {viewMode === 'map' ? <List className="w-4 h-4" /> : <MapIcon className="w-4 h-4" />}
                  {viewMode === 'map' ? 'List Only' : 'Show Map'}
                </button>
              </div>
            </div>

            {/* 10 Compass Navigation Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {REGIONAL_DIRECTIONS.map((d) => {
                const active = dirFilter === d.id;
                const count = dirCounts[d.id] || 0;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDirFilter(active ? 'all' : d.id)}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      active
                        ? 'bg-[#0B2545] text-white border-[#0B2545] shadow-md'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-[#0284C7]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: active ? '#38BDF8' : d.color }}
                      />
                      <span className="text-[11px] font-mono tabular-nums opacity-80">{count}</span>
                    </div>
                    <p className="font-display font-bold text-xs mt-1.5">{d.shortTitle}</p>
                  </button>
                );
              })}
            </div>

            {viewMode === 'map' && (
              <RegionalCityMap
                city={city}
                locations={filteredLeaves}
                properties={properties}
                activeDirection={dirFilter}
                onOpenLocality={(loc) =>
                  onNavigate({ page: 'regionalLocality', citySlug: city.slug, slug: loc.slug })
                }
              />
            )}

            {/* Filtered Localities Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredLeaves.length === 0 ? (
                <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-600">
                  No localities match this filter. Try switching direction or clearing search.
                </div>
              ) : (
                filteredLeaves.map((loc) => {
                  const isCore = loc.corporationClass === city.coreClass;
                  const propCount = properties.filter(
                    (p) => p.status === 'active' && p.localityId === loc.id
                  ).length;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() =>
                        onNavigate({ page: 'regionalLocality', citySlug: city.slug, slug: loc.slug })
                      }
                      className="text-left bg-white rounded-2xl border border-slate-200 hover:border-[#0284C7] hover:shadow-md p-5 transition-all flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              isCore
                                ? 'bg-[#0B2545] text-white'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {isCore ? 'Core' : 'Greater Market'}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 capitalize">
                            {loc.direction.replace('_', ' ')}
                          </span>
                          {loc.pinCode && (
                            <span className="text-[10px] font-mono text-slate-500">
                              {loc.pinCode}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display font-bold text-base text-[#0B2545]">
                          {loc.name}
                        </h3>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {loc.summary || `${loc.level.replace('_', ' ')} in ${city.name}.`}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                        <span className="text-slate-500">
                          {propCount > 0 ? `${propCount} active listings` : 'Open property page'}
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#0284C7]" />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {tab === 'wards' && (
          <div className="space-y-6">
            {/* PIN Code Master */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#0B2545]">
                Verified Postal PIN Code Directory — {city.name}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pinCodes.map((p) => (
                  <div key={p.id} className="p-4 rounded-xl bg-[#F4F7FA] border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-lg text-[#0B2545]">{p.pinCode}</span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          p.verificationStatus === 'verified'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {p.verificationStatus}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-800">{p.postOffice}</p>
                    <p className="text-[11px] text-slate-600">{(p.deliveryAreas || []).join(', ')}</p>
                    <p className="text-[10px] text-slate-500">Source: {p.source}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Gazette Wards or Honest GP Notice */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B2545]">
                    {city.adminType === 'municipality' || city.adminType === 'nagar_panchayat'
                      ? `${city.bodyName} — Official ${city.expectedWardCount}-Ward Database`
                      : `${city.bodyName} — Rural / Mandal Administrative Hierarchy`}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">{city.wardNote}</p>
                  {city.oldWardNote && (
                    <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 mt-2 inline-block">
                      {city.oldWardNote}
                    </p>
                  )}
                </div>
                {city.gazetteUrl && (
                  <a
                    href={city.gazetteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B2545] text-white text-xs font-semibold"
                  >
                    Official Gazette <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {city.adminType === 'gram_panchayat' ? (
                <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-950 space-y-2">
                  <p className="font-semibold">
                    Zero Municipal Wards Fabricated — Correct Administrative Model
                  </p>
                  <p className="text-xs leading-relaxed">
                    Hierarchy: <strong>Andhra Pradesh → {city.district} District → {city.revenueDivision} Revenue Division → {city.mandal} Mandal → {city.name} Gram Panchayat → Revenue Village → Panchayat Ward (pending LGD import)</strong>.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {city.directoryRefs.map((url) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 underline"
                      >
                        Reference <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                  {wards.map((w) => (
                    <div
                      key={w.id}
                      className={`p-2.5 rounded-lg border text-center ${
                        w.verificationStatus === 'verified'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <p className="font-display font-bold text-xs">{w.label}</p>
                      <p className="text-[10px] opacity-75 mt-0.5">
                        {w.verificationStatus === 'verified' ? 'Imported' : 'Pending'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* LGD Revenue Villages & Gram Panchayats Master Panel */}
            {city.lgdInfo && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0B2545]">
                      Mandal Revenue Villages & Gram Panchayats — {city.name}
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Official LGD & district administrative reference kept separate from urban ward counts.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                    {city.lgdInfo.subDistrictLgd && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200">
                        Sub-Dist LGD: {city.lgdInfo.subDistrictLgd}
                      </span>
                    )}
                    {city.lgdInfo.mandalPanchayatLgd && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200">
                        Mandal LGD: {city.lgdInfo.mandalPanchayatLgd}
                      </span>
                    )}
                    {city.lgdInfo.primaryGpLgd && (
                      <span className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-900 border border-sky-200">
                        GP LGD: {city.lgdInfo.primaryGpLgd}
                      </span>
                    )}
                    {city.lgdInfo.primaryVillageLgd && (
                      <span className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-900 border border-sky-200">
                        Village LGD: {city.lgdInfo.primaryVillageLgd}
                      </span>
                    )}
                  </div>
                </div>

                {city.lgdInfo.panchayatWardNote && (
                  <p className="text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
                    Panchayat Wards Status: {city.lgdInfo.panchayatWardNote}
                  </p>
                )}

                {city.lgdInfo.revenueVillages && city.lgdInfo.revenueVillages.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Revenue Villages ({city.lgdInfo.revenueVillageCount ?? city.lgdInfo.revenueVillages.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {city.lgdInfo.revenueVillages.map((rv) => (
                        <span
                          key={rv.name}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F4F7FA] border border-slate-200 text-xs text-slate-800"
                        >
                          <span className="font-medium">{rv.name}</span>
                          {rv.code && (
                            <span className="text-[10px] font-mono text-slate-500">
                              {rv.code}
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {city.lgdInfo.gramPanchayats && city.lgdInfo.gramPanchayats.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Gram Panchayats ({city.lgdInfo.gramPanchayatCount ?? city.lgdInfo.gramPanchayats.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {city.lgdInfo.gramPanchayats.map((gp) => (
                        <span
                          key={gp.name}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950"
                        >
                          <span className="font-medium">{gp.name}</span>
                          {gp.code && (
                            <span className="text-[10px] font-mono text-emerald-700">
                              {gp.code}
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {city.lgdInfo.reconciliationNote && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 leading-relaxed">
                    <strong className="font-semibold">Reconciliation Note: </strong>
                    {city.lgdInfo.reconciliationNote}
                  </div>
                )}

                {city.directoryRefs.length > 0 && (
                  <div className="flex flex-wrap gap-3 pt-1">
                    {city.directoryRefs.map((url) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:underline"
                      >
                        Official Reference <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'audit' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0B2545]">
                Real-Time Coverage Audit — {city.name}
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Exact computed inventory counts (zero fabricated completion percentages).
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {[
                ['Total Hierarchy Nodes', audit.totalNodes],
                ['Leaf Localities / Villages', audit.leafNodes],
                [city.coreLabel, audit.coreLeafCount],
                [city.greaterLabel, audit.greaterLeafCount],
                ['Verified GPS Pins', audit.gpsVerifiedLeaves],
                ['Pending GIS Verification', audit.pendingGisLeaves],
                ['PIN Master Records', `${audit.verifiedPinCount} verified / ${audit.pinMasterCount} total`],
                [
                  'Official Wards',
                  audit.expectedWards !== null
                    ? `${audit.importedWards} / ${audit.expectedWards} (${audit.pendingWardSlots} pending)`
                    : 'Gram Panchayat (pending LGD)',
                ],
                ['Active Firestore Listings', audit.activeProperties],
                ['Pending Listings', audit.pendingProperties],
              ].map(([k, v]) => (
                <div key={String(k)} className="p-4 rounded-xl bg-[#F4F7FA] border border-slate-200">
                  <p className="font-display font-bold text-lg text-[#0B2545] tabular-nums">{v}</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">{k}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'register' && (
          <RegionalAdminView
            city={city}
            mode="register"
            locations={locations}
            wards={wards}
            pinCodes={pinCodes}
            properties={properties}
            assignments={assignments}
            onDataChanged={reload}
          />
        )}

        {tab === 'admin' && (
          <RegionalAdminView
            city={city}
            mode="admin"
            locations={locations}
            wards={wards}
            pinCodes={pinCodes}
            properties={properties}
            assignments={assignments}
            onDataChanged={reload}
          />
        )}
      </div>
    </div>
  );
}

export function RegionalLocalityView({
  citySlug,
  slug,
  onNavigate,
}: {
  citySlug: string;
  slug: string;
  onNavigate: (next: RouteView) => void;
}) {
  const city = getRegionalCity(citySlug) ?? REGIONAL_CITIES[0];
  const { locations, properties, assignments } = useMergedRegionalData(city);

  const node = useMemo(
    () => locations.find((l) => l.slug === slug && isRegionalLeaf(l)) ?? locations.find((l) => l.slug === slug),
    [locations, slug]
  );

  const [catFilter, setCatFilter] = useState('All');
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqInterest, setEnqInterest] = useState('Open Plots');
  const [enqMsg, setEnqMsg] = useState('');
  const [enqDone, setEnqDone] = useState(false);

  const activeProps = useMemo(
    () =>
      properties.filter(
        (p) =>
          p.status === 'active' &&
          p.localityId === node?.id &&
          (catFilter === 'All' || p.category === catFilter)
      ),
    [properties, node?.id, catFilter]
  );

  const nearby = useMemo(
    () =>
      locations
        .filter((l) => l.active && isRegionalLeaf(l) && l.id !== node?.id && l.direction === node?.direction)
        .slice(0, 6),
    [locations, node]
  );

  const locAgents = useMemo(
    () =>
      assignments.filter(
        (a) => a.scopeId === node?.id || a.scopeId === `${city.slug}-body`
      ),
    [assignments, node?.id, city.slug]
  );

  const handleEnquiry = async (e: FormEvent) => {
    e.preventDefault();
    if (!enqName.trim() || !enqPhone.trim() || !node) return;
    await addDoc(collection(db, 'enquiries'), {
      name: enqName.trim(),
      phone: enqPhone.trim(),
      city: city.name,
      localityId: node.id,
      localityName: node.name,
      direction: node.direction,
      interest: enqInterest,
      message: enqMsg.trim(),
      status: 'new',
      createdAt: serverTimestamp(),
    });
    setEnqDone(true);
    setEnqName('');
    setEnqPhone('');
    setEnqMsg('');
  };

  if (!node) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-[#0B2545]">Locality Not Found</h1>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'regional360', citySlug: city.slug })}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B2545] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to {city.name} 360°
        </button>
      </div>
    );
  }

  const isCore = node.corporationClass === city.coreClass;

  return (
    <div className="bg-[#F8FAFC] min-h-screen">
      <RegionalCitySwitcherBar activeSlug={city.slug} onNavigate={onNavigate} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'regional360', citySlug: city.slug })}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to {city.name} 360° ({city.district} District)
        </button>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap gap-2">
              <span
                className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                  isCore ? 'bg-[#0B2545] text-white' : 'bg-amber-100 text-amber-900'
                }`}
              >
                {isCore ? city.coreLabel : city.greaterLabel}
              </span>
              <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 capitalize">
                {node.direction.replace('_', ' ')}
              </span>
              {node.pinCode && (
                <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-sky-50 text-sky-900">
                  PIN {node.pinCode}
                </span>
              )}
            </div>
            <h1 className="font-display text-3xl font-extrabold text-[#0B2545]">
              Real Estate in {node.name}, {city.name}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {node.summary || `${node.level.replace('_', ' ')} in ${city.bodyName}, ${city.district} District, Andhra Pradesh.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={SITE.phoneHref}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] text-white text-sm font-semibold"
            >
              <Phone className="w-4 h-4" /> Call {SITE.phoneDisplay}
            </a>
            <a
              href={waLink(`Hello ${SITE.brand}, I am interested in properties in ${node.name}, ${city.name}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#16A34A] text-white text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <RegionalCityMap
              city={city}
              locations={[node, ...nearby]}
              properties={activeProps}
              activeDirection={node.direction}
              focusLocation={node}
              heightClass="h-[360px]"
            />

            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[#0B2545] flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-[#0284C7]" />
                  Verified Properties in {node.name} ({activeProps.length})
                </h2>
                <select
                  value={catFilter}
                  onChange={(e) => setCatFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                >
                  {['All', 'Open Plots', 'Apartments', 'Gated Villas', 'Commercial', 'Duplex Homes', 'Agricultural Land'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              {activeProps.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#F4F7FA] border border-slate-200 text-center space-y-2">
                  <MapPin className="w-6 h-6 text-slate-400 mx-auto" />
                  <p className="text-sm font-semibold text-slate-800">
                    No live properties listed in {node.name} yet
                  </p>
                  <p className="text-xs text-slate-600">
                    Request off-market verified plots or flats via the enquiry form or register a listing in {city.name} 360°.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeProps.map((p) => (
                    <div key={p.id} className="p-4 rounded-xl border border-slate-200 space-y-1">
                      <span className="text-[10px] font-bold uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        {p.category}
                      </span>
                      <h3 className="font-display font-bold text-sm text-[#0B2545]">{p.title}</h3>
                      <p className="text-sm font-bold text-[#0284C7]">{p.priceLabel}</p>
                      <p className="text-xs text-slate-600">
                        {p.areaSize} {p.areaUnit} · {p.agentName} ({p.agentPhone})
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <form onSubmit={handleEnquiry} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <h3 className="font-display font-bold text-base text-[#0B2545]">
                Book a Free Site Visit — {node.name}
              </h3>
              {enqDone && (
                <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Enquiry received! Our {city.name} advisor will call you shortly.
                </p>
              )}
              <input required value={enqName} onChange={(e) => setEnqName(e.target.value)} placeholder="Your Name *" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <input required value={enqPhone} onChange={(e) => setEnqPhone(e.target.value)} placeholder="Mobile Number *" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <select value={enqInterest} onChange={(e) => setEnqInterest(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
                <option>Open Plots</option>
                <option>Apartments</option>
                <option>Gated Villas</option>
                <option>Commercial</option>
                <option>Agricultural Land</option>
              </select>
              <textarea value={enqMsg} onChange={(e) => setEnqMsg(e.target.value)} rows={3} placeholder="Budget / preferred facing / plot size..." className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#0284C7] text-white text-sm font-semibold">
                Request Callback
              </button>
            </form>

            {locAgents.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
                <h3 className="font-display font-bold text-sm text-[#0B2545] flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-[#0284C7]" />
                  Assigned Area Team
                </h3>
                {locAgents.map((a) => (
                  <div key={a.id} className="text-xs text-slate-700 border-t border-slate-100 pt-2">
                    <p className="font-semibold">{a.agentName}</p>
                    <p className="text-slate-500 capitalize">{a.hierarchyRole.replace('_', ' ')} {a.agentPhone ? `· ${a.agentPhone}` : ''}</p>
                  </div>
                ))}
              </div>
            )}

            {nearby.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
                <h3 className="font-display font-bold text-sm text-[#0B2545]">
                  Nearby {city.name} Locations
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {nearby.map((nb) => (
                    <button
                      key={nb.id}
                      type="button"
                      onClick={() => onNavigate({ page: 'regionalLocality', citySlug: city.slug, slug: nb.slug })}
                      className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-sky-100 text-xs font-medium text-slate-700"
                    >
                      {nb.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
