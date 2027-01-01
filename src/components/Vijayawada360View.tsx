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
  ChevronRight,
  Compass,
  FolderTree,
  MapPin,
  MessageCircle,
  Phone,
  PlusCircle,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { SITE, waLink } from '../data/directory';
import {
  buildCoverageAudit,
  SEED_VJA_LOCATIONS,
  VJA_DIRECTIONS,
  type VjaDirection,
  type VjaLocationNode,
  type VjaPropertyListing,
} from '../data/vijayawada360';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useFirebase } from './FirebaseProvider';
import type { RouteView } from './PortalHeader';
import { VijayawadaAdminView } from './VijayawadaAdminView';
import { VijayawadaCityMap } from './VijayawadaCityMap';

export type Vja360Tab = 'explorer' | 'dashboard' | 'tree' | 'register' | 'admin';

function useMergedVjaData() {
  const { authReady, isAdmin, user } = useFirebase();
  const [fsLocations, setFsLocations] = useState<VjaLocationNode[]>([]);
  const [fsProperties, setFsProperties] = useState<VjaPropertyListing[]>([]);
  const [refreshTick, setRefreshTick] = useState(0);

  const reload = useCallback(() => setRefreshTick((t) => t + 1), []);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const locQuery = isAdmin
          ? query(collection(db, 'vjaLocations'), limit(200))
          : query(
              collection(db, 'vjaLocations'),
              where('active', '==', true),
              where('verificationStatus', '==', 'verified'),
              limit(200)
            );
        const locSnap = await getDocs(locQuery);
        if (alive) {
          setFsLocations(
            locSnap.docs.map((d) => ({
              ...(d.data() as VjaLocationNode),
              id: d.id,
              isFromFirestore: true,
            }))
          );
        }
      } catch (err) {
        // Gracefully fall back to static seed dataset when offline / rules deny
        console.warn('Firestore vjaLocations load skipped:', err);
      }

      try {
        const propQuery = isAdmin
          ? query(collection(db, 'properties'), limit(150))
          : query(
              collection(db, 'properties'),
              where('status', '==', 'active'),
              limit(150)
            );
        const propSnap = await getDocs(propQuery);
        if (alive) {
          setFsProperties(
            propSnap.docs.map((d) => ({
              ...(d.data() as Omit<VjaPropertyListing, 'id'>),
              id: d.id,
            }))
          );
        }
      } catch (err) {
        console.warn('Firestore properties load skipped:', err);
      }
    };
    if (authReady) {
      void load();
    }
    return () => {
      alive = false;
    };
  }, [authReady, isAdmin, user?.uid, refreshTick]);

  const mergedLocations = useMemo(() => {
    const byId = new Map<string, VjaLocationNode>();
    SEED_VJA_LOCATIONS.forEach((loc) => byId.set(loc.id, loc));
    fsLocations.forEach((loc) => byId.set(loc.id, loc));
    return Array.from(byId.values());
  }, [fsLocations]);

  return { locations: mergedLocations, properties: fsProperties, reload };
}

/* =========================================================
   MAIN 360° VIJAYAWADA EXPLORER / DASHBOARD / TREE / ADMIN
   ========================================================= */
export function Vijayawada360View({
  initialDirection,
  initialTab = 'explorer',
  onNavigate,
}: {
  initialDirection?: VjaDirection;
  initialTab?: Vja360Tab;
  onNavigate: (n: RouteView) => void;
}) {
  const { locations, properties, reload } = useMergedVjaData();
  const [tab, setTab] = useState<Vja360Tab>(initialTab);
  const [direction, setDirection] = useState<VjaDirection | 'all'>(
    initialDirection ?? 'all'
  );
  const [search, setSearch] = useState('');
  const [wardFilter, setWardFilter] = useState<string>('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(['city-vijayawada', 'dir-central', 'dir-north', 'dir-east', 'dir-south', 'dir-west', 'dir-outer'])
  );

  useEffect(() => {
    if (initialDirection) setDirection(initialDirection);
    else setDirection('all');
  }, [initialDirection]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const audit = useMemo(
    () => buildCoverageAudit(locations, properties),
    [locations, properties]
  );

  const filteredLocalities = useMemo(() => {
    const q = search.trim().toLowerCase();
    return locations.filter((l) => {
      if (!['locality', 'neighbourhood', 'colony', 'layout', 'street'].includes(l.level)) {
        return false;
      }
      if (direction !== 'all' && l.direction !== direction) return false;
      if (wardFilter === 'unmapped' && l.wardRef) return false;
      if (wardFilter !== 'all' && wardFilter !== 'unmapped' && l.wardRef !== wardFilter) {
        return false;
      }
      if (q) {
        const hit =
          l.name.toLowerCase().includes(q) ||
          (l.pinCode || '').includes(q) ||
          (l.wardRef || '').toLowerCase().includes(q) ||
          l.level.includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [locations, direction, wardFilter, search]);

  const openLocality = (loc: VjaLocationNode) => {
    onNavigate({
      page: 'vjaLocality',
      direction: loc.direction,
      slug: loc.slug,
    });
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const tabs: { id: Vja360Tab; label: string; icon: typeof Compass }[] = [
    { id: 'explorer', label: '360° Map & Explorer', icon: Compass },
    { id: 'dashboard', label: 'Coverage & 86-Ward Audit', icon: BarChart3 },
    { id: 'tree', label: 'Location Tree', icon: FolderTree },
    { id: 'register', label: 'Register Property', icon: PlusCircle },
    { id: 'admin', label: 'Admin Import & Review', icon: ShieldCheck },
  ];

  return (
    <div className="bg-[#F4F7FA] min-h-screen pb-16">
      {/* Hero Banner */}
      <section className="bg-gradient-to-b from-[#081D38] to-[#0F3157] text-white py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-sky-200">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="hover:text-white hover:underline"
            >
              Home
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'locations' })}
              className="hover:text-white hover:underline"
            >
              Locations
            </button>
            <span>/</span>
            <span className="text-white font-medium">Vijayawada 360°</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[11px] font-bold tracking-wider uppercase">
                Data-Driven Geographical Coverage System
              </span>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                Vijayawada 360° Location Explorer
              </h1>
              <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed">
                Explore North, South, East, West, Central Vijayawada and Outer Urban
                Growth Corridors with honest VMC 86-Ward tracking, verified PIN codes,
                live Google Map markers, Firestore property listings, and CSV/Excel import.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 shrink-0">
              <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-center">
                <p className="font-display text-2xl font-bold tabular-nums">
                  {audit.totalLocalities}
                </p>
                <p className="text-[11px] text-sky-200">Localities</p>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-center">
                <p className="font-display text-2xl font-bold tabular-nums">
                  {audit.mappedWards.length}/86
                </p>
                <p className="text-[11px] text-sky-200">Wards Mapped</p>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-center">
                <p className="font-display text-2xl font-bold tabular-nums">
                  {audit.totalActiveProperties}
                </p>
                <p className="text-[11px] text-sky-200">Active Listings</p>
              </div>
            </div>
          </div>

          {/* Main Workspace Tabs */}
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
        {/* ==================== TAB 1: EXPLORER & MAP ==================== */}
        {tab === 'explorer' && (
          <>
            {/* 6 Direction Navigation Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {VJA_DIRECTIONS.map((d) => {
                const stat = audit.directionStats.find((s) => s.direction === d.id);
                const active = direction === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      const nextDir = active ? 'all' : d.id;
                      setDirection(nextDir);
                      onNavigate({
                        page: 'vja360',
                        direction: nextDir === 'all' ? undefined : nextDir,
                      });
                    }}
                    className={`text-left rounded-2xl p-5 border transition-all bg-white ${
                      active
                        ? 'border-[#0284C7] ring-2 ring-[#0284C7]/20 shadow-md'
                        : 'border-slate-200 hover:border-[#0284C7] shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                        style={{ backgroundColor: d.color }}
                      >
                        Group {d.code} · {d.shortTitle}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                        {stat?.totalNodes ?? 0} nodes
                      </span>
                    </div>
                    <h2 className="font-display text-base font-bold text-[#0B2545]">
                      {d.title}
                    </h2>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {d.description}
                    </p>
                    <p className="text-[11px] font-semibold text-[#0284C7] mt-3 tabular-nums">
                      {stat?.verified ?? 0} verified · {stat?.pending ?? 0} pending ·{' '}
                      {stat?.properties ?? 0} listings
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Search & Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center gap-3 shadow-xs">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Gunadala, Krishna Lanka, Patamata, 520010, Ward 1..."
                  className="w-full h-10 pl-10 pr-4 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>

              <select
                value={direction}
                onChange={(e) => setDirection(e.target.value as VjaDirection | 'all')}
                className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-medium"
              >
                <option value="all">All 6 Directions</option>
                {VJA_DIRECTIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>

              <select
                value={wardFilter}
                onChange={(e) => setWardFilter(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-medium"
              >
                <option value="all">All Wards</option>
                <option value="Ward 1">Ward 1 (Summary Verified)</option>
                <option value="Ward 2">Ward 2 (Summary Verified)</option>
                <option value="unmapped">Ward Pending Verification</option>
              </select>
            </div>

            {/* Interactive Map */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B2545]">
                    Interactive Vijayawada 360° Map
                  </h2>
                  <p className="text-xs text-slate-500">
                    Click any marker to inspect PIN, ward status, and open its dedicated locality page.
                  </p>
                </div>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  Head Office: {SITE.officeCoordsText}
                </span>
              </div>
              <VijayawadaCityMap
                locations={filteredLocalities}
                properties={properties}
                activeDirection={direction}
                onOpenLocality={openLocality}
              />
            </div>

            {/* Filtered Localities Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[#0B2545] tabular-nums">
                  {filteredLocalities.length} Matched Locations
                </h2>
                <span className="text-xs text-slate-500">
                  Outer corridors marked outside core VMC boundary
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredLocalities.map((loc) => {
                  const childCount = locations.filter((c) => c.parentId === loc.id).length;
                  const propCount = properties.filter(
                    (p) => p.status === 'active' && p.localityId === loc.id
                  ).length;
                  const dirMeta = VJA_DIRECTIONS.find((d) => d.id === loc.direction);
                  return (
                    <a
                      key={loc.id}
                      href={`/locations/vijayawada/${loc.direction}/${loc.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        openLocality(loc);
                      }}
                      className="text-left bg-white rounded-xl border border-slate-200 hover:border-[#0284C7] p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase ${
                              dirMeta?.chipBg ?? 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {dirMeta?.shortTitle}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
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
                            {loc.level} {!loc.insideVmc ? '· Outside VMC' : ''}
                          </p>
                        </div>

                        <p className="text-xs font-mono text-slate-600">
                          PIN: {loc.pinCode || 'Pending'} ·{' '}
                          {loc.wardRef || 'Ward pending'}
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
          </>
        )}

        {/* ==================== TAB 2: COVERAGE DASHBOARD & 86-WARD AUDIT ==================== */}
        {tab === 'dashboard' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Verified Localities', val: `${audit.verifiedLocalities} / ${audit.totalLocalities}` },
                { label: 'Neighbourhoods', val: String(audit.totalNeighbourhoods) },
                { label: 'Colonies', val: String(audit.totalColonies) },
                { label: 'Layouts & Streets', val: String(audit.totalLayouts + audit.totalStreets) },
                { label: 'Active Listings', val: String(audit.totalActiveProperties) },
                { label: 'Pending Verification', val: String(audit.totalPendingVerification) },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"
                >
                  <p className="font-display text-2xl font-bold text-[#0B2545] tabular-nums">
                    {kpi.val}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{kpi.label}</p>
                </div>
              ))}
            </div>

            {/* Direction-Wise Coverage Table */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h2 className="font-display text-lg font-bold text-[#0B2545]">
                Direction-Wise Coverage Statistics (Calculated from Actual Records)
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F4F7FA] text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="p-3">Direction Group</th>
                      <th className="p-3 text-right">Total Nodes</th>
                      <th className="p-3 text-right">Verified</th>
                      <th className="p-3 text-right">Pending Audit</th>
                      <th className="p-3 text-right">Colonies / Layouts / Streets</th>
                      <th className="p-3 text-right">Active Properties</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {audit.directionStats.map((row) => (
                      <tr key={row.direction} className="hover:bg-slate-50">
                        <td className="p-3 font-semibold text-[#0B2545]">{row.title}</td>
                        <td className="p-3 text-right font-mono">{row.totalNodes}</td>
                        <td className="p-3 text-right font-mono text-emerald-700 font-semibold">
                          {row.verified}
                        </td>
                        <td className="p-3 text-right font-mono text-amber-700">
                          {row.pending}
                        </td>
                        <td className="p-3 text-right font-mono">
                          {row.coloniesLayoutsStreets}
                        </td>
                        <td className="p-3 text-right font-mono">{row.properties}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Missing Data Audit Report */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  title: 'Unmapped VMC Wards (of 86)',
                  count: audit.unmappedWards.length,
                  note: 'Wards 3–86 require import of official VMC 86-Ward Gazette PDF.',
                },
                {
                  title: 'VMC Localities Without Ward',
                  count: audit.localitiesWithoutWard.length,
                  note: 'Core localities awaiting official ward boundary confirmation.',
                },
                {
                  title: 'Records Without PIN Code',
                  count: audit.recordsWithoutPin.length,
                  note: 'Cross-check against NTR District India Post directory.',
                },
                {
                  title: 'Records Without GPS Coords',
                  count: audit.recordsWithoutGps.length,
                  note: 'Sub-localities/colonies pending exact rooftop/street pin coordinates.',
                },
                {
                  title: 'Localities Without Listings',
                  count: audit.localitiesWithoutProperties.length,
                  note: 'Active localities ready for agent property assignment.',
                },
                {
                  title: 'Outside VMC Boundary',
                  count: audit.outsideVmcLocations.length,
                  note: 'Growth corridor towns kept separate from core VMC wards.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="bg-white rounded-xl border border-slate-200 p-5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0B2545]">{card.title}</span>
                    <span className="inline-flex items-center gap-1 font-mono text-sm font-bold text-amber-700 tabular-nums">
                      <AlertCircle className="w-4 h-4" />
                      {card.count}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{card.note}</p>
                </div>
              ))}
            </div>

            {/* 86-Ward VMC Gazette Reference Grid */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B2545]">
                    VMC 86-Ward Gazette Mapping Status
                  </h2>
                  <p className="text-xs text-slate-500">
                    Green = boundary summary verified from official VMC reference. Amber = pending full gazette PDF import (never fabricated).
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-[#0284C7] tabular-nums">
                  {audit.mappedWards.length} mapped · {audit.unmappedWards.length} pending
                </span>
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-12 lg:grid-cols-[repeat(15,minmax(0,1fr))] gap-1.5">
                {Array.from({ length: 86 }, (_, i) => i + 1).map((num) => {
                  const mapped = audit.mappedWards.some((w) => w.wardNumber === num);
                  return (
                    <div
                      key={num}
                      title={
                        mapped
                          ? `Ward ${num}: Summary mapped`
                          : `Ward ${num}: Pending official VMC gazette import`
                      }
                      className={`h-8 rounded-md text-xs font-mono font-semibold flex items-center justify-center border ${
                        mapped
                          ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                          : 'bg-amber-50 border-amber-200 text-amber-700'
                      }`}
                    >
                      {num}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: COMPLETE LOCATION TREE ==================== */}
        {tab === 'tree' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0B2545]">
                Hierarchical Vijayawada Location Tree
              </h2>
              <p className="text-xs text-slate-500">
                State → District → City → Direction → Locality → Neighbourhood → Colony → Layout → Street
              </p>
            </div>
            <LocationTreeBranch
              parentId="state-ap"
              nodes={locations}
              expanded={expandedIds}
              onToggle={toggleExpand}
              onOpen={openLocality}
              depth={0}
            />
          </div>
        )}

        {/* ==================== TAB 4 & 5: REGISTER & ADMIN ==================== */}
        {(tab === 'register' || tab === 'admin') && (
          <VijayawadaAdminView
            mode={tab}
            locations={locations}
            properties={properties}
            onDataChanged={reload}
          />
        )}
      </div>
    </div>
  );
}

function LocationTreeBranch({
  parentId,
  nodes,
  expanded,
  onToggle,
  onOpen,
  depth,
}: {
  parentId: string;
  nodes: VjaLocationNode[];
  expanded: Set<string>;
  onToggle: (id: string) => void;
  onOpen: (loc: VjaLocationNode) => void;
  depth: number;
}) {
  const children = nodes.filter((n) => n.parentId === parentId);
  if (children.length === 0) return null;
  return (
    <ul className={`space-y-1.5 ${depth > 0 ? 'pl-5 border-l border-slate-200 ml-2.5 mt-1.5' : ''}`}>
      {children.map((child) => {
        const hasKids = nodes.some((n) => n.parentId === child.id);
        const isOpen = expanded.has(child.id);
        const clickable = ['locality', 'neighbourhood', 'colony', 'layout', 'street'].includes(
          child.level
        );
        return (
          <li key={child.id}>
            <div className="flex items-center gap-2 py-1 text-sm">
              {hasKids ? (
                <button
                  type="button"
                  onClick={() => onToggle(child.id)}
                  className="w-5 h-5 rounded hover:bg-slate-100 inline-flex items-center justify-center text-slate-500"
                >
                  <ChevronRight
                    className={`w-3.5 h-3.5 transition-transform ${
                      isOpen ? 'rotate-90' : ''
                    }`}
                  />
                </button>
              ) : (
                <span className="w-5 h-5 inline-flex items-center justify-center text-slate-300">
                  •
                </span>
              )}
              {clickable ? (
                <button
                  type="button"
                  onClick={() => onOpen(child)}
                  className="font-semibold text-[#0B2545] hover:text-[#0284C7] text-left"
                >
                  {child.name}
                </button>
              ) : (
                <span className="font-bold text-[#0B2545]">{child.name}</span>
              )}
              <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 font-semibold">
                {child.level}
              </span>
              {child.pinCode && (
                <span className="text-[11px] font-mono text-slate-500">
                  {child.pinCode}
                </span>
              )}
              {child.wardRef && (
                <span className="text-[11px] font-semibold text-emerald-700">
                  {child.wardRef}
                </span>
              )}
            </div>
            {hasKids && isOpen && (
              <LocationTreeBranch
                parentId={child.id}
                nodes={nodes}
                expanded={expanded}
                onToggle={onToggle}
                onOpen={onOpen}
                depth={depth + 1}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* =========================================================
   DEDICATED LOCALITY PAGE (/locations/vijayawada/<dir>/<slug>)
   ========================================================= */
export function VijayawadaLocalityView({
  direction,
  slug,
  onNavigate,
}: {
  direction: VjaDirection;
  slug: string;
  onNavigate: (n: RouteView) => void;
}) {
  const { locations, properties } = useMergedVjaData();
  const loc =
    locations.find((l) => l.slug === slug && l.direction === direction) ??
    locations.find((l) => l.slug === slug) ??
    locations.find((l) => l.id === 'central-one-town')!;

  const dirMeta = VJA_DIRECTIONS.find((d) => d.id === loc.direction)!;
  const subAreas = locations.filter((l) => l.parentId === loc.id);
  const nearby = locations
    .filter(
      (l) =>
        l.level === 'locality' && l.direction === loc.direction && l.id !== loc.id
    )
    .slice(0, 12);

  // Property filters
  const [catFilter, setCatFilter] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [minArea, setMinArea] = useState('');

  const matchingProps = useMemo(() => {
    return properties.filter((p) => {
      if (p.status !== 'active') return false;
      if (p.localityId !== loc.id && p.localityName.toLowerCase() !== loc.name.toLowerCase()) {
        return false;
      }
      if (catFilter !== 'all' && p.category !== catFilter) return false;
      if (maxPrice && p.priceValue > Number(maxPrice)) return false;
      if (minArea && p.areaSize < Number(minArea)) return false;
      return true;
    });
  }, [properties, loc, catFilter, maxPrice, minArea]);

  // Enquiry Form State
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqInterest, setEnqInterest] = useState('Open Plots');
  const [enqMsg, setEnqMsg] = useState('');
  const [enqStatus, setEnqStatus] = useState<'idle' | 'saving' | 'sent' | 'error'>('idle');

  const submitEnquiry = async (e: FormEvent) => {
    e.preventDefault();
    setEnqStatus('saving');
    try {
      await addDoc(collection(db, 'enquiries'), {
        name: enqName.trim().slice(0, 80),
        phone: enqPhone.trim().slice(0, 20),
        localityId: loc.id,
        localityName: loc.name,
        direction: loc.direction,
        interest: enqInterest,
        message: enqMsg.trim().slice(0, 600),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setEnqStatus('sent');
      setEnqName('');
      setEnqPhone('');
      setEnqMsg('');
    } catch (err) {
      setEnqStatus('error');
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
              onClick={() => onNavigate({ page: 'vja360' })}
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Vijayawada 360°
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'vja360', direction: loc.direction })}
              className="hover:text-white"
            >
              {dirMeta.title}
            </button>
            <span>/</span>
            <span className="text-white font-semibold">{loc.name}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="px-3 py-1 rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: dirMeta.color }}
            >
              {dirMeta.title}
            </span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                loc.verificationStatus === 'verified'
                  ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200'
                  : 'bg-amber-500/20 border border-amber-400/40 text-amber-200'
              }`}
            >
              {loc.verificationStatus === 'verified'
                ? 'Source Verified'
                : 'Pending Gazette Verification'}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold">
              {loc.insideVmc ? 'Inside VMC Reference' : 'Surrounding Growth Market'}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold">
            Real Estate in {loc.name}, Vijayawada
          </h1>
          <p className="text-sm sm:text-base text-slate-200/90 max-w-3xl leading-relaxed">
            {loc.summary}
          </p>

          <div className="flex flex-wrap gap-4 text-xs font-mono text-sky-200 pt-1">
            <span>PIN: {loc.pinCode || 'Pending Verification'}</span>
            <span>Ward: {loc.wardRef || 'Pending Gazette Audit'}</span>
            <span>
              GPS:{' '}
              {loc.lat !== undefined && loc.lng !== undefined
                ? `${loc.lat}, ${loc.lng}`
                : 'Pending'}
            </span>
            <span>Level: {loc.level.toUpperCase()}</span>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-8">
          {/* Verification Source Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-3">
            <CheckCircle2
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                loc.verificationStatus === 'verified'
                  ? 'text-emerald-600'
                  : 'text-amber-600'
              }`}
            />
            <div className="text-sm">
              <p className="font-semibold text-[#0B2545]">Verification Source</p>
              <p className="text-slate-600 text-xs mt-0.5">{loc.verificationSource}</p>
            </div>
          </div>

          {/* Live Map */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#0B2545] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#0284C7]" />
              {loc.name} Interactive Location Map
            </h2>
            <VijayawadaCityMap
              locations={locations.filter((l) => l.direction === loc.direction)}
              properties={properties}
              activeDirection={loc.direction}
              focusLocation={loc}
              heightClass="h-[340px]"
              onOpenLocality={(next) =>
                onNavigate({
                  page: 'vjaLocality',
                  direction: next.direction,
                  slug: next.slug,
                })
              }
            />
          </div>

          {/* Verified Child Colonies / Neighbourhoods / Layouts / Streets */}
          {subAreas.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-[#0B2545]">
                Colonies, Neighbourhoods, Layouts &amp; Streets in {loc.name} ({subAreas.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {subAreas.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() =>
                      onNavigate({
                        page: 'vjaLocality',
                        direction: child.direction,
                        slug: child.slug,
                      })
                    }
                    className="text-left p-4 rounded-xl border border-slate-200 hover:border-[#0284C7] transition-colors"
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

          {/* Available Properties with Category / Price / Size Filters */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[#0B2545] flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#0284C7]" />
                Properties in {loc.name} ({matchingProps.length})
              </h2>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'vja360', tab: 'register' })}
                className="text-xs font-semibold text-[#0284C7] hover:underline"
              >
                + Register Property Here
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium"
              >
                <option value="all">All Categories</option>
                {['Open Plots', 'Gated Villas', 'Apartments', 'Commercial', 'Duplex Homes', 'Farmland'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max price (INR)"
                className="h-9 px-3 rounded-lg border border-slate-300 text-xs"
              />
              <input
                type="number"
                value={minArea}
                onChange={(e) => setMinArea(e.target.value)}
                placeholder="Min size (sq.ft / sq.yds)"
                className="h-9 px-3 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            {matchingProps.length === 0 ? (
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-6 text-center space-y-2">
                <p className="text-sm font-semibold text-[#0B2545]">
                  No active Firestore listings registered specifically in {loc.name} yet.
                </p>
                <p className="text-xs text-slate-500">
                  Contact our Vijayawada desk for off-market options or register a verified listing in this locality.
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
                      {[p.colony, p.layout, p.street].filter(Boolean).join(', ') ||
                        p.localityName}
                    </p>
                    <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-200">
                      Advisor: {p.agentName} · {p.agentPhone}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Nearby Locations */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#0B2545]">
              Nearby in {dirMeta.title}
            </h2>
            <div className="flex flex-wrap gap-2">
              {nearby.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() =>
                    onNavigate({
                      page: 'vjaLocality',
                      direction: n.direction,
                      slug: n.slug,
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#F4F7FA] hover:bg-[#0284C7] hover:text-white text-xs font-semibold text-slate-700 border border-slate-200 transition-colors"
                >
                  {n.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar: Assigned Advisor & Firestore Enquiry Form */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#0B2545] text-white rounded-2xl p-6 space-y-4 shadow-md">
            <p className="text-[11px] uppercase tracking-wider font-bold text-sky-300">
              Assigned Local Desk
            </p>
            <h3 className="font-display text-xl font-bold">
              Ajarealventures Vijayawada HQ
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Guided site visits, link document verification, and home loan coordination for{' '}
              {loc.name} and surrounding {dirMeta.shortTitle} pockets.
            </p>
            <div className="space-y-2 pt-1">
              <a
                href={SITE.phoneHref}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold tabular-nums"
              >
                <Phone className="w-4 h-4" />
                {SITE.phoneDisplay}
              </a>
              <a
                href={waLink(
                  `Hello Ajarealventures, I am looking for verified properties in ${loc.name} (${dirMeta.title}, Vijayawada).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp for {loc.name}
              </a>
            </div>
          </div>

          <form
            onSubmit={(e) => void submitEnquiry(e)}
            className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm"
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
              placeholder="Phone / WhatsApp Number *"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
            />
            <select
              value={enqInterest}
              onChange={(e) => setEnqInterest(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
            >
              {['Open Plots', 'Gated Villas', 'Apartments', 'Commercial', 'Duplex Homes', 'Farmland'].map(
                (c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                )
              )}
            </select>
            <textarea
              rows={3}
              value={enqMsg}
              onChange={(e) => setEnqMsg(e.target.value)}
              placeholder="Budget, preferred colony or visit timing..."
              className="w-full p-3 rounded-lg border border-slate-300 text-sm"
            />
            <button
              type="submit"
              disabled={enqStatus === 'saving'}
              className="w-full py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#0284C7] text-white text-sm font-semibold transition-colors"
            >
              {enqStatus === 'saving' ? 'Sending...' : 'Request Free Site Visit'}
            </button>
            {enqStatus === 'sent' && (
              <p className="text-xs text-emerald-700 font-semibold">
                Enquiry saved! Our Vijayawada desk will contact you shortly.
              </p>
            )}
            {enqStatus === 'error' && (
              <p className="text-xs text-red-700 font-semibold">
                Could not submit enquiry. Please call or WhatsApp {SITE.phoneDisplay}.
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
