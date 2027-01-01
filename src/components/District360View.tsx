import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
} from '@vis.gl/react-google-maps';
import { MapErrorBoundary } from './MapErrorBoundary';
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Download,
  ExternalLink,
  Landmark,
  Layers,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Phone,
  PlusCircle,
  Search,
  ShieldCheck,
  Trees,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import * as XLSX from 'xlsx';
import {
  DISTRICTS_360,
  getDistrictAudit,
  getDistrictConfig,
  type DistrictConfig,
  type DistrictEntityType,
  type DistrictMandalRecord,
  type DistrictUlbRecord,
  type DistrictVerificationStatus,
  type UlbCategory,
} from '../data/districts360';
import { SITE, waLink } from '../data/directory';
import { db } from '../lib/firebase';
import { useFirebase } from './FirebaseProvider';
import type { RouteView } from './PortalHeader';

export type DistrictTab = 'overview' | 'ulbs' | 'map' | 'register' | 'audit' | 'admin';

interface District360ViewProps {
  districtSlug: string;
  initialTab?: DistrictTab;
  onNavigate: (next: RouteView) => void;
}

interface DistrictPropertyRow {
  id: string;
  title: string;
  category: string;
  priceLabel: string;
  areaSize: number;
  areaUnit: string;
  district?: string;
  revenueDivision?: string;
  mandal?: string;
  gramPanchayat?: string;
  revenueVillage?: string;
  wardRef?: string;
  localityName: string;
  pinCode?: string;
  agentName: string;
  agentPhone: string;
  status: 'pending' | 'active' | 'sold' | 'archived';
}

interface DistrictEnquiryRow {
  id: string;
  name: string;
  phone: string;
  city?: string;
  localityName: string;
  interest?: string;
  message?: string;
  status: 'new' | 'contacted' | 'closed';
}

const PROPERTY_CATEGORIES = [
  'Open Plots',
  'Gated Villas',
  'Apartments',
  'Duplex Homes',
  'Commercial',
  'Farmland',
  'Agricultural Land',
  'Rental Properties',
] as const;

function statusBadgeCls(status: DistrictVerificationStatus): string {
  switch (status) {
    case 'VERIFIED':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'IMPLEMENTED':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'NEEDS_REVIEW':
      return 'bg-amber-50 text-amber-800 border-amber-300';
    case 'PENDING_VERIFICATION':
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

function statusLabel(status: DistrictVerificationStatus): string {
  switch (status) {
    case 'VERIFIED':
      return 'Verified';
    case 'IMPLEMENTED':
      return 'Implemented';
    case 'NEEDS_REVIEW':
      return 'Needs Review';
    case 'PENDING_VERIFICATION':
    default:
      return 'Pending Check';
  }
}

function ulbCategoryLabel(cat: UlbCategory): string {
  switch (cat) {
    case 'municipal_corporation':
      return 'Municipal Corporation';
    case 'municipality':
      return 'Municipality';
    case 'nagar_panchayat':
      return 'Nagar Panchayat';
  }
}

function ulbCategoryBadgeCls(cat: UlbCategory): string {
  switch (cat) {
    case 'municipal_corporation':
      return 'bg-[#0B2545] text-white';
    case 'municipality':
      return 'bg-[#0284C7] text-white';
    case 'nagar_panchayat':
      return 'bg-teal-700 text-white';
  }
}

function toSafeSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function resolveLinkedRoute(
  linked:
    | { type: 'vja360' }
    | { type: 'guntur360' }
    | { type: 'mtmc360' }
    | { type: 'regional360'; citySlug: string }
): RouteView {
  if (linked.type === 'vja360') return { page: 'vja360' };
  if (linked.type === 'guntur360') return { page: 'guntur360' };
  if (linked.type === 'mtmc360') return { page: 'mtmc360' };
  return { page: 'regional360', citySlug: linked.citySlug };
}

function formatInrLabel(val: number): string {
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`;
  return `₹${val.toLocaleString('en-IN')}`;
}

export function District360View({
  districtSlug,
  initialTab,
  onNavigate,
}: District360ViewProps) {
  const district: DistrictConfig | undefined = getDistrictConfig(districtSlug);
  const { user, isAdmin, signInWithGoogle, signOut } = useFirebase();

  const [tab, setTab] = useState<DistrictTab>(initialTab ?? 'overview');
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [classFilter, setClassFilter] = useState<'all' | DistrictEntityType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Map selection state (no JS Map() used in this file)
  const [selectedUlbPin, setSelectedUlbPin] = useState<DistrictUlbRecord | null>(null);
  const [hqSelected, setHqSelected] = useState(false);
  const [mapReady, setMapReady] = useState(false);

  // Firestore data scoped to district
  const [properties, setProperties] = useState<DistrictPropertyRow[]>([]);
  const [enquiries, setEnquiries] = useState<DistrictEnquiryRow[]>([]);
  const [loadingProps, setLoadingProps] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  // Register property form state
  const [regDivision, setRegDivision] = useState('');
  const [regMandal, setRegMandal] = useState('');
  const [regEntityType, setRegEntityType] = useState<DistrictEntityType>('rural_mandal');
  const [regTitle, setRegTitle] = useState('');
  const [regCategory, setRegCategory] = useState<(typeof PROPERTY_CATEGORIES)[number]>('Open Plots');
  const [regPrice, setRegPrice] = useState('');
  const [regArea, setRegArea] = useState('');
  const [regAreaUnit, setRegAreaUnit] = useState<'sq.yds' | 'sq.ft' | 'acres'>('sq.yds');
  const [regWardRef, setRegWardRef] = useState('');
  const [regGramPanchayat, setRegGramPanchayat] = useState('');
  const [regRevenueVillage, setRegRevenueVillage] = useState('');
  const [regLocalityName, setRegLocalityName] = useState('');
  const [regPinCode, setRegPinCode] = useState('');
  const [regAgentName, setRegAgentName] = useState('');
  const [regAgentPhone, setRegAgentPhone] = useState(SITE.phoneDisplay);
  const [regDescription, setRegDescription] = useState('');
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [regFeedback, setRegFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Reset filters when switching district
  useEffect(() => {
    setSelectedDivision('all');
    setClassFilter('all');
    setSearchQuery('');
    setSelectedUlbPin(null);
    setHqSelected(false);
    setRegFeedback(null);
    if (district && district.divisions.length > 0) {
      const firstDiv = district.divisions[0];
      setRegDivision(firstDiv.slug);
      const firstMandal = district.mandals.find((m) => m.divisionSlug === firstDiv.slug);
      if (firstMandal) {
        setRegMandal(firstMandal.name);
        setRegEntityType(firstMandal.classification);
      }
    }
  }, [districtSlug, district]);

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  const reloadData = useCallback(() => setRefreshTick((t) => t + 1), []);

  useEffect(() => {
    if (!district) return;
    let alive = true;
    const loadProps = async () => {
      setLoadingProps(true);
      try {
        const baseName = district.name.replace(/\s+District$/i, '').trim();
        const distQueries = [
          district.name,
          baseName,
          district.shortName,
        ];
        const uniqueDistNames = Array.from(new Set(distQueries));
        const collected: DistrictPropertyRow[] = [];
        const seenIds: Record<string, boolean> = {};

        for (const dName of uniqueDistNames) {
          const qRef = isAdmin
            ? query(collection(db, 'properties'), where('district', '==', dName), limit(150))
            : query(
                collection(db, 'properties'),
                where('district', '==', dName),
                where('status', '==', 'active'),
                limit(150)
              );
          const snap = await getDocs(qRef);
          snap.docs.forEach((docSnap) => {
            if (seenIds[docSnap.id]) return;
            seenIds[docSnap.id] = true;
            collected.push({
              id: docSnap.id,
              ...(docSnap.data() as Omit<DistrictPropertyRow, 'id'>),
            });
          });
        }
        if (alive) setProperties(collected);
      } catch (err) {
        console.warn(`District properties fetch skipped (${district.slug}):`, err);
        if (alive) setProperties([]);
      } finally {
        if (alive) setLoadingProps(false);
      }
    };

    loadProps();
    return () => {
      alive = false;
    };
  }, [district, isAdmin, refreshTick]);

  useEffect(() => {
    if (!district || !isAdmin || tab !== 'admin') return;
    let alive = true;
    const loadEnquiries = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'enquiries'), limit(120)));
        const base = district.name.replace(/\s+District$/i, '').toLowerCase();
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<DistrictEnquiryRow, 'id'>) }))
          .filter((e) => {
            const hay = `${e.city ?? ''} ${e.localityName ?? ''} ${e.message ?? ''}`.toLowerCase();
            return hay.includes(base) || hay.includes(district.hq.toLowerCase());
          });
        if (alive) setEnquiries(rows);
      } catch (err) {
        console.warn('District enquiries fetch skipped:', err);
        if (alive) setEnquiries([]);
      }
    };
    loadEnquiries();
    return () => {
      alive = false;
    };
  }, [district, isAdmin, tab, refreshTick]);

  const audit = useMemo(() => (district ? getDistrictAudit(district) : null), [district]);

  const filteredMandals = useMemo(() => {
    if (!district) return [];
    const q = searchQuery.trim().toLowerCase();
    return district.mandals.filter((m) => {
      if (selectedDivision !== 'all' && m.divisionSlug !== selectedDivision) return false;
      if (classFilter !== 'all' && m.classification !== classFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.divisionName.toLowerCase().includes(q) ||
        (m.ulbName ?? '').toLowerCase().includes(q) ||
        (m.note ?? '').toLowerCase().includes(q)
      );
    });
  }, [district, selectedDivision, classFilter, searchQuery]);

  const regMandalsForDiv = useMemo(() => {
    if (!district) return [];
    return district.mandals.filter((m) => m.divisionSlug === regDivision);
  }, [district, regDivision]);

  const ulbsByCategory = useMemo(() => {
    if (!district) {
      return {
        municipal_corporation: [] as DistrictUlbRecord[],
        municipality: [] as DistrictUlbRecord[],
        nagar_panchayat: [] as DistrictUlbRecord[],
      };
    }
    return {
      municipal_corporation: district.ulbs.filter(
        (u) => u.category === 'municipal_corporation'
      ),
      municipality: district.ulbs.filter((u) => u.category === 'municipality'),
      nagar_panchayat: district.ulbs.filter((u) => u.category === 'nagar_panchayat'),
    };
  }, [district]);

  const propertyStats = useMemo(() => {
    let active = 0;
    let pending = 0;
    let sold = 0;
    let archived = 0;
    properties.forEach((p) => {
      if (p.status === 'active') active += 1;
      else if (p.status === 'pending') pending += 1;
      else if (p.status === 'sold') sold += 1;
      else if (p.status === 'archived') archived += 1;
    });
    return { total: properties.length, active, pending, sold, archived };
  }, [properties]);

  const mappableUlbs = useMemo(() => {
    if (!district) return [];
    return district.ulbs.filter((u) => u.coords !== undefined);
  }, [district]);

  if (!district || !audit) {
    return (
      <section className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#0B2545]">
          District Command Centre Not Found
        </h1>
        <p className="text-sm text-slate-600">
          Select one of the {DISTRICTS_360.length} Andhra Pradesh District 360° Command Centres below.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {DISTRICTS_360.map((d) => (
            <button
              key={d.slug}
              type="button"
              onClick={() => onNavigate({ page: 'district360', districtSlug: d.slug })}
              className="px-4 py-2 rounded-full bg-[#0B2545] hover:bg-[#0284C7] text-white text-xs font-semibold transition-colors"
            >
              {d.name}
            </button>
          ))}
        </div>
      </section>
    );
  }

  const handleDivisionChange = (divSlug: string) => {
    setRegDivision(divSlug);
    const matching = district.mandals.filter((m) => m.divisionSlug === divSlug);
    if (matching.length > 0) {
      setRegMandal(matching[0].name);
      setRegEntityType(matching[0].classification);
    } else {
      setRegMandal('');
    }
  };

  const handleMandalChange = (mandalName: string) => {
    setRegMandal(mandalName);
    const found = district.mandals.find((m) => m.name === mandalName);
    if (found) {
      setRegEntityType(found.classification);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setRegFeedback(null);

    if (!user) {
      setRegFeedback({
        type: 'error',
        message: 'Please sign in with Google first to submit a property listing.',
      });
      return;
    }

    const priceNum = Number(regPrice);
    const areaNum = Number(regArea);
    if (regTitle.trim().length < 4) {
      setRegFeedback({ type: 'error', message: 'Title must be at least 4 characters.' });
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setRegFeedback({ type: 'error', message: 'Enter a valid price in INR.' });
      return;
    }
    if (!Number.isFinite(areaNum) || areaNum <= 0) {
      setRegFeedback({ type: 'error', message: 'Enter a valid property area size.' });
      return;
    }
    if (regPinCode.trim() && !/^[1-9][0-9]{5}$/.test(regPinCode.trim())) {
      setRegFeedback({
        type: 'error',
        message: 'PIN Code must be a valid 6-digit Indian PIN or left blank.',
      });
      return;
    }
    if (regLocalityName.trim().length < 2) {
      setRegFeedback({
        type: 'error',
        message: 'Enter a valid locality, colony, or village display name.',
      });
      return;
    }
    if (regEntityType === 'urban_mixed' && !regWardRef.trim()) {
      setRegFeedback({
        type: 'error',
        message: 'Enter Municipal Ward reference for urban listings.',
      });
      return;
    }
    if (
      regEntityType === 'rural_mandal' &&
      !regRevenueVillage.trim() &&
      !regGramPanchayat.trim()
    ) {
      setRegFeedback({
        type: 'error',
        message: 'Enter Revenue Village or Gram Panchayat for rural listings.',
      });
      return;
    }

    const divObj = district.divisions.find((d) => d.slug === regDivision);
    const locId = `${district.slug}_${toSafeSlug(regMandal || 'hq')}_${toSafeSlug(regLocalityName)}`.slice(0, 96);
    const corporationClass =
      regEntityType === 'urban_mixed' ? 'DISTRICT_URBAN_CORE' : 'DISTRICT_RURAL_MARKET';
    const selectedMandalObj = district.mandals.find((m) => m.name === regMandal);
    const needsReviewFlag = selectedMandalObj?.status === 'NEEDS_REVIEW';

    setRegSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        title: regTitle.trim().slice(0, 160),
        category: regCategory,
        priceValue: priceNum,
        priceLabel: formatInrLabel(priceNum),
        areaSize: areaNum,
        areaUnit: regAreaUnit,
        state: district.state,
        district: district.name,
        revenueDivision: (divObj?.name ?? '').slice(0, 80),
        mandal: regMandal.slice(0, 80),
        city: (regMandal || district.hq).slice(0, 60),
        citySlug: district.slug,
        corporation: (selectedMandalObj?.ulbName || district.name).slice(0, 100),
        corporationClass,
        direction: regEntityType === 'urban_mixed' ? 'central' : 'growth_corridors',
        localityId: locId,
        localityName: regLocalityName.trim().slice(0, 120),
        agentName: (regAgentName.trim() || user.displayName || 'AJA Agent').slice(0, 80),
        agentPhone: (regAgentPhone.trim() || SITE.phoneDisplay).slice(0, 20),
        status: isAdmin ? 'active' : 'pending',
        coordinateStatus: 'PENDING_GIS_VERIFICATION',
        locationReviewFlag: needsReviewFlag,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (regPinCode.trim()) payload.pinCode = regPinCode.trim();
      if (regDescription.trim()) payload.description = regDescription.trim().slice(0, 1000);
      if (regEntityType === 'urban_mixed' && regWardRef.trim()) {
        payload.wardRef = regWardRef.trim().slice(0, 40);
      }
      if (regEntityType === 'rural_mandal') {
        if (regGramPanchayat.trim()) payload.gramPanchayat = regGramPanchayat.trim().slice(0, 80);
        if (regRevenueVillage.trim()) payload.revenueVillage = regRevenueVillage.trim().slice(0, 80);
      }

      await addDoc(collection(db, 'properties'), payload);
      setRegFeedback({
        type: 'success',
        message: isAdmin
          ? 'Property published as active in Firestore.'
          : 'Property submitted for admin review (status: pending).',
      });
      setRegTitle('');
      setRegPrice('');
      setRegArea('');
      setRegWardRef('');
      setRegGramPanchayat('');
      setRegRevenueVillage('');
      setRegLocalityName('');
      setRegPinCode('');
      setRegDescription('');
      reloadData();
    } catch (err) {
      setRegFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save property listing.',
      });
    } finally {
      setRegSubmitting(false);
    }
  };

  const handlePropertyStatus = async (
    propId: string,
    nextStatus: 'active' | 'pending' | 'sold' | 'archived'
  ) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'properties', propId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      reloadData();
    } catch (err) {
      console.error('Status update failed:', err);
    }
  };

  const handleEnquiryStatus = async (
    enqId: string,
    nextStatus: 'new' | 'contacted' | 'closed'
  ) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'enquiries', enqId), {
        status: nextStatus,
      });
      reloadData();
    } catch (err) {
      console.error('Enquiry update failed:', err);
    }
  };

  const handleExportWorkbook = () => {
    const wb = XLSX.utils.book_new();
    const mandalRows = district.mandals.map((m) => ({
      District: district.name,
      RevenueDivision: m.divisionName,
      Mandal: m.name,
      Classification: m.classification === 'urban_mixed' ? 'Urban / Mixed' : 'Rural Mandal',
      ULB: m.ulbName ?? '',
      ExpectedWards: m.expectedWards ?? '',
      Status: m.status,
      Notes: m.note ?? '',
    }));
    const ulbRows = district.ulbs.map((u) => ({
      District: district.name,
      ULBName: u.name,
      Category: ulbCategoryLabel(u.category),
      Division: u.divisionName,
      Mandal: u.mandalName,
      ExpectedWards: u.expectedWards ?? '',
      LGDNote: u.lgdNote ?? '',
      GazetteRef: u.gazetteRef ?? '',
      Status: u.status,
      Notes: u.note ?? '',
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(mandalRows), 'Mandals');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(ulbRows), 'ULBs');
    XLSX.writeFile(wb, `AJA_${district.slug}_district_360_audit.xlsx`);
  };

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  return (
    <div className="bg-[#F4F7FA] min-h-screen pb-16">
      {/* Sticky District Switcher Strip */}
      <div className="bg-[#0B1628] text-slate-200 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                {DISTRICTS_360.length} AP District Command Centres:
              </span>
              <select
                aria-label="Jump to Andhra Pradesh District"
                value={district.slug}
                onChange={(e) =>
                  onNavigate({ page: 'district360', districtSlug: e.target.value })
                }
                className="bg-white/10 hover:bg-white/15 text-white border border-white/20 rounded-md px-2.5 py-1 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
              >
                {DISTRICTS_360.map((d) => (
                  <option
                    key={d.slug}
                    value={d.slug}
                    className="bg-[#0B1628] text-white"
                  >
                    {d.shortName} — {d.mandals.length}M ({d.divisions.length} Div)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'vja360' })}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-sky-200 font-medium"
              >
                VJA 360°
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'mtmc360' })}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-amber-200 font-medium"
              >
                MTMC 360°
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'guntur360' })}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-emerald-200 font-medium"
              >
                Guntur 360°
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {DISTRICTS_360.map((d) => {
              const active = d.slug === district.slug;
              return (
                <button
                  key={d.slug}
                  type="button"
                  onClick={() => onNavigate({ page: 'district360', districtSlug: d.slug })}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {d.shortName} ({d.mandals.length}M)
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <section className="bg-gradient-to-br from-[#0B2545] via-[#0B1F3A] to-[#083344] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="px-2.5 py-1 rounded bg-white/15 text-[#38BDF8] font-mono">
                  {district.code}
                </span>
                <span className="px-2.5 py-1 rounded bg-white/10 text-slate-100">
                  {district.state} · HQ: {district.hq}
                </span>
                {audit.needsReviewMandals > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/20 text-amber-200 border border-amber-400/30">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {audit.needsReviewMandals} Reconciling / Needs Review
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
                {district.name} — 360° Geographic Command Centre
              </h1>
              <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed">
                {district.summary}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <a
                href={waLink(
                  `Hello ${SITE.brand}, I would like property guidance in ${district.name}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Desk
              </a>
              <a
                href={SITE.phoneHref}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold border border-white/20 transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4" />
                {SITE.phoneDisplay}
              </a>
            </div>
          </div>

          {/* Top KPI Strip */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="rounded-xl bg-white/10 border border-white/10 px-4 py-3">
              <p className="text-[11px] font-semibold text-sky-200 uppercase">Revenue Divs</p>
              <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
                {audit.divisionCount}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/10 px-4 py-3">
              <p className="text-[11px] font-semibold text-sky-200 uppercase">Mandals</p>
              <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
                {audit.mandalCount}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/10 px-4 py-3">
              <p className="text-[11px] font-semibold text-sky-200 uppercase">Tracked ULBs</p>
              <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
                {audit.ulbCount}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/10 px-4 py-3">
              <p className="text-[11px] font-semibold text-sky-200 uppercase">Baseline Wards</p>
              <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
                {audit.totalBaselineWards}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/10 px-4 py-3">
              <p className="text-[11px] font-semibold text-sky-200 uppercase">Linked 360° Hubs</p>
              <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
                {audit.linkedHubs}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/10 px-4 py-3">
              <p className="text-[11px] font-semibold text-sky-200 uppercase">Live Listings</p>
              <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
                {propertyStats.active}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-[92px] sm:top-[108px] z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto">
          {(
            [
              { id: 'overview', label: `Overview (${audit.mandalCount} Mandals)`, Icon: Layers },
              { id: 'ulbs', label: `Statutory ULBs (${audit.ulbCount})`, Icon: Landmark },
              { id: 'map', label: 'Map Centroids', Icon: MapIcon },
              { id: 'register', label: 'Register Property', Icon: PlusCircle },
              { id: 'audit', label: 'Coverage Audit', Icon: BarChart3 },
              { id: 'admin', label: 'Admin Desk', Icon: ShieldCheck },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-2 px-4 py-3.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-[#0284C7] text-[#0284C7]'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Restructuring / Honest Verification Notice */}
        <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-950 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <span className="font-bold">Administrative &amp; Verification Note: </span>
            {district.restructuringNote}
          </p>
        </div>

        {/* Special Governance / Scheduled Agency Legal-Review Banner */}
        {district.specialGovernanceNote && (
          <div className="mb-6 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-950 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <span className="font-bold">Special Governance / Legal Review Notice: </span>
              {district.specialGovernanceNote}
            </p>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div className="space-y-6">
            {/* Revenue Division Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedDivision('all')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  selectedDivision === 'all'
                    ? 'bg-[#0B2545] text-white border-[#0B2545]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7]'
                }`}
              >
                All Divisions ({audit.mandalCount})
              </button>
              {district.divisions.map((div) => (
                <button
                  key={div.slug}
                  type="button"
                  onClick={() => setSelectedDivision(div.slug)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    selectedDivision === div.slug
                      ? 'bg-[#0284C7] text-white border-[#0284C7]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7]'
                  }`}
                >
                  {div.name} ({div.mandalCount})
                </button>
              ))}
            </div>

            {/* Filter & Search Toolbar */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search mandals, divisions, or ULBs in ${district.name}...`}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: `All (${audit.mandalCount})` },
                    { id: 'urban_mixed', label: `Urban / Mixed (${audit.urbanMandals})` },
                    { id: 'rural_mandal', label: `Rural Mandals (${audit.ruralMandals})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setClassFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      classFilter === f.id
                        ? 'bg-[#0B2545] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Mandal Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMandals.map((m: DistrictMandalRecord) => (
                <article
                  key={m.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3 hover:border-[#0284C7]/60 hover:shadow-sm transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-medium text-slate-500">
                          {m.divisionName}
                        </p>
                        <h3 className="font-display text-base font-bold text-[#0B2545]">
                          {m.name} Mandal
                        </h3>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border whitespace-nowrap ${statusBadgeCls(
                          m.status
                        )}`}
                      >
                        {statusLabel(m.status)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold ${
                          m.classification === 'urban_mixed'
                            ? 'bg-sky-100 text-sky-900'
                            : 'bg-emerald-50 text-emerald-800'
                        }`}
                      >
                        {m.classification === 'urban_mixed' ? (
                          <Building2 className="w-3 h-3" />
                        ) : (
                          <Trees className="w-3 h-3" />
                        )}
                        {m.classification === 'urban_mixed' ? 'Urban / Mixed' : 'Rural Mandal'}
                      </span>

                      {m.ulbName && (
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-medium">
                          {m.ulbName}
                          {m.expectedWards ? ` · ${m.expectedWards}W` : ''}
                        </span>
                      )}
                    </div>

                    {m.note && (
                      <p className="text-xs text-slate-600 leading-relaxed">{m.note}</p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    {m.linkedRoute ? (
                      <button
                        type="button"
                        onClick={() => onNavigate(resolveLinkedRoute(m.linkedRoute!))}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:text-[#0369A1]"
                      >
                        Open Full 360° Hub
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setRegDivision(m.divisionSlug);
                          setRegMandal(m.name);
                          setRegEntityType(m.classification);
                          setTab('register');
                        }}
                        className="text-xs font-semibold text-slate-600 hover:text-[#0284C7]"
                      >
                        List Property in {m.name} →
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>

            {filteredMandals.length === 0 && (
              <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No mandals match your current search or filter criteria.
              </div>
            )}
          </div>
        )}

        {/* ULBs TAB */}
        {tab === 'ulbs' && (
          <div className="space-y-8">
            <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-xs sm:text-sm text-[#0B2545]">
              <span className="font-bold">Strict Administrative Separation: </span>
              Statutory Urban Local Bodies (Municipal Corporations, Municipalities, and Nagar
              Panchayats) are tracked separately from rural Gram Panchayats. Municipal wards are
              never invented for rural Panchayats.
            </div>

            {district.ulbs.length === 0 && (
              <div className="bg-white rounded-2xl border border-emerald-200 p-8 sm:p-10 text-center space-y-3">
                <Trees className="w-10 h-10 text-emerald-600 mx-auto" />
                <h2 className="font-display text-lg font-bold text-[#0B2545]">
                  0 Statutory Urban Local Bodies (Rural / Tribal District)
                </h2>
                <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
                  {district.name} currently has no notified Municipal Corporations, Municipalities,
                  or Nagar Panchayats. In strict compliance with official records, zero fictional
                  municipal wards are generated for rural or scheduled-area Gram Panchayats.
                </p>
              </div>
            )}

            {(
              [
                {
                  key: 'municipal_corporation',
                  heading: 'Municipal Corporations',
                  items: ulbsByCategory.municipal_corporation,
                },
                {
                  key: 'municipality',
                  heading: 'Municipalities',
                  items: ulbsByCategory.municipality,
                },
                {
                  key: 'nagar_panchayat',
                  heading: 'Nagar Panchayats',
                  items: ulbsByCategory.nagar_panchayat,
                },
              ] as const
            ).map(
              (group) =>
                group.items.length > 0 && (
                  <div key={group.key} className="space-y-3">
                    <h2 className="font-display text-lg font-bold text-[#0B2545] flex items-center gap-2">
                      <Landmark className="w-5 h-5 text-[#0284C7]" />
                      {group.heading} ({group.items.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {group.items.map((u) => (
                        <article
                          key={u.id}
                          className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <span
                                className={`text-[10px] font-bold px-2.5 py-1 rounded uppercase tracking-wider ${ulbCategoryBadgeCls(
                                  u.category
                                )}`}
                              >
                                {ulbCategoryLabel(u.category)}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded border whitespace-nowrap ${statusBadgeCls(
                                  u.status
                                )}`}
                              >
                                {statusLabel(u.status)}
                              </span>
                            </div>

                            <h3 className="font-display text-base font-bold text-[#0B2545]">
                              {u.name}
                            </h3>

                            <div className="text-xs text-slate-600 space-y-1">
                              <p>
                                <span className="font-semibold text-slate-800">Division:</span>{' '}
                                {u.divisionName} ·{' '}
                                <span className="font-semibold text-slate-800">Mandal:</span>{' '}
                                {u.mandalName}
                              </p>
                              <p className="tabular-nums">
                                <span className="font-semibold text-slate-800">
                                  Baseline Wards:
                                </span>{' '}
                                {u.expectedWards !== null
                                  ? `${u.expectedWards} Wards`
                                  : 'Pending Gazette Verification'}
                              </p>
                              {u.lgdNote && (
                                <p>
                                  <span className="font-semibold text-slate-800">LGD:</span>{' '}
                                  {u.lgdNote}
                                </p>
                              )}
                              {u.gazetteRef && (
                                <p className="font-mono text-[11px] text-slate-500">
                                  Ref: {u.gazetteRef}
                                </p>
                              )}
                              {u.coords && (
                                <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                                  Centroid: {u.coords.lat.toFixed(4)}, {u.coords.lng.toFixed(4)}
                                </p>
                              )}
                              {u.note && (
                                <p className="text-slate-600 pt-1 leading-relaxed">{u.note}</p>
                              )}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                            {u.linkedRoute ? (
                              <button
                                type="button"
                                onClick={() => onNavigate(resolveLinkedRoute(u.linkedRoute!))}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:text-[#0369A1]"
                              >
                                Full Ward Explorer
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <span className="text-[11px] font-medium text-slate-500">
                                Ward GIS Pending
                              </span>
                            )}
                            {u.gazetteUrl && (
                              <a
                                href={u.gazetteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-[#0284C7]"
                              >
                                Gazette
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )
            )}
          </div>
        )}

        {/* MAP TAB */}
        {tab === 'map' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-display font-bold text-sm text-[#0B2545]">
                  Verified Centroid Map — {district.name}
                </p>
                <p className="text-slate-600 mt-0.5">
                  Displaying District HQ + {mappableUlbs.length} verified ULB centroid pins. No
                  approximated GIS polygons are drawn.
                </p>
              </div>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                HQ: {district.center.lat.toFixed(4)}, {district.center.lng.toFixed(4)}
              </span>
            </div>

            {!mapsApiKey ? (
              <div className="h-[460px] rounded-2xl border border-slate-200 bg-white flex flex-col items-center justify-center p-6 text-center space-y-2">
                <MapPin className="w-8 h-8 text-[#0284C7]" />
                <p className="font-display font-bold text-base text-[#0B2545]">
                  Interactive Map Unavailable
                </p>
                <p className="text-xs text-slate-600 max-w-md">
                  Configure the Google Maps key to render {mappableUlbs.length} verified centroid
                  pins for {district.name}.
                </p>
              </div>
            ) : (
              <div className="h-[500px] w-full rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
                <MapErrorBoundary label={district.name} coords={district.center}>
                  <APIProvider apiKey={mapsApiKey}>
                  <GoogleMap
                    defaultCenter={district.center}
                    defaultZoom={district.defaultZoom}
                    mapId="DEMO_MAP_ID"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    gestureHandling="cooperative"
                    onTilesLoaded={() => setMapReady(true)}
                  >
                    {mapReady && (
                      <AdvancedMarker
                        position={district.center}
                        onClick={() => {
                          setSelectedUlbPin(null);
                          setHqSelected(true);
                        }}
                      >
                        <div className="w-7 h-7 rounded-full bg-[#0B2545] border-2 border-white shadow-md flex items-center justify-center text-amber-400">
                          <MapPin className="w-3.5 h-3.5" />
                        </div>
                      </AdvancedMarker>
                    )}

                    {mapReady && hqSelected && (
                      <InfoWindow
                        position={district.center}
                        pixelOffset={[0, -24]}
                        onCloseClick={() => setHqSelected(false)}
                      >
                        <div className="p-1 text-xs space-y-1 max-w-[220px]">
                          <p className="font-bold text-[#0B2545]">
                            {district.name} HQ — {district.hq}
                          </p>
                          <p className="text-slate-600">
                            {audit.divisionCount} Revenue Divisions · {audit.mandalCount} Mandals
                          </p>
                          <p className="font-mono text-[10px] text-slate-500 tabular-nums">
                            {district.center.lat.toFixed(4)}, {district.center.lng.toFixed(4)}
                          </p>
                        </div>
                      </InfoWindow>
                    )}

                    {mapReady && mappableUlbs.map((u) => (
                      <AdvancedMarker
                        key={u.id}
                        position={u.coords!}
                        onClick={() => {
                          setHqSelected(false);
                          setSelectedUlbPin(u);
                        }}
                      >
                        <div
                          className="w-4 h-4 rounded-full border-2 border-white shadow-md"
                          style={{
                            backgroundColor:
                              u.category === 'municipal_corporation'
                                ? '#DC2626'
                                : u.category === 'municipality'
                                  ? '#0284C7'
                                  : '#0F766E',
                          }}
                        />
                      </AdvancedMarker>
                    ))}

                    {mapReady && selectedUlbPin && selectedUlbPin.coords && (
                      <InfoWindow
                        position={selectedUlbPin.coords}
                        pixelOffset={[0, -20]}
                        onCloseClick={() => setSelectedUlbPin(null)}
                      >
                        <div className="p-1 text-xs space-y-1.5 max-w-[230px]">
                          <p className="font-bold text-[#0B2545]">{selectedUlbPin.name}</p>
                          <p className="text-slate-600">
                            {ulbCategoryLabel(selectedUlbPin.category)} ·{' '}
                            {selectedUlbPin.expectedWards !== null
                              ? `${selectedUlbPin.expectedWards}W`
                              : 'Wards Pending Check'}
                          </p>
                          <p className="font-mono text-[10px] text-slate-500 tabular-nums">
                            {selectedUlbPin.coords.lat.toFixed(4)},{' '}
                            {selectedUlbPin.coords.lng.toFixed(4)}
                          </p>
                          {selectedUlbPin.linkedRoute && (
                            <button
                              type="button"
                              onClick={() =>
                                onNavigate(resolveLinkedRoute(selectedUlbPin.linkedRoute!))
                              }
                              className="text-[11px] font-semibold text-[#0284C7] hover:underline"
                            >
                              Open Full 360° Hub →
                            </button>
                          )}
                        </div>
                      </InfoWindow>
                    )}
                  </GoogleMap>
                </APIProvider>
                </MapErrorBoundary>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#0B2545]" /> District HQ
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#DC2626]" /> Municipal Corporation
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#0284C7]" /> Municipality
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#0F766E]" /> Nagar Panchayat
              </span>
            </div>
          </div>
        )}

        {/* REGISTER PROPERTY TAB */}
        {tab === 'register' && (
          <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-6 border-b border-slate-100">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B2545]">
                  Register Property in {district.name}
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Cascading administrative form writing directly to the existing{' '}
                  <span className="font-mono">properties</span> Firestore collection.
                </p>
              </div>
              {!user ? (
                <button
                  type="button"
                  onClick={() => signInWithGoogle()}
                  className="px-4 py-2 rounded-lg bg-[#0B2545] hover:bg-[#0284C7] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Sign In with Google
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 whitespace-nowrap">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {user.email}
                </span>
              )}
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    District
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={district.name}
                    className="w-full px-3 py-2 text-sm bg-slate-100 border border-slate-200 rounded-lg text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Revenue Division
                  </label>
                  <select
                    value={regDivision}
                    onChange={(e) => handleDivisionChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  >
                    {district.divisions.map((div) => (
                      <option key={div.slug} value={div.slug}>
                        {div.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mandal
                  </label>
                  <select
                    value={regMandal}
                    onChange={(e) => handleMandalChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  >
                    {regMandalsForDiv.map((m) => (
                      <option key={m.id} value={m.name}>
                        {m.name} {m.ulbName ? `(${m.ulbName})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Administrative Classification
                  </label>
                  <select
                    value={regEntityType}
                    onChange={(e) => setRegEntityType(e.target.value as DistrictEntityType)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  >
                    <option value="urban_mixed">Urban (Municipality / Corporation / NP)</option>
                    <option value="rural_mandal">Rural (Gram Panchayat / Revenue Village)</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Ward vs Village Fields */}
              {regEntityType === 'urban_mixed' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-sky-50/60 border border-sky-200 rounded-xl p-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                      Municipal Ward Ref *
                    </label>
                    <input
                      type="text"
                      value={regWardRef}
                      onChange={(e) => setRegWardRef(e.target.value)}
                      placeholder="e.g., Ward 14"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B2545] mb-1">
                      Locality / Colony Name *
                    </label>
                    <input
                      type="text"
                      value={regLocalityName}
                      onChange={(e) => setRegLocalityName(e.target.value)}
                      placeholder="e.g., Main Road / Colony"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-emerald-50/60 border border-emerald-200 rounded-xl p-4">
                  <div>
                    <label className="block text-xs font-semibold text-emerald-950 mb-1">
                      Revenue Village *
                    </label>
                    <input
                      type="text"
                      value={regRevenueVillage}
                      onChange={(e) => setRegRevenueVillage(e.target.value)}
                      placeholder="e.g., Village Name"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-emerald-950 mb-1">
                      Gram Panchayat
                    </label>
                    <input
                      type="text"
                      value={regGramPanchayat}
                      onChange={(e) => setRegGramPanchayat(e.target.value)}
                      placeholder="e.g., GP Name"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-emerald-950 mb-1">
                      Display Locality *
                    </label>
                    <input
                      type="text"
                      value={regLocalityName}
                      onChange={(e) => setRegLocalityName(e.target.value)}
                      placeholder="e.g., Layout / Village"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Property Title *
                  </label>
                  <input
                    type="text"
                    value={regTitle}
                    onChange={(e) => setRegTitle(e.target.value)}
                    placeholder="e.g., Corner Open Plot Near Highway"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={regCategory}
                    onChange={(e) =>
                      setRegCategory(e.target.value as (typeof PROPERTY_CATEGORIES)[number])
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  >
                    {PROPERTY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Price (INR) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={regPrice}
                    onChange={(e) => setRegPrice(e.target.value)}
                    placeholder="e.g., 2500000"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Area Size *
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={regArea}
                    onChange={(e) => setRegArea(e.target.value)}
                    placeholder="e.g., 200"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Unit
                  </label>
                  <select
                    value={regAreaUnit}
                    onChange={(e) =>
                      setRegAreaUnit(e.target.value as 'sq.yds' | 'sq.ft' | 'acres')
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  >
                    <option value="sq.yds">sq.yds</option>
                    <option value="sq.ft">sq.ft</option>
                    <option value="acres">acres</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    PIN Code (Optional 6-digit)
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={regPinCode}
                    onChange={(e) => setRegPinCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g., 522304"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Agent Name *
                  </label>
                  <input
                    type="text"
                    value={regAgentName}
                    onChange={(e) => setRegAgentName(e.target.value)}
                    placeholder="Agent / Owner Name"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Contact Phone *
                  </label>
                  <input
                    type="text"
                    value={regAgentPhone}
                    onChange={(e) => setRegAgentPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description / Notes
                </label>
                <textarea
                  rows={3}
                  value={regDescription}
                  onChange={(e) => setRegDescription(e.target.value)}
                  placeholder="Title verification status, approach road, facing, nearby landmarks..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
              </div>

              {regFeedback && (
                <div
                  className={`rounded-lg px-4 py-3 text-xs font-semibold border ${
                    regFeedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}
                >
                  {regFeedback.message}
                </div>
              )}

              <button
                type="submit"
                disabled={regSubmitting || !user}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:bg-slate-300 text-white text-sm font-semibold transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                {regSubmitting ? 'Submitting...' : 'Submit Property Listing'}
              </button>
            </form>
          </div>
        )}

        {/* AUDIT TAB */}
        {tab === 'audit' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-500">Mandals Tracked</p>
                <p className="font-display text-2xl font-bold text-[#0B2545] tabular-nums mt-1">
                  {audit.mandalCount}
                </p>
                <p className="text-[11px] text-slate-600 mt-1">
                  {audit.urbanMandals} Urban/Mixed · {audit.ruralMandals} Rural
                </p>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-500">Status Breakdown</p>
                <p className="text-xs text-slate-700 mt-2 space-y-1 tabular-nums">
                  <span className="block">Verified: {audit.verifiedMandals}</span>
                  <span className="block">Implemented: {audit.implementedMandals}</span>
                  <span className="block">Needs Review: {audit.needsReviewMandals}</span>
                  <span className="block">Pending Check: {audit.pendingMandals}</span>
                </p>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-500">Revenue Village Baseline</p>
                <p className="font-display text-2xl font-bold text-[#0B2545] tabular-nums mt-1">
                  {district.baselineMetrics.revenueVillages ?? '—'}
                </p>
                <p className="text-[11px] text-slate-600 mt-1">
                  {district.baselineMetrics.revenueVillagesLabel}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-500">Gram Panchayat Baseline</p>
                <p className="font-display text-2xl font-bold text-[#0B2545] tabular-nums mt-1">
                  {district.baselineMetrics.gramPanchayats ?? '—'}
                </p>
                <p className="text-[11px] text-slate-600 mt-1">
                  {district.baselineMetrics.gramPanchayatsLabel}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-[#0B2545]">
                  Firestore Property Sync — {district.name}
                </h3>
                <span className="text-xs text-slate-500">
                  {loadingProps ? 'Refreshing...' : `${propertyStats.total} records loaded`}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3">
                  <p className="text-emerald-700 font-semibold">Active</p>
                  <p className="text-xl font-bold text-emerald-950">{propertyStats.active}</p>
                </div>
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-3">
                  <p className="text-amber-700 font-semibold">Pending</p>
                  <p className="text-xl font-bold text-amber-950">{propertyStats.pending}</p>
                </div>
                <div className="rounded-lg bg-sky-50 border border-sky-200 p-3">
                  <p className="text-sky-700 font-semibold">Sold</p>
                  <p className="text-xl font-bold text-sky-950">{propertyStats.sold}</p>
                </div>
                <div className="rounded-lg bg-slate-100 border border-slate-200 p-3">
                  <p className="text-slate-600 font-semibold">Archived</p>
                  <p className="text-xl font-bold text-slate-900">{propertyStats.archived}</p>
                </div>
              </div>
              <p className="text-xs text-slate-500">{district.baselineMetrics.sourceNote}</p>
              {district.baselineMetrics.villageSecretariats !== undefined &&
                district.baselineMetrics.villageSecretariats !== null && (
                  <p className="text-xs text-slate-600 font-medium tabular-nums">
                    Village Secretariats (VS) Baseline:{' '}
                    {district.baselineMetrics.villageSecretariats}
                  </p>
                )}
            </div>

            {district.gpRecategorisation && (
              <div className="bg-white rounded-xl border border-emerald-200 overflow-hidden">
                <div className="px-5 py-4 bg-emerald-50/70 border-b border-emerald-200 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-emerald-950">
                      2026 Gram Panchayat Re-categorisation ({district.gpRecategorisation.totals.total} GPs)
                    </h3>
                    <p className="text-xs text-emerald-800 mt-0.5">
                      {district.gpRecategorisation.orderRef} · Dated {district.gpRecategorisation.orderDate}
                    </p>
                  </div>
                  <a
                    href={district.gpRecategorisation.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
                  >
                    Order PDF
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs tabular-nums">
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                      <p className="text-slate-500 font-semibold">Rurban</p>
                      <p className="text-xl font-bold text-[#0B2545]">
                        {district.gpRecategorisation.totals.rurban}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                      <p className="text-slate-500 font-semibold">Grade-I</p>
                      <p className="text-xl font-bold text-[#0B2545]">
                        {district.gpRecategorisation.totals.grade1}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                      <p className="text-slate-500 font-semibold">Grade-II</p>
                      <p className="text-xl font-bold text-[#0B2545]">
                        {district.gpRecategorisation.totals.grade2}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                      <p className="text-slate-500 font-semibold">Grade-III</p>
                      <p className="text-xl font-bold text-[#0B2545]">
                        {district.gpRecategorisation.totals.grade3}
                      </p>
                    </div>
                    <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 col-span-2 sm:col-span-1">
                      <p className="text-emerald-700 font-semibold">Total GPs</p>
                      <p className="text-xl font-bold text-emerald-950">
                        {district.gpRecategorisation.totals.total}
                      </p>
                    </div>
                  </div>
                  {district.gpRecategorisation.note && (
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {district.gpRecategorisation.note}
                    </p>
                  )}
                  {district.gpRecategorisation.mandalMatrix &&
                    district.gpRecategorisation.mandalMatrix.length > 0 && (
                      <div className="overflow-x-auto border border-slate-200 rounded-lg">
                        <table className="w-full text-left text-xs tabular-nums">
                          <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                            <tr>
                              <th className="px-3.5 py-2 font-semibold">Mandal</th>
                              <th className="px-3.5 py-2 font-semibold text-right">Rurban</th>
                              <th className="px-3.5 py-2 font-semibold text-right">Grade-I</th>
                              <th className="px-3.5 py-2 font-semibold text-right">Grade-II</th>
                              <th className="px-3.5 py-2 font-semibold text-right">Grade-III</th>
                              <th className="px-3.5 py-2 font-semibold text-right">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-700">
                            {district.gpRecategorisation.mandalMatrix.map((row) => (
                              <tr key={row.mandal} className="hover:bg-slate-50/70">
                                <td className="px-3.5 py-2 font-semibold text-[#0B2545]">
                                  {row.mandal}
                                </td>
                                <td className="px-3.5 py-2 text-right">{row.rurban}</td>
                                <td className="px-3.5 py-2 text-right">{row.grade1}</td>
                                <td className="px-3.5 py-2 text-right">{row.grade2}</td>
                                <td className="px-3.5 py-2 text-right">{row.grade3}</td>
                                <td className="px-3.5 py-2 text-right font-bold text-[#0B2545]">
                                  {row.total}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                </div>
              </div>
            )}

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 space-y-2.5">
              <h3 className="font-display text-base font-bold text-amber-950 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Boundary &amp; Data Reconciliation Notes
              </h3>
              <ul className="space-y-1.5 text-xs sm:text-sm text-amber-950/90 list-disc pl-5">
                {district.reconciliationNotes.map((note, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {note}
                  </li>
                ))}
              </ul>
            </div>

            {district.planningAuthorities && district.planningAuthorities.length > 0 && (
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                <h3 className="font-display text-base font-bold text-[#0B2545] flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-[#0284C7]" />
                  Separate Planning Authorities / ITDA Layer
                </h3>
                <p className="text-xs text-slate-600">
                  Urban development authority and scheduled-area agency jurisdictions are kept
                  strictly separate from revenue district and Gram Panchayat boundaries.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {district.planningAuthorities.map((pa) => (
                    <div
                      key={pa.name}
                      className="rounded-lg border border-sky-200 bg-sky-50/50 p-3.5 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-[#0B2545]">{pa.name}</p>
                        {pa.url && (
                          <a
                            href={pa.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0284C7] hover:underline shrink-0"
                          >
                            Source
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <p className="font-mono text-[11px] text-slate-600">{pa.gazetteRef}</p>
                      <p className="text-xs text-slate-700 leading-relaxed">{pa.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {district.historicalTransfers && district.historicalTransfers.length > 0 && (
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-100">
                  <h3 className="font-display text-base font-bold text-[#0B2545]">
                    Historical Boundary &amp; Mandal Transfers
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Logged for audit reconciliation following AP district restructuring notifications.
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="px-4 py-2.5 font-semibold">Record / Mandals</th>
                        <th className="px-4 py-2.5 font-semibold">From</th>
                        <th className="px-4 py-2.5 font-semibold">To</th>
                        <th className="px-4 py-2.5 font-semibold">Effective Date</th>
                        <th className="px-4 py-2.5 font-semibold">Gazette Ref</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {district.historicalTransfers.map((tr, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70">
                          <td className="px-4 py-2.5 font-semibold text-[#0B2545]">{tr.record}</td>
                          <td className="px-4 py-2.5">{tr.from}</td>
                          <td className="px-4 py-2.5">{tr.to}</td>
                          <td className="px-4 py-2.5 font-mono tabular-nums">{tr.effectiveDate}</td>
                          <td className="px-4 py-2.5 font-mono text-[11px]">{tr.gazetteRef}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-[#0B2545]">
                Official Reference Portals &amp; Gazette Links
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {district.officialSources.map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border border-slate-200 hover:border-[#0284C7] hover:bg-sky-50/40 text-xs font-semibold text-slate-800 transition-colors"
                  >
                    <span className="truncate">{src.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ADMIN TAB */}
        {tab === 'admin' && (
          <div className="space-y-6">
            {!user ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
                <ShieldCheck className="w-10 h-10 text-[#0284C7] mx-auto" />
                <h2 className="font-display text-xl font-bold text-[#0B2545]">
                  Admin Sign-In Required
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Sign in with an authorized Google account to approve district listings, export
                  the audit workbook, and manage customer enquiries.
                </p>
                <button
                  type="button"
                  onClick={() => signInWithGoogle()}
                  className="px-5 py-2.5 rounded-lg bg-[#0B2545] hover:bg-[#0284C7] text-white text-sm font-semibold transition-colors"
                >
                  Sign In with Google
                </button>
              </div>
            ) : !isAdmin ? (
              <div className="bg-white rounded-2xl border border-amber-200 p-8 text-center space-y-3">
                <p className="font-display text-lg font-bold text-[#0B2545]">
                  Restricted Admin Desk
                </p>
                <p className="text-sm text-slate-600">
                  Signed in as <span className="font-semibold">{user.email}</span>. Administrator
                  privileges are required to approve listings or read enquiries.
                </p>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0B2545]">
                      {district.name} Admin Control Panel
                    </h2>
                    <p className="text-xs text-slate-600">
                      Signed in as {user.email} · {propertyStats.pending} pending approvals
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportWorkbook}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      Export Mandals &amp; ULBs (.xlsx)
                    </button>
                    <button
                      type="button"
                      onClick={() => signOut()}
                      className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>

                {/* Properties Management */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-[#0B2545]">
                      District Property Listings ({properties.length})
                    </h3>
                    <button
                      type="button"
                      onClick={reloadData}
                      className="text-xs font-semibold text-[#0284C7] hover:underline"
                    >
                      Refresh
                    </button>
                  </div>
                  {properties.length === 0 ? (
                    <p className="p-6 text-xs text-slate-500">
                      No Firestore property records tagged with {district.name} yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {properties.map((p) => (
                        <div
                          key={p.id}
                          className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                        >
                          <div className="space-y-1">
                            <p className="font-bold text-slate-900 text-sm">{p.title}</p>
                            <p className="text-slate-600">
                              {p.category} · {p.priceLabel} · {p.areaSize} {p.areaUnit} ·{' '}
                              {p.mandal || p.localityName}
                              {p.wardRef ? ` (${p.wardRef})` : ''}
                              {p.revenueVillage ? ` (RV: ${p.revenueVillage})` : ''}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <span className="px-2 py-0.5 rounded bg-slate-100 font-bold uppercase text-[10px]">
                              {p.status}
                            </span>
                            {p.status !== 'active' && (
                              <button
                                type="button"
                                onClick={() => handlePropertyStatus(p.id, 'active')}
                                className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                              >
                                Approve
                              </button>
                            )}
                            {p.status !== 'archived' && (
                              <button
                                type="button"
                                onClick={() => handlePropertyStatus(p.id, 'archived')}
                                className="px-2.5 py-1 rounded bg-slate-200 text-slate-700 font-semibold hover:bg-slate-300"
                              >
                                Archive
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* District Enquiries */}
                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-slate-100">
                    <h3 className="font-display text-sm font-bold text-[#0B2545]">
                      Matching Customer Enquiries ({enquiries.length})
                    </h3>
                  </div>
                  {enquiries.length === 0 ? (
                    <p className="p-6 text-xs text-slate-500">
                      No matching customer enquiries found for {district.name}.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {enquiries.map((enq) => (
                        <div
                          key={enq.id}
                          className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                        >
                          <div className="space-y-1">
                            <p className="font-bold text-slate-900">
                              {enq.name} · <span className="tabular-nums">{enq.phone}</span>
                            </p>
                            <p className="text-slate-600">
                              {enq.localityName}
                              {enq.interest ? ` · ${enq.interest}` : ''}
                            </p>
                            {enq.message && (
                              <p className="text-slate-500">{enq.message}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="px-2 py-0.5 rounded bg-slate-100 font-bold uppercase text-[10px]">
                              {enq.status}
                            </span>
                            {enq.status === 'new' && (
                              <button
                                type="button"
                                onClick={() => handleEnquiryStatus(enq.id, 'contacted')}
                                className="px-2.5 py-1 rounded bg-[#0284C7] text-white font-semibold"
                              >
                                Mark Contacted
                              </button>
                            )}
                            {enq.status !== 'closed' && (
                              <button
                                type="button"
                                onClick={() => handleEnquiryStatus(enq.id, 'closed')}
                                className="px-2.5 py-1 rounded bg-slate-200 text-slate-700 font-semibold"
                              >
                                Close
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
