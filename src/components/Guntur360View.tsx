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
import {
  buildGunturAudit,
  GUNTUR_DIRECTIONS,
  GUNTUR_GAZETTE_TITLE,
  GUNTUR_GAZETTE_URL,
  GUNTUR_PIN_CODES,
  GUNTUR_WARDS_76,
  SEED_GUNTUR_LOCATIONS,
  type GunturCorpClass,
  type GunturDirection,
  type GunturLocationNode,
  type GunturPinCodeRecord,
  type GunturWardRecord,
} from '../data/guntur360';
import type { AgentAssignmentRecord } from '../data/mangalagiriTadepalli';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useFirebase } from './FirebaseProvider';
import { GunturAdminView } from './GunturAdminView';
import { GunturCityMap, type GunturPropertyListing } from './GunturCityMap';
import type { RouteView } from './PortalHeader';

export type GunturTab = 'explorer' | 'wards' | 'audit' | 'register' | 'admin';

function useMergedGunturData() {
  const { authReady, isAdmin, user } = useFirebase();
  const [fsLocations, setFsLocations] = useState<GunturLocationNode[]>([]);
  const [fsWards, setFsWards] = useState<GunturWardRecord[]>([]);
  const [fsPins, setFsPins] = useState<GunturPinCodeRecord[]>([]);
  const [fsProperties, setFsProperties] = useState<GunturPropertyListing[]>([]);
  const [fsAssignments, setFsAssignments] = useState<AgentAssignmentRecord[]>([]);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const locQ = isAdmin
          ? query(collection(db, 'gunturLocations'), limit(300))
          : query(
              collection(db, 'gunturLocations'),
              where('active', '==', true),
              where('verificationStatus', '==', 'verified'),
              limit(300)
            );
        const snap = await getDocs(locQ);
        if (alive) {
          setFsLocations(
            snap.docs.map((d) => ({
              ...(d.data() as GunturLocationNode),
              id: d.id,
              isFromFirestore: true,
            }))
          );
        }
      } catch (err) {
        console.warn('gunturLocations load skipped:', err);
      }

      try {
        const wardSnap = await getDocs(query(collection(db, 'gunturWards'), limit(80)));
        if (alive) {
          setFsWards(
            wardSnap.docs.map((d) => ({
              ...(d.data() as Omit<GunturWardRecord, 'id'>),
              id: d.id,
            }))
          );
        }
      } catch (err) {
        console.warn('gunturWards load skipped:', err);
      }

      try {
        const pinSnap = await getDocs(query(collection(db, 'gunturPinCodes'), limit(60)));
        if (alive) {
          setFsPins(pinSnap.docs.map((d) => d.data() as GunturPinCodeRecord));
        }
      } catch (err) {
        console.warn('gunturPinCodes load skipped:', err);
      }

      try {
        const propQ = isAdmin
          ? query(collection(db, 'properties'), limit(200))
          : query(
              collection(db, 'properties'),
              where('status', '==', 'active'),
              limit(200)
            );
        const propSnap = await getDocs(propQ);
        if (alive) {
          setFsProperties(
            propSnap.docs.map((d) => ({
              ...(d.data() as Omit<GunturPropertyListing, 'id'>),
              id: d.id,
            }))
          );
        }
      } catch (err) {
        console.warn('properties load skipped:', err);
      }

      try {
        const agQ = isAdmin
          ? query(collection(db, 'agentAssignments'), limit(100))
          : query(
              collection(db, 'agentAssignments'),
              where('active', '==', true),
              limit(100)
            );
        const agSnap = await getDocs(agQ);
        if (alive) {
          setFsAssignments(
            agSnap.docs.map((d) => ({
              ...(d.data() as Omit<AgentAssignmentRecord, 'id'>),
              id: d.id,
            }))
          );
        }
      } catch (err) {
        console.warn('agentAssignments load skipped:', err);
      }
    };
    if (authReady) void load();
    return () => {
      alive = false;
    };
  }, [authReady, isAdmin, user?.uid, tick]);

  const locations = useMemo(() => {
    const byId = new Map<string, GunturLocationNode>();
    SEED_GUNTUR_LOCATIONS.forEach((l) => byId.set(l.id, l));
    fsLocations.forEach((l) => byId.set(l.id, l));
    return Array.from(byId.values());
  }, [fsLocations]);

  const wards = useMemo(() => {
    const byNum = new Map<number, GunturWardRecord>();
    GUNTUR_WARDS_76.forEach((w) => byNum.set(w.wardNumber, w));
    fsWards.forEach((w) => byNum.set(w.wardNumber, w));
    return Array.from(byNum.values()).sort((a, b) => a.wardNumber - b.wardNumber);
  }, [fsWards]);

  const pinCodes = useMemo(() => {
    const byPin = new Map<string, GunturPinCodeRecord>();
    GUNTUR_PIN_CODES.forEach((p) => byPin.set(p.pinCode, p));
    fsPins.forEach((p) => byPin.set(p.pinCode, p));
    return Array.from(byPin.values()).sort((a, b) => a.pinCode.localeCompare(b.pinCode));
  }, [fsPins]);

  return {
    locations,
    wards,
    pinCodes,
    properties: fsProperties,
    assignments: fsAssignments,
    reload,
  };
}

/* =========================================================
   CITY 03: GUNTUR CITY 360° EXPLORER
   ========================================================= */
export function Guntur360View({
  initialTab = 'explorer',
  onNavigate,
}: {
  initialTab?: GunturTab;
  onNavigate: (n: RouteView) => void;
}) {
  const { locations, wards, pinCodes, properties, assignments, reload } =
    useMergedGunturData();
  const [tab, setTab] = useState<GunturTab>(initialTab);
  const [classFilter, setClassFilter] = useState<GunturCorpClass | 'all'>('all');
  const [direction, setDirection] = useState<GunturDirection | 'all'>('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [viewMode, setViewMode] = useState<'both' | 'map' | 'list'>('both');
  const [selectedWardNum, setSelectedWardNum] = useState<number | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const audit = useMemo(
    () => buildGunturAudit(locations, wards, pinCodes, properties, assignments),
    [locations, wards, pinCodes, properties, assignments]
  );

  const filteredLocations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return locations.filter((l) => {
      if (!l.active) return false;
      if (!['locality', 'neighbourhood', 'colony', 'layout', 'street'].includes(l.level)) {
        return false;
      }
      if (classFilter !== 'all' && l.corporationClass !== classFilter) return false;
      if (direction !== 'all' && l.direction !== direction) return false;
      if (q) {
        const hit =
          l.name.toLowerCase().includes(q) ||
          (l.altNames || []).some((a) => a.toLowerCase().includes(q)) ||
          (l.pinCode || '').includes(q) ||
          (l.wardRef || '').toLowerCase().includes(q) ||
          l.level.includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [locations, classFilter, direction, search]);

  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      if (p.status !== 'active') return false;
      if (
        p.city !== 'Guntur' &&
        p.corporationClass !== 'GUNTUR_CORPORATION_CORE' &&
        p.corporationClass !== 'GREATER_GUNTUR_PROPERTY_MARKET'
      ) {
        return false;
      }
      if (classFilter !== 'all' && p.corporationClass !== classFilter) return false;
      if (direction !== 'all' && p.direction !== direction) return false;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (maxPrice && p.priceValue > Number(maxPrice)) return false;
      return true;
    });
  }, [properties, classFilter, direction, categoryFilter, maxPrice]);

  const openLocality = (loc: GunturLocationNode) => {
    onNavigate({ page: 'gunturLocality', slug: loc.slug });
  };

  const tabs: { id: GunturTab; label: string; icon: typeof Compass }[] = [
    { id: 'explorer', label: '360° Map & Explorer', icon: Compass },
    { id: 'wards', label: '76 Wards & PIN Codes', icon: ScrollText },
    { id: 'audit', label: 'Coverage Audit', icon: BarChart3 },
    { id: 'register', label: 'Register Property', icon: PlusCircle },
    { id: 'admin', label: 'Admin Location Mgmt', icon: ShieldCheck },
  ];

  const activeWardDetail = selectedWardNum
    ? wards.find((w) => w.wardNumber === selectedWardNum) ?? null
    : null;

  return (
    <div className="bg-[#F4F7FA] min-h-screen pb-16">
      {/* Hero Banner */}
      <section className="bg-gradient-to-b from-[#081D38] to-[#0F3157] text-white py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-sky-200">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="hover:text-white"
            >
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'locations' })}
              className="hover:text-white"
            >
              Locations
            </button>
            <span>/</span>
            <span className="text-white font-semibold">City 03 · Guntur City</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-3xl">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[11px] font-bold tracking-wider uppercase">
                City 03 · GMC Core vs Greater Guntur Market Separated
              </span>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                Guntur City 360° Explorer
              </h1>
              <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed">
                Database-driven coverage across all 10 compass navigation groups, GMC core
                urban localities, all 10 merged 2012 gram panchayats (G.O. Rt. No. 279),
                Greater Guntur market towns, 76-ward Gazette slots (Roc. No. 997422/2026/G1),
                and {pinCodes.length} verified India Post PIN directories.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
              <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-3 text-center">
                <p className="font-display text-2xl font-bold tabular-nums">
                  {audit.coreLocalities}
                </p>
                <p className="text-[10px] text-sky-200 uppercase">GMC Core</p>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-3 text-center">
                <p className="font-display text-2xl font-bold tabular-nums">
                  {audit.greaterLocalities}
                </p>
                <p className="text-[10px] text-amber-200 uppercase">Greater Mkt</p>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-3 text-center">
                <p className="font-display text-2xl font-bold tabular-nums">
                  {audit.wardsLoaded}/76
                </p>
                <p className="text-[10px] text-sky-200 uppercase">Wards Text</p>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-3 text-center">
                <p className="font-display text-2xl font-bold tabular-nums">
                  {audit.activeProperties}
                </p>
                <p className="text-[10px] text-emerald-200 uppercase">Listings</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-3">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                    tab === t.id
                      ? 'bg-white text-[#0B2545] shadow-md'
                      : 'bg-white/10 hover:bg-white/20 text-white border border-white/15'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* ==================== TAB 1: EXPLORER & MAP/LIST ==================== */}
        {tab === 'explorer' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex p-1 bg-white rounded-xl border border-slate-200 shadow-xs">
                {(
                  [
                    ['all', `All Regions (${audit.totalLocalities})`],
                    ['GUNTUR_CORPORATION_CORE', `GMC Core (${audit.coreLocalities})`],
                    [
                      'GREATER_GUNTUR_PROPERTY_MARKET',
                      `Greater Market (${audit.greaterLocalities})`,
                    ],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setClassFilter(val);
                      if (val === 'GREATER_GUNTUR_PROPERTY_MARKET')
                        setDirection('growth_corridors');
                      else if (
                        direction === 'growth_corridors' &&
                        val === 'GUNTUR_CORPORATION_CORE'
                      )
                        setDirection('all');
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      classFilter === val
                        ? 'bg-[#0B2545] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="inline-flex p-1 bg-white rounded-xl border border-slate-200">
                {(
                  [
                    ['both', 'Map + List', Compass],
                    ['map', 'Map Only', MapIcon],
                    ['list', 'List Only', List],
                  ] as const
                ).map(([val, label, Icon]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setViewMode(val)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      viewMode === val ? 'bg-[#0284C7] text-white' : 'text-slate-600'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {label}
                  </button>
                ))}
              </div>
            </div>

            {/* 10 Navigation Group Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {GUNTUR_DIRECTIONS.map((d) => {
                const stat = audit.directionStats.find((s) => s.direction === d.id);
                const active = direction === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      const next = active ? 'all' : d.id;
                      setDirection(next);
                      if (d.isOutsideCorp && !active) {
                        setClassFilter('GREATER_GUNTUR_PROPERTY_MARKET');
                      } else if (!d.isOutsideCorp && !active) {
                        setClassFilter('GUNTUR_CORPORATION_CORE');
                      } else if (active) {
                        setClassFilter('all');
                      }
                    }}
                    className={`text-left rounded-2xl p-3.5 border bg-white transition-all ${
                      active
                        ? 'border-[#0284C7] ring-2 ring-[#0284C7]/20 shadow-md'
                        : 'border-slate-200 hover:border-[#0284C7] shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                        style={{ backgroundColor: d.color }}
                      >
                        {d.code} · {d.shortTitle}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                        {stat?.totalNodes ?? 0} nodes
                      </span>
                    </div>
                    <h2 className="font-display text-sm font-bold text-[#0B2545] leading-snug">
                      {d.title}
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                      {d.isOutsideCorp ? 'Outside GMC · ' : 'GMC Core · '}
                      {stat?.localities ?? 0} localities · {stat?.properties ?? 0} listings
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Search & Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3 shadow-xs">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Arundelpet, Brodipet, Pattabhipuram, Nallapadu, Gorantla, 522006..."
                  className="w-full h-10 pl-10 pr-4 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium"
              >
                <option value="all">All Categories</option>
                {[
                  'Apartments',
                  'Gated Villas',
                  'Open Plots',
                  'Commercial',
                  'Agricultural Land',
                  'Rental Properties',
                  'Duplex Homes',
                  'Farmland',
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max price (INR)"
                className="h-10 px-3 rounded-lg border border-slate-300 text-xs w-40"
              />
            </div>

            {(viewMode === 'both' || viewMode === 'map') && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm">
                <h2 className="font-display text-lg font-bold text-[#0B2545] mb-1">
                  Interactive Guntur City 360° Map
                </h2>
                <p className="text-xs text-slate-500 mb-4">
                  Direction groups are website navigation groups derived from GPS coordinates,
                  not official municipal zones. Click any pin to open its dedicated page.
                </p>
                <GunturCityMap
                  locations={filteredLocations}
                  properties={filteredProperties}
                  activeDirection={direction}
                  onOpenLocality={openLocality}
                />
              </div>
            )}

            {(viewMode === 'both' || viewMode === 'list') && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-[#0B2545] tabular-nums">
                    {filteredLocations.length} Matched Locations
                  </h2>
                  <span className="text-xs text-slate-500">
                    Approved Firestore listings only · zero fabricated counts
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredLocations.map((loc) => {
                    const propCount = properties.filter(
                      (p) => p.status === 'active' && p.localityId === loc.id
                    ).length;
                    const childCount = locations.filter(
                      (c) => c.active && c.parentId === loc.id
                    ).length;
                    const isCore = loc.corporationClass === 'GUNTUR_CORPORATION_CORE';
                    return (
                      <a
                        key={loc.id}
                        href={`/locations/guntur/${loc.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          openLocality(loc);
                        }}
                        className="text-left bg-white rounded-xl border border-slate-200 hover:border-[#0284C7] p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                      >
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                isCore
                                  ? 'bg-[#0B2545] text-white'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              {isCore ? 'GMC Core' : 'Greater Mkt'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                loc.verificationStatus === 'verified'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-800'
                              }`}
                            >
                              {loc.verificationStatus === 'verified' ? 'Verified' : 'Pending'}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-display font-bold text-base text-[#0B2545] group-hover:text-[#0284C7] leading-snug">
                              {loc.name}
                            </h3>
                            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                              {loc.level} · {loc.direction.replace(/_/g, ' ')}
                            </p>
                          </div>
                          <p className="text-xs font-mono text-slate-600">
                            PIN: {loc.pinCode || 'Pending'} · {loc.wardRef || 'Ward pending'}
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                          <span className="text-slate-500 tabular-nums">
                            {childCount > 0 ? `${childCount} sub-areas` : `${propCount} listings`}
                          </span>
                          <span className="font-semibold text-[#0284C7] inline-flex items-center gap-1">
                            Open <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {/* ==================== TAB 2: 76 WARDS & PIN CODES ==================== */}
        {tab === 'wards' && (
          <div className="space-y-8">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 max-w-3xl">
                  <h2 className="font-display text-xl font-bold text-[#0B2545]">
                    Official 76-Ward GMC Gazette Reference Database
                  </h2>
                  <p className="text-xs text-slate-600">
                    Reference: <strong>{GUNTUR_GAZETTE_TITLE}</strong>. Exact N/S/E/W
                    boundaries and polygons are never fabricated — all 76 slots display amber
                    until imported from the official Gazette PDF via Admin Location Management.
                  </p>
                </div>
                <a
                  href={GUNTUR_GAZETTE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B2545] text-white text-xs font-semibold hover:bg-[#0284C7]"
                >
                  Open AP Gazette Ref <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-12 lg:grid-cols-[repeat(19,minmax(0,1fr))] gap-1.5">
                {wards.map((w) => {
                  const verified =
                    w.verificationStatus === 'verified' && w.originalText.trim().length > 0;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setSelectedWardNum(w.wardNumber)}
                      className={`h-9 rounded-md text-xs font-mono font-semibold border transition-all ${
                        selectedWardNum === w.wardNumber ? 'ring-2 ring-[#0284C7]' : ''
                      } ${
                        verified
                          ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                          : 'bg-amber-50 border-amber-200 text-amber-800'
                      }`}
                    >
                      {w.wardNumber}
                    </button>
                  );
                })}
              </div>

              {activeWardDetail && (
                <div className="rounded-xl bg-[#F4F7FA] border border-slate-200 p-5 text-xs space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#0B2545]">
                      {activeWardDetail.label}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded font-semibold ${
                        activeWardDetail.verificationStatus === 'verified'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {activeWardDetail.verificationStatus === 'verified'
                        ? 'Gazette Text Verified'
                        : 'PENDING_GIS_VERIFICATION / Pending Gazette Import'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      ['North Boundary', activeWardDetail.northBoundary],
                      ['South Boundary', activeWardDetail.southBoundary],
                      ['East Boundary', activeWardDetail.eastBoundary],
                      ['West Boundary', activeWardDetail.westBoundary],
                    ].map(([lbl, val]) => (
                      <div key={lbl} className="bg-white border border-slate-200 rounded-lg p-2.5">
                        <p className="text-[10px] font-bold uppercase text-slate-400">{lbl}</p>
                        <p className="text-slate-700 mt-0.5">
                          {val || 'Pending official Gazette PDF extraction.'}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    {activeWardDetail.originalText ||
                      'Official boundary description has not yet been imported from the AP Gazette (15 Sep 2026, Roc. No. 997422/2026/G1). Administrators can upload extracted rows under Admin Location Mgmt → 76-Ward Gazette Import.'}
                  </p>
                  <p className="text-[11px] font-mono text-slate-500">
                    Spatial GIS Boundary: {activeWardDetail.spatialBoundaryStatus}
                  </p>
                </div>
              )}
            </div>

            {/* Independent Guntur Postal PIN Code Master Table */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B2545]">
                  Independent Guntur Postal PIN Code Directory ({pinCodes.length} Codes)
                </h2>
                <p className="text-xs text-slate-500">
                  Stored independently from municipal ward records. Never assumes all Guntur
                  localities share 522001. Source reference:{' '}
                  <a
                    href="https://guntur.ap.gov.in/std-pin-codes/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0284C7] underline"
                  >
                    guntur.ap.gov.in/std-pin-codes/
                  </a>
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F4F7FA] text-slate-600 uppercase">
                    <tr>
                      <th className="p-3">PIN Code</th>
                      <th className="p-3">Post Office</th>
                      <th className="p-3">Delivery Areas</th>
                      <th className="p-3">Source / Date</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pinCodes.map((p) => (
                      <tr key={p.pinCode}>
                        <td className="p-3 font-mono font-bold text-[#0B2545]">
                          {p.pinCode}
                        </td>
                        <td className="p-3 font-semibold">
                          {p.postOffice} ({p.officeType})
                        </td>
                        <td className="p-3 text-slate-600">
                          {p.deliveryAreas.join(', ')}
                        </td>
                        <td className="p-3 text-slate-500">
                          {p.source}
                          <br />
                          <span className="font-mono text-[10px]">
                            Checked: {p.verifiedDate}
                          </span>
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded font-semibold ${
                              p.verificationStatus === 'verified'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {p.verificationStatus === 'verified' ? 'Verified' : 'Pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: COVERAGE AUDIT ==================== */}
        {tab === 'audit' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'GMC Core Localities', val: audit.coreLocalities },
                { label: 'Greater Market Towns', val: audit.greaterLocalities },
                { label: 'Leaf Location Nodes', val: audit.totalLeafNodes },
                { label: 'Verified Locations', val: audit.verifiedCount },
                { label: 'Verified GIS Centroids', val: `${audit.gisPct}%` },
                { label: 'Verified PIN Codes', val: `${audit.verifiedPins}/${audit.totalPinCodes}` },
              ].map((k) => (
                <div key={k.label} className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="font-display text-2xl font-bold text-[#0B2545] tabular-nums">
                    {k.val}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{k.label}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  title: 'Wards Pending Gazette Text',
                  count: audit.wardsPending,
                  note: 'All 76 slots created; N/S/E/W boundaries await official AP Gazette PDF import.',
                },
                {
                  title: 'Core Localities Without Ward Ref',
                  count: audit.coreWithoutWard.length,
                  note: 'Cannot be ward-assigned until exact Gazette delimitation evidence is imported.',
                },
                {
                  title: 'Leaf Nodes Pending GIS Coords',
                  count: audit.missingGps.length,
                  note: 'Colonies, neighbourhoods & streets marked PENDING_GIS_VERIFICATION until audited.',
                },
                {
                  title: 'Records Missing PIN Code',
                  count: audit.missingPin.length,
                  note: 'Checked against independent India Post master table.',
                },
                {
                  title: 'Duplicate Slugs',
                  count: audit.duplicateSlugs.length,
                  note: 'Automated uniqueness audit across active Guntur leaf nodes.',
                },
                {
                  title: 'Orphan Parent References',
                  count: audit.orphanParents.length,
                  note: 'Every record links to a valid parent ID in the normalized hierarchy.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-white rounded-xl border border-slate-200 p-5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0B2545]">{item.title}</span>
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-sm font-bold ${
                        item.count === 0 ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {item.count === 0 ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <AlertCircle className="w-4 h-4" />
                      )}
                      {item.count}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{item.note}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto">
              <h3 className="font-display text-lg font-bold text-[#0B2545] mb-3">
                10-Direction Coverage Breakdown
              </h3>
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F4F7FA] text-slate-600 uppercase">
                  <tr>
                    <th className="p-3">Direction Group</th>
                    <th className="p-3">Classification</th>
                    <th className="p-3 text-right">Nodes</th>
                    <th className="p-3 text-right">Localities</th>
                    <th className="p-3 text-right">Verified</th>
                    <th className="p-3 text-right">With GPS</th>
                    <th className="p-3 text-right">Properties</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {audit.directionStats.map((r) => (
                    <tr key={r.direction}>
                      <td className="p-3 font-semibold text-[#0B2545]">{r.title}</td>
                      <td className="p-3 font-mono text-[10px]">
                        {r.isOutsideCorp
                          ? 'GREATER_GUNTUR_PROPERTY_MARKET'
                          : 'GUNTUR_CORPORATION_CORE'}
                      </td>
                      <td className="p-3 text-right font-mono">{r.totalNodes}</td>
                      <td className="p-3 text-right font-mono">{r.localities}</td>
                      <td className="p-3 text-right font-mono text-emerald-700 font-semibold">
                        {r.verified}
                      </td>
                      <td className="p-3 text-right font-mono">{r.withGps}</td>
                      <td className="p-3 text-right font-mono">{r.properties}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB 4 & 5: REGISTER & ADMIN ==================== */}
        {(tab === 'register' || tab === 'admin') && (
          <GunturAdminView
            mode={tab}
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

/* =========================================================
   DYNAMIC LOCALITY PAGE (/locations/guntur/<slug>)
   ========================================================= */
export function GunturLocalityView({
  slug,
  onNavigate,
}: {
  slug: string;
  onNavigate: (n: RouteView) => void;
}) {
  const { locations, properties, assignments } = useMergedGunturData();
  const loc =
    locations.find((l) => l.slug === slug && l.active) ??
    locations.find((l) => l.id === 'gtr-loc-arundelpet')!;

  const dirMeta = GUNTUR_DIRECTIONS.find((d) => d.id === loc.direction)!;
  const subAreas = locations.filter((l) => l.active && l.parentId === loc.id);
  const nearby = locations
    .filter(
      (l) =>
        l.active &&
        l.level === 'locality' &&
        l.corporationClass === loc.corporationClass &&
        l.id !== loc.id
    )
    .slice(0, 12);

  const assignedTeam = assignments.filter(
    (a) =>
      a.active &&
      (a.scopeId === loc.id ||
        a.scopeId === `gtr-dir-${loc.direction}` ||
        a.scopeId === 'gtr-corp-core' ||
        a.scopeId === 'gtr-corp-greater')
  );

  const [catFilter, setCatFilter] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');

  const matchingProps = useMemo(
    () =>
      properties.filter((p) => {
        if (p.status !== 'active') return false;
        if (
          p.localityId !== loc.id &&
          p.localityName.toLowerCase() !== loc.name.toLowerCase()
        ) {
          return false;
        }
        if (catFilter !== 'all' && p.category !== catFilter) return false;
        if (maxPrice && p.priceValue > Number(maxPrice)) return false;
        return true;
      }),
    [properties, loc, catFilter, maxPrice]
  );

  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqInterest, setEnqInterest] = useState('Apartments');
  const [enqMsg, setEnqMsg] = useState('');
  const [enqState, setEnqState] = useState<'idle' | 'saving' | 'sent' | 'err'>('idle');

  const submitEnquiry = async (e: FormEvent) => {
    e.preventDefault();
    setEnqState('saving');
    try {
      await addDoc(collection(db, 'enquiries'), {
        name: enqName.trim().slice(0, 80),
        phone: enqPhone.trim().slice(0, 20),
        city: 'Guntur',
        localityId: loc.id,
        localityName: loc.name,
        direction: loc.direction,
        interest: enqInterest,
        message: enqMsg.trim().slice(0, 600),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setEnqState('sent');
      setEnqName('');
      setEnqPhone('');
      setEnqMsg('');
    } catch (err) {
      setEnqState('err');
      handleFirestoreError(err, OperationType.CREATE, 'enquiries');
    }
  };

  return (
    <div className="bg-[#F4F7FA] min-h-screen pb-16">
      <section className="bg-gradient-to-b from-[#081D38] to-[#0F3157] text-white py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-sky-200">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'guntur360' })}
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Guntur City 360°
            </button>
            <span>/</span>
            <span>{dirMeta.title}</span>
            <span>/</span>
            <span className="text-white font-semibold">{loc.name}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                loc.corporationClass === 'GUNTUR_CORPORATION_CORE'
                  ? 'bg-amber-400/20 border border-amber-300/40 text-amber-200'
                  : 'bg-white/15 border border-white/25 text-white'
              }`}
            >
              {loc.corporationClass === 'GUNTUR_CORPORATION_CORE'
                ? 'GMC Core Corporation'
                : 'Greater Guntur Property Market (Outside GMC)'}
            </span>
            <span
              className="px-3 py-1 rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: dirMeta.color }}
            >
              {dirMeta.title}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-semibold">
              {loc.verificationStatus === 'verified' ? 'Source Verified' : 'Pending Verification'}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold">
            Real Estate in {loc.name}, Guntur
          </h1>
          <p className="text-sm sm:text-base text-slate-200/90 max-w-3xl leading-relaxed">
            {loc.summary}
          </p>

          <div className="flex flex-wrap gap-4 text-xs font-mono text-sky-200">
            <span>
              PIN:{' '}
              {(loc.pinCodes && loc.pinCodes.length > 0
                ? loc.pinCodes.join(' / ')
                : loc.pinCode) || 'Pending'}
            </span>
            <span>Ward: {loc.wardRef || 'Pending Gazette Import'}</span>
            <span>
              GPS:{' '}
              {loc.lat !== undefined && loc.lng !== undefined
                ? `${loc.lat}, ${loc.lng} (${loc.coordinateStatus})`
                : 'PENDING_GIS_VERIFICATION'}
            </span>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold text-[#0B2545] text-sm">
                Data Source &amp; Verification
              </p>
              <p className="text-slate-600 mt-0.5">{loc.source}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#0B2545] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#0284C7]" /> {loc.name} Interactive Map
            </h2>
            <GunturCityMap
              locations={locations.filter((l) => l.direction === loc.direction)}
              properties={properties}
              activeDirection={loc.direction}
              focusLocation={loc}
              heightClass="h-[340px]"
              onOpenLocality={(next) =>
                onNavigate({ page: 'gunturLocality', slug: next.slug })
              }
            />
          </div>

          {subAreas.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#0B2545]">
                Colonies, Neighbourhoods &amp; Streets in {loc.name} ({subAreas.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {subAreas.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() =>
                      onNavigate({ page: 'gunturLocality', slug: child.slug })
                    }
                    className="text-left p-4 rounded-xl border border-slate-200 hover:border-[#0284C7]"
                  >
                    <p className="font-semibold text-sm text-[#0B2545]">{child.name}</p>
                    <p className="text-[11px] uppercase text-slate-400 font-semibold mt-0.5">
                      {child.level} · PIN {child.pinCode || 'Pending'}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#0B2545] flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#0284C7]" /> Approved Properties in{' '}
                {loc.name} ({matchingProps.length})
              </h2>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'guntur360', tab: 'register' })}
                className="text-xs font-semibold text-[#0284C7] hover:underline"
              >
                + Register Property
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                'all',
                'Apartments',
                'Gated Villas',
                'Open Plots',
                'Commercial',
                'Agricultural Land',
                'Rental Properties',
              ].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatFilter(c)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                    catFilter === c
                      ? 'bg-[#0B2545] text-white border-[#0B2545]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#0284C7]'
                  }`}
                >
                  {c === 'all' ? 'All' : c}
                </button>
              ))}
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max price (INR)"
                className="h-7 px-3 rounded-full border border-slate-300 text-xs w-36"
              />
            </div>

            {matchingProps.length === 0 ? (
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-6 text-center space-y-2">
                <p className="text-sm font-semibold text-[#0B2545]">
                  No approved Firestore properties listed in {loc.name} yet.
                </p>
                <p className="text-xs text-slate-500">
                  Submit an enquiry on the right for off-market options or register a verified
                  listing in Guntur.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {matchingProps.map((p) => (
                  <div
                    key={p.id}
                    className="border border-slate-200 rounded-xl p-4 space-y-2 bg-[#F8FAFC]"
                  >
                    <span className="inline-block px-2 py-0.5 rounded bg-sky-100 text-[#0284C7] text-[10px] font-bold uppercase">
                      {p.category}
                    </span>
                    <h3 className="font-display font-bold text-sm text-[#0B2545]">
                      {p.title}
                    </h3>
                    <p className="text-sm font-bold text-[#0284C7]">
                      {p.priceLabel} · {p.areaSize} {p.areaUnit}
                    </p>
                    <p className="text-xs text-slate-600">
                      {[p.neighbourhood, p.colony, p.layout, p.street]
                        .filter(Boolean)
                        .join(', ') || p.localityName}
                    </p>
                    <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-200">
                      Advisor: {p.agentName} · {p.agentPhone}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#0B2545]">
              Nearby{' '}
              {loc.corporationClass === 'GUNTUR_CORPORATION_CORE'
                ? 'GMC Core'
                : 'Greater Guntur Market'}{' '}
              Locations
            </h2>
            <div className="flex flex-wrap gap-2">
              {nearby.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() =>
                    onNavigate({ page: 'gunturLocality', slug: n.slug })
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#F4F7FA] hover:bg-[#0284C7] hover:text-white text-xs font-semibold text-slate-700 border border-slate-200 transition-colors"
                >
                  {n.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#0B2545] text-white rounded-2xl p-6 space-y-4 shadow-md">
            <p className="text-[11px] uppercase tracking-wider font-bold text-sky-300">
              Assigned Advisors
            </p>
            {assignedTeam.length > 0 ? (
              <div className="space-y-2">
                {assignedTeam.map((a) => (
                  <div
                    key={a.id}
                    className="bg-white/10 rounded-lg p-3 text-xs flex items-center gap-2"
                  >
                    <UserCheck className="w-4 h-4 text-amber-300 shrink-0" />
                    <div>
                      <p className="font-bold text-white">{a.agentName}</p>
                      <p className="text-sky-200 uppercase text-[10px]">
                        {a.hierarchyRole.replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <h3 className="font-display text-xl font-bold">
                Ajarealventures Guntur Desk
              </h3>
            )}
            <a
              href={SITE.phoneHref}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold tabular-nums"
            >
              <Phone className="w-4 h-4" /> {SITE.phoneDisplay}
            </a>
            <a
              href={waLink(
                `Hello Ajarealventures, I am interested in properties in ${loc.name}, Guntur.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Advisor
            </a>
          </div>

          <form
            onSubmit={(e) => void submitEnquiry(e)}
            className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-sm"
          >
            <h3 className="font-display text-lg font-bold text-[#0B2545]">
              Enquire for {loc.name}
            </h3>
            <input
              required
              value={enqName}
              onChange={(e) => setEnqName(e.target.value)}
              placeholder="Your Name *"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
            />
            <input
              required
              value={enqPhone}
              onChange={(e) => setEnqPhone(e.target.value)}
              placeholder="Mobile Number *"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
            />
            <select
              value={enqInterest}
              onChange={(e) => setEnqInterest(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
            >
              {[
                'Apartments',
                'Gated Villas',
                'Open Plots',
                'Commercial',
                'Agricultural Land',
                'Rental Properties',
              ].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <textarea
              rows={3}
              value={enqMsg}
              onChange={(e) => setEnqMsg(e.target.value)}
              placeholder="Budget or site visit preference..."
              className="w-full p-3 rounded-lg border border-slate-300 text-sm"
            />
            {enqState === 'sent' && (
              <p className="text-xs text-emerald-700 font-semibold">
                Enquiry submitted! Our Guntur advisor will contact you shortly.
              </p>
            )}
            {enqState === 'err' && (
              <p className="text-xs text-red-700">
                Unable to submit enquiry. Please call {SITE.phoneDisplay}.
              </p>
            )}
            <button
              type="submit"
              disabled={enqState === 'saving'}
              className="w-full py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#0284C7] text-white text-sm font-semibold"
            >
              {enqState === 'saving' ? 'Sending...' : 'Request Callback'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
