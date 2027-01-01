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
  buildMtmcAudit,
  MTMC_DIRECTIONS,
  MTMC_GAZETTE_TITLE,
  MTMC_GAZETTE_URL,
  MTMC_PIN_CODES,
  MTMC_WARDS_62,
  SEED_MTMC_LOCATIONS,
  type AgentAssignmentRecord,
  type MtmcCorpClass,
  type MtmcDirection,
  type MtmcLocationNode,
  type MtmcPinCodeRecord,
  type MtmcPropertyListing,
  type MtmcWardRecord,
} from '../data/mangalagiriTadepalli';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useFirebase } from './FirebaseProvider';
import { MtmcAdminView } from './MtmcAdminView';
import { MtmcCityMap } from './MtmcCityMap';
import type { RouteView } from './PortalHeader';

export type MtmcTab = 'explorer' | 'wards' | 'audit' | 'register' | 'admin';

function useMergedMtmcData() {
  const { authReady, isAdmin, user } = useFirebase();
  const [fsLocations, setFsLocations] = useState<MtmcLocationNode[]>([]);
  const [fsWards, setFsWards] = useState<MtmcWardRecord[]>([]);
  const [fsPins, setFsPins] = useState<MtmcPinCodeRecord[]>([]);
  const [fsProperties, setFsProperties] = useState<MtmcPropertyListing[]>([]);
  const [fsAssignments, setFsAssignments] = useState<AgentAssignmentRecord[]>([]);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const locQ = isAdmin
          ? query(collection(db, 'mtmcLocations'), limit(250))
          : query(
              collection(db, 'mtmcLocations'),
              where('active', '==', true),
              where('verificationStatus', '==', 'verified'),
              limit(250)
            );
        const snap = await getDocs(locQ);
        if (alive) {
          setFsLocations(
            snap.docs.map((d) => ({
              ...(d.data() as MtmcLocationNode),
              id: d.id,
              isFromFirestore: true,
            }))
          );
        }
      } catch (err) {
        console.warn('mtmcLocations load skipped:', err);
      }

      try {
        const wardSnap = await getDocs(query(collection(db, 'mtmcWards'), limit(70)));
        if (alive) {
          setFsWards(
            wardSnap.docs.map((d) => ({
              ...(d.data() as Omit<MtmcWardRecord, 'id'>),
              id: d.id,
            }))
          );
        }
      } catch (err) {
        console.warn('mtmcWards load skipped:', err);
      }

      try {
        const pinSnap = await getDocs(query(collection(db, 'mtmcPinCodes'), limit(50)));
        if (alive) {
          setFsPins(pinSnap.docs.map((d) => d.data() as MtmcPinCodeRecord));
        }
      } catch (err) {
        console.warn('mtmcPinCodes load skipped:', err);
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
              ...(d.data() as Omit<MtmcPropertyListing, 'id'>),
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
    const byId = new Map<string, MtmcLocationNode>();
    SEED_MTMC_LOCATIONS.forEach((l) => byId.set(l.id, l));
    fsLocations.forEach((l) => byId.set(l.id, l));
    return Array.from(byId.values());
  }, [fsLocations]);

  const wards = useMemo(() => {
    const byNum = new Map<number, MtmcWardRecord>();
    MTMC_WARDS_62.forEach((w) => byNum.set(w.wardNumber, w));
    fsWards.forEach((w) => byNum.set(w.wardNumber, w));
    return Array.from(byNum.values()).sort((a, b) => a.wardNumber - b.wardNumber);
  }, [fsWards]);

  const pinCodes = useMemo(() => {
    const byPin = new Map<string, MtmcPinCodeRecord>();
    MTMC_PIN_CODES.forEach((p) => byPin.set(p.pinCode, p));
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
   CITY 02: MANGALAGIRI–TADEPALLI 360° EXPLORER
   ========================================================= */
export function Mtmc360View({
  initialTab = 'explorer',
  onNavigate,
}: {
  initialTab?: MtmcTab;
  onNavigate: (n: RouteView) => void;
}) {
  const { locations, wards, pinCodes, properties, assignments, reload } =
    useMergedMtmcData();
  const [tab, setTab] = useState<MtmcTab>(initialTab);
  const [classFilter, setClassFilter] = useState<MtmcCorpClass | 'all'>('all');
  const [direction, setDirection] = useState<MtmcDirection | 'all'>('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [viewMode, setViewMode] = useState<'both' | 'map' | 'list'>('both');
  const [selectedWardNum, setSelectedWardNum] = useState<number | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const audit = useMemo(
    () => buildMtmcAudit(locations, wards, pinCodes, properties, assignments),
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
        p.city !== 'Mangalagiri-Tadepalli' &&
        p.corporationClass !== 'MTMC_CORE' &&
        p.corporationClass !== 'GREATER_MANGALAGIRI_MARKET'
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

  const openLocality = (loc: MtmcLocationNode) => {
    onNavigate({ page: 'mtmcLocality', slug: loc.slug });
  };

  const tabs: { id: MtmcTab; label: string; icon: typeof Compass }[] = [
    { id: 'explorer', label: '360° Map & Explorer', icon: Compass },
    { id: 'wards', label: '62 Wards & PIN Codes', icon: ScrollText },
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
            <button type="button" onClick={() => onNavigate({ page: 'home' })} className="hover:text-white">
              Home
            </button>
            <span>/</span>
            <button type="button" onClick={() => onNavigate({ page: 'locations' })} className="hover:text-white">
              Locations
            </button>
            <span>/</span>
            <span className="text-white font-semibold">City 02 · Mangalagiri–Tadepalli</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-3xl">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[11px] font-bold tracking-wider uppercase">
                City 02 · MTMC Core vs Greater Market Separated
              </span>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                Mangalagiri–Tadepalli 360° Explorer
              </h1>
              <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed">
                Complete database-driven coverage across Central Mangalagiri, Central Tadepalli,
                all 21 merged gram panchayats, and surrounding Greater Market towns with official
                62-ward AP Gazette (17 Oct 2026) tracking and verified India Post PIN directories.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
              <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-3 text-center">
                <p className="font-display text-2xl font-bold tabular-nums">{audit.coreLocalities}</p>
                <p className="text-[10px] text-sky-200 uppercase">MTMC Core</p>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-3 text-center">
                <p className="font-display text-2xl font-bold tabular-nums">{audit.greaterLocalities}</p>
                <p className="text-[10px] text-amber-200 uppercase">Greater Mkt</p>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-3 text-center">
                <p className="font-display text-2xl font-bold tabular-nums">{audit.wardsWithBoundaryText}/62</p>
                <p className="text-[10px] text-sky-200 uppercase">Wards Text</p>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-3 text-center">
                <p className="font-display text-2xl font-bold tabular-nums">{audit.activeProperties}</p>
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
            {/* Strict Classification Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex p-1 bg-white rounded-xl border border-slate-200 shadow-xs">
                {(
                  [
                    ['all', `All Regions (${audit.totalLocalities})`],
                    ['MTMC_CORE', `MTMC Core (${audit.coreLocalities})`],
                    ['GREATER_MANGALAGIRI_MARKET', `Greater Market (${audit.greaterLocalities})`],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setClassFilter(val);
                      if (val === 'GREATER_MANGALAGIRI_MARKET') setDirection('outer');
                      else if (direction === 'outer' && val === 'MTMC_CORE') setDirection('all');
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

            {/* 7 Navigation Group Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {MTMC_DIRECTIONS.map((d) => {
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
                        setClassFilter('GREATER_MANGALAGIRI_MARKET');
                      } else if (!d.isOutsideCorp && !active) {
                        setClassFilter('MTMC_CORE');
                      } else if (active) {
                        setClassFilter('all');
                      }
                    }}
                    className={`text-left rounded-2xl p-4 border bg-white transition-all ${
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
                        {stat?.localities ?? 0} settlements
                      </span>
                    </div>
                    <h2 className="font-display text-sm font-bold text-[#0B2545]">
                      {d.title}
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                      {d.isOutsideCorp ? 'Outside MTMC · ' : 'MTMC Core · '}
                      {stat?.verified ?? 0} verified · {stat?.properties ?? 0} listings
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
                  placeholder="Search Mangalagiri, Tadepalli, Undavalli, Kaza, Navuluru, 522503..."
                  className="w-full h-10 pl-10 pr-4 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium"
              >
                <option value="all">All Categories</option>
                {['Apartments', 'Gated Villas', 'Open Plots', 'Commercial', 'Agricultural Land', 'Rental Properties', 'Duplex Homes'].map((c) => (
                  <option key={c} value={c}>{c}</option>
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

            {/* Map View */}
            {(viewMode === 'both' || viewMode === 'map') && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm">
                <h2 className="font-display text-lg font-bold text-[#0B2545] mb-1">
                  Interactive Mangalagiri–Tadepalli Map
                </h2>
                <p className="text-xs text-slate-500 mb-4">
                  Click any settlement marker to inspect classification, PIN code, coordinate precision &amp; open its dedicated page.
                </p>
                <MtmcCityMap
                  locations={filteredLocations}
                  properties={filteredProperties}
                  activeDirection={direction}
                  onOpenLocality={openLocality}
                />
              </div>
            )}

            {/* List / Grid View */}
            {(viewMode === 'both' || viewMode === 'list') && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-[#0B2545] tabular-nums">
                    {filteredLocations.length} Matched Locations
                  </h2>
                  <span className="text-xs text-slate-500">
                    Real Firestore listings only · zero fabricated counts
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
                    const isCore = loc.corporationClass === 'MTMC_CORE';
                    return (
                      <a
                        key={loc.id}
                        href={`/locations/mangalagiri-tadepalli/${loc.slug}`}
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
                              {isCore ? 'MTMC Core' : 'Greater Mkt'}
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
                              {loc.level} {loc.mergedZone ? `· ${loc.mergedZone}` : ''}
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

        {/* ==================== TAB 2: 62 WARDS & PIN CODES ==================== */}
        {tab === 'wards' && (
          <div className="space-y-8">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 max-w-3xl">
                  <h2 className="font-display text-xl font-bold text-[#0B2545]">
                    Official 62-Ward MTMC Gazette Reference Database
                  </h2>
                  <p className="text-xs text-slate-600">
                    Reference: <strong>{MTMC_GAZETTE_TITLE}</strong>. Exact boundary descriptions and polygons are never fabricated — wards show amber until imported from the official Gazette PDF via Admin Location Management.
                  </p>
                </div>
                <a
                  href={MTMC_GAZETTE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B2545] text-white text-xs font-semibold hover:bg-[#0284C7]"
                >
                  Open Gazette Reference <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-12 lg:grid-cols-[repeat(16,minmax(0,1fr))] gap-1.5">
                {wards.map((w) => {
                  const verified = w.verificationStatus === 'verified' && w.boundaryText.trim().length > 0;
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
                <div className="rounded-xl bg-[#F4F7FA] border border-slate-200 p-5 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-[#0B2545]">
                      {activeWardDetail.label}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold">
                      {activeWardDetail.verificationStatus === 'verified'
                        ? 'Gazette Text Verified'
                        : 'Pending Official Gazette PDF Import'}
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    {activeWardDetail.boundaryText ||
                      'Official boundary description has not yet been imported from the AP Gazette (17 Oct 2026) PDF. Administrators can upload extracted rows under Admin Location Mgmt → 62-Ward Gazette Import.'}
                  </p>
                  <p className="text-[11px] font-mono text-slate-500">
                    Spatial GIS Boundary: {activeWardDetail.spatialBoundaryStatus}
                  </p>
                </div>
              )}
            </div>

            {/* Separate Postal PIN Code Master Table */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B2545]">
                  Postal PIN Code Master Directory ({pinCodes.length} Codes)
                </h2>
                <p className="text-xs text-slate-500">
                  Stored separately from municipal ward records with source and verification date.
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
                        <td className="p-3 font-mono font-bold text-[#0B2545]">{p.pinCode}</td>
                        <td className="p-3 font-semibold">{p.postOffice} ({p.officeType})</td>
                        <td className="p-3 text-slate-600">{p.deliveryAreas.join(', ')}</td>
                        <td className="p-3 text-slate-500">
                          {p.source}
                          <br />
                          <span className="font-mono text-[10px]">Checked: {p.verifiedDate}</span>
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
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {[
                { label: 'MTMC Core Settlements', val: audit.coreLocalities },
                { label: 'Greater Market Towns', val: audit.greaterLocalities },
                { label: 'Verified Locations', val: audit.verifiedCount },
                { label: 'Pending Locations', val: audit.pendingCount },
                { label: 'GIS Centroid Coverage', val: `${audit.gisCompletionPct}%` },
                { label: 'Active Team Assignments', val: audit.activeAgents },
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
                { title: 'Wards Pending Gazette Text', count: audit.wardsPendingImport, note: 'All 62 ward slots exist; boundary text awaits official Gazette PDF import.' },
                { title: 'Core Localities Without Ward', count: audit.coreWithoutWard.length, note: 'Cannot be assigned until exact AP Gazette ward evidence is loaded.' },
                { title: 'Records Missing GPS Coords', count: audit.missingGps.length, note: 'Colonies/neighbourhoods/streets pending exact coordinate verification.' },
                { title: 'Records Missing PIN Code', count: audit.missingPin.length, note: 'Verified against India Post master directory.' },
                { title: 'Duplicate Slugs / Names', count: audit.duplicateSlugs.length + audit.duplicateNames.length, note: 'Automated uniqueness audit across active location nodes.' },
                { title: 'Orphan Parent References', count: audit.orphanParents.length, note: 'Every record links to a valid parent ID in the normalized hierarchy.' },
              ].map((item) => (
                <div key={item.title} className="bg-white rounded-xl border border-slate-200 p-5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0B2545]">{item.title}</span>
                    <span className={`inline-flex items-center gap-1 font-mono text-sm font-bold ${item.count === 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {item.count === 0 ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                      {item.count}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{item.note}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto">
              <h3 className="font-display text-lg font-bold text-[#0B2545] mb-3">
                Direction-Wise Coverage Breakdown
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
                        {r.isOutsideCorp ? 'GREATER_MANGALAGIRI_MARKET' : 'MTMC_CORE'}
                      </td>
                      <td className="p-3 text-right font-mono">{r.totalNodes}</td>
                      <td className="p-3 text-right font-mono">{r.localities}</td>
                      <td className="p-3 text-right font-mono text-emerald-700 font-semibold">{r.verified}</td>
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
          <MtmcAdminView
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
   DYNAMIC LOCALITY PAGE (/locations/mangalagiri-tadepalli/<slug>)
   ========================================================= */
export function MtmcLocalityView({
  slug,
  onNavigate,
}: {
  slug: string;
  onNavigate: (n: RouteView) => void;
}) {
  const { locations, properties, assignments } = useMergedMtmcData();
  const loc =
    locations.find((l) => l.slug === slug && l.active) ??
    locations.find((l) => l.id === 'mtmc-loc-mangalagiri')!;

  const dirMeta = MTMC_DIRECTIONS.find((d) => d.id === loc.direction)!;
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
        a.scopeId === `mtmc-dir-${loc.direction}` ||
        a.scopeType === 'corporation')
  );

  const [catFilter, setCatFilter] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');

  const matchingProps = useMemo(
    () =>
      properties.filter((p) => {
        if (p.status !== 'active') return false;
        if (p.localityId !== loc.id && p.localityName.toLowerCase() !== loc.name.toLowerCase()) {
          return false;
        }
        if (catFilter !== 'all' && p.category !== catFilter) return false;
        if (maxPrice && p.priceValue > Number(maxPrice)) return false;
        return true;
      }),
    [properties, loc, catFilter, maxPrice]
  );

  // Enquiry Form
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqInterest, setEnqInterest] = useState('Open Plots');
  const [enqMsg, setEnqMsg] = useState('');
  const [enqState, setEnqState] = useState<'idle' | 'saving' | 'sent' | 'err'>('idle');

  const submitEnquiry = async (e: FormEvent) => {
    e.preventDefault();
    setEnqState('saving');
    try {
      await addDoc(collection(db, 'enquiries'), {
        name: enqName.trim().slice(0, 80),
        phone: enqPhone.trim().slice(0, 20),
        city: 'Mangalagiri-Tadepalli',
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
              onClick={() => onNavigate({ page: 'mtmc360' })}
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Mangalagiri–Tadepalli 360°
            </button>
            <span>/</span>
            <span>{dirMeta.title}</span>
            <span>/</span>
            <span className="text-white font-semibold">{loc.name}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                loc.corporationClass === 'MTMC_CORE'
                  ? 'bg-amber-400/20 border border-amber-300/40 text-amber-200'
                  : 'bg-white/15 border border-white/25 text-white'
              }`}
            >
              {loc.corporationClass === 'MTMC_CORE'
                ? 'MTMC Core Corporation'
                : 'Greater Mangalagiri Market (Outside MTMC)'}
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
            Real Estate in {loc.name}, Mangalagiri–Tadepalli
          </h1>
          <p className="text-sm sm:text-base text-slate-200/90 max-w-3xl leading-relaxed">
            {loc.summary}
          </p>

          <div className="flex flex-wrap gap-4 text-xs font-mono text-sky-200">
            <span>
              PIN: {(loc.pinCodes && loc.pinCodes.length > 0 ? loc.pinCodes.join(' / ') : loc.pinCode) || 'Pending'}
            </span>
            <span>Ward: {loc.wardRef || 'Pending Gazette Import'}</span>
            <span>
              GPS:{' '}
              {loc.lat !== undefined && loc.lng !== undefined
                ? `${loc.lat}, ${loc.lng} (${loc.coordinateStatus})`
                : 'Pending GIS Verification'}
            </span>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold text-[#0B2545] text-sm">Data Source &amp; Verification</p>
              <p className="text-slate-600 mt-0.5">{loc.source}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#0B2545] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#0284C7]" /> {loc.name} Interactive Map
            </h2>
            <MtmcCityMap
              locations={locations.filter((l) => l.direction === loc.direction)}
              properties={properties}
              activeDirection={loc.direction}
              focusLocation={loc}
              heightClass="h-[340px]"
              onOpenLocality={(next) => onNavigate({ page: 'mtmcLocality', slug: next.slug })}
            />
          </div>

          {subAreas.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#0B2545]">
                Colonies, Neighbourhoods &amp; Corridors in {loc.name} ({subAreas.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {subAreas.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => onNavigate({ page: 'mtmcLocality', slug: child.slug })}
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

          {/* Available Approved Properties */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#0B2545] flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#0284C7]" /> Approved Properties in {loc.name} ({matchingProps.length})
              </h2>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'mtmc360', tab: 'register' })}
                className="text-xs font-semibold text-[#0284C7] hover:underline"
              >
                + Register Property
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {['all', 'Apartments', 'Gated Villas', 'Open Plots', 'Commercial', 'Agricultural Land', 'Rental Properties'].map((c) => (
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
                  Submit an enquiry on the right for off-market options or register a verified listing here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {matchingProps.map((p) => (
                  <div key={p.id} className="border border-slate-200 rounded-xl p-4 space-y-2 bg-[#F8FAFC]">
                    <span className="inline-block px-2 py-0.5 rounded bg-sky-100 text-[#0284C7] text-[10px] font-bold uppercase">
                      {p.category}
                    </span>
                    <h3 className="font-display font-bold text-sm text-[#0B2545]">{p.title}</h3>
                    <p className="text-sm font-bold text-[#0284C7]">
                      {p.priceLabel} · {p.areaSize} {p.areaUnit}
                    </p>
                    <p className="text-xs text-slate-600">
                      {[p.neighbourhood, p.colony, p.layout, p.street].filter(Boolean).join(', ') || p.localityName}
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
              Nearby {loc.corporationClass === 'MTMC_CORE' ? 'MTMC Core' : 'Greater Market'} Locations
            </h2>
            <div className="flex flex-wrap gap-2">
              {nearby.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onNavigate({ page: 'mtmcLocality', slug: n.slug })}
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
                  <div key={a.id} className="bg-white/10 rounded-lg p-3 text-xs flex items-center gap-2">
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
                Ajarealventures Capital Region Desk
              </h3>
            )}
            <a
              href={SITE.phoneHref}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold tabular-nums"
            >
              <Phone className="w-4 h-4" /> {SITE.phoneDisplay}
            </a>
            <a
              href={waLink(`Hello Ajarealventures, I am interested in properties in ${loc.name}, Mangalagiri–Tadepalli.`)}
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
            <input required value={enqName} onChange={(e) => setEnqName(e.target.value)} placeholder="Your Name *" className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
            <input required value={enqPhone} onChange={(e) => setEnqPhone(e.target.value)} placeholder="Mobile Number *" className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono" />
            <select value={enqInterest} onChange={(e) => setEnqInterest(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm">
              {['Apartments', 'Gated Villas', 'Open Plots', 'Commercial', 'Agricultural Land', 'Rental Properties'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <textarea rows={3} value={enqMsg} onChange={(e) => setEnqMsg(e.target.value)} placeholder="Budget or site visit preference..." className="w-full p-3 rounded-lg border border-slate-300 text-sm" />
            {enqState === 'sent' && (
              <p className="text-xs text-emerald-700 font-semibold">Enquiry submitted! Our advisor will contact you shortly.</p>
            )}
            {enqState === 'err' && (
              <p className="text-xs text-red-700">Unable to submit enquiry. Please call {SITE.phoneDisplay}.</p>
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
