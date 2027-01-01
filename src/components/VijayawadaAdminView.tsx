import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  LogIn,
  LogOut,
  PlusCircle,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import * as XLSX from 'xlsx';
import {
  VJA_DIRECTIONS,
  type VjaDirection,
  type VjaLevel,
  type VjaLocationNode,
  type VjaPropertyListing,
} from '../data/vijayawada360';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useFirebase } from './FirebaseProvider';

interface ImportRow {
  rowNum: number;
  id: string;
  name: string;
  slug: string;
  parentId: string;
  level: VjaLevel;
  direction: VjaDirection;
  wardRef: string;
  pinCode: string;
  lat?: number;
  lng?: number;
  insideVmc: boolean;
  verificationSource: string;
  issues: string[];
  approved: boolean;
}

interface EnquiryItem {
  id: string;
  name: string;
  phone: string;
  localityName: string;
  interest?: string;
  message?: string;
  status: 'new' | 'contacted' | 'closed';
}

const VALID_LEVELS: VjaLevel[] = [
  'locality',
  'neighbourhood',
  'colony',
  'layout',
  'street',
];

const VALID_DIRECTIONS: VjaDirection[] = [
  'central',
  'north',
  'south',
  'east',
  'west',
  'outer',
];

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function VijayawadaAdminView({
  mode,
  locations,
  properties,
  onDataChanged,
}: {
  mode: 'register' | 'admin';
  locations: VjaLocationNode[];
  properties: VjaPropertyListing[];
  onDataChanged: () => void;
}) {
  const { authReady, user, isAdmin, signInError, signInWithGoogle, signOut } =
    useFirebase();

  // --- Property Registration Form State ---
  const [propTitle, setPropTitle] = useState('');
  const [propCategory, setPropCategory] =
    useState<VjaPropertyListing['category']>('Open Plots');
  const [propPriceValue, setPropPriceValue] = useState('');
  const [propPriceLabel, setPropPriceLabel] = useState('');
  const [propAreaSize, setPropAreaSize] = useState('');
  const [propAreaUnit, setPropAreaUnit] =
    useState<VjaPropertyListing['areaUnit']>('sq.yds');
  const [propDir, setPropDir] = useState<VjaDirection>('east');
  const [propLocalityId, setPropLocalityId] = useState('east-patamata');
  const [propWard, setPropWard] = useState('');
  const [propColony, setPropColony] = useState('');
  const [propLayout, setPropLayout] = useState('');
  const [propStreet, setPropStreet] = useState('');
  const [propPin, setPropPin] = useState('520010');
  const [propLat, setPropLat] = useState('16.4986');
  const [propLng, setPropLng] = useState('80.6648');
  const [propAgentName, setPropAgentName] = useState('');
  const [propAgentPhone, setPropAgentPhone] = useState('+91 ');
  const [propDesc, setPropDesc] = useState('');
  const [propSaving, setPropSaving] = useState(false);
  const [propMsg, setPropMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // --- Admin Import & Moderation State ---
  const [importRows, setImportRows] = useState<ImportRow[]>([]);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);

  const dirLocalities = locations.filter(
    (l) => l.level === 'locality' && l.direction === propDir
  );

  useEffect(() => {
    const first = dirLocalities[0];
    if (first && !dirLocalities.some((l) => l.id === propLocalityId)) {
      setPropLocalityId(first.id);
      setPropPin(first.pinCode || '');
      setPropWard(first.wardRef || '');
      setPropLat(first.lat !== undefined ? String(first.lat) : '');
      setPropLng(first.lng !== undefined ? String(first.lng) : '');
    }
  }, [propDir, dirLocalities, propLocalityId]);

  useEffect(() => {
    if (!authReady || !isAdmin || mode !== 'admin') return;
    let active = true;
    const loadEnquiries = async () => {
      try {
        const q = query(
          collection(db, 'enquiries'),
          orderBy('createdAt', 'desc'),
          limit(50)
        );
        const snap = await getDocs(q);
        if (!active) return;
        setEnquiries(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryItem, 'id'>) }))
        );
      } catch (err) {
        console.warn('Enquiries load skipped:', err);
      }
    };
    void loadEnquiries();
    return () => {
      active = false;
    };
  }, [authReady, isAdmin, mode]);

  const handleSelectLocality = (id: string) => {
    setPropLocalityId(id);
    const loc = locations.find((l) => l.id === id);
    if (loc) {
      setPropPin(loc.pinCode || '');
      setPropWard(loc.wardRef || '');
      setPropLat(loc.lat !== undefined ? String(loc.lat) : '');
      setPropLng(loc.lng !== undefined ? String(loc.lng) : '');
    }
  };

  const handleRegisterProperty = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setPropMsg(null);
    const loc = locations.find((l) => l.id === propLocalityId);
    if (!loc) {
      setPropMsg({ type: 'err', text: 'Please select a valid locality.' });
      return;
    }
    if (propPin && !/^[1-9][0-9]{5}$/.test(propPin.trim())) {
      setPropMsg({ type: 'err', text: 'PIN code must be a valid 6-digit Indian PIN.' });
      return;
    }
    const priceNum = Number(propPriceValue);
    const areaNum = Number(propAreaSize);
    if (!priceNum || priceNum <= 0 || !areaNum || areaNum <= 0) {
      setPropMsg({ type: 'err', text: 'Price and area must be positive numbers.' });
      return;
    }

    setPropSaving(true);
    try {
      const payload: Record<string, unknown> = {
        title: propTitle.trim().slice(0, 160),
        category: propCategory,
        priceValue: priceNum,
        priceLabel: propPriceLabel.trim().slice(0, 60),
        areaSize: areaNum,
        areaUnit: propAreaUnit,
        city: 'Vijayawada',
        direction: propDir,
        wardRef: propWard.trim().slice(0, 40),
        localityId: loc.id,
        localityName: loc.name,
        colony: propColony.trim().slice(0, 120),
        layout: propLayout.trim().slice(0, 120),
        street: propStreet.trim().slice(0, 140),
        pinCode: propPin.trim(),
        agentName: (propAgentName.trim() || user.displayName || 'AJA Advisor').slice(0, 80),
        agentPhone: propAgentPhone.trim().slice(0, 20),
        description: propDesc.trim().slice(0, 1000),
        status: isAdmin ? 'active' : 'pending',
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      const latNum = propLat.trim() ? Number(propLat) : undefined;
      const lngNum = propLng.trim() ? Number(propLng) : undefined;
      if (latNum !== undefined && !Number.isNaN(latNum)) payload.lat = latNum;
      if (lngNum !== undefined && !Number.isNaN(lngNum)) payload.lng = lngNum;

      await addDoc(collection(db, 'properties'), payload);
      setPropMsg({
        type: 'ok',
        text: isAdmin
          ? 'Property published live to the 360° Vijayawada map and locality page.'
          : 'Property submitted for admin review and approval.',
      });
      setPropTitle('');
      setPropPriceValue('');
      setPropPriceLabel('');
      setPropAreaSize('');
      setPropColony('');
      setPropLayout('');
      setPropStreet('');
      setPropDesc('');
      onDataChanged();
    } catch (err) {
      setPropMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to save property.',
      });
      handleFirestoreError(err, OperationType.CREATE, 'properties');
    } finally {
      setPropSaving(false);
    }
  };

  const handleDownloadTemplate = () => {
    const csv = [
      'name,level,direction,parentId,wardRef,pinCode,lat,lng,insideVmc,verificationSource',
      'Sri Lakshmi Colony,colony,east,east-patamata,Ward 12,520010,16.4992,80.6655,true,VMC Gazette pending audit',
      'Sunrise Enclave Layout,layout,south,south-poranki,,521137,16.4805,80.7091,true,CRDA layout reference',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vijayawada_locations_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportMsg(null);
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, {
        defval: '',
      });

      const existingIds = new Set(locations.map((l) => l.id));
      const existingSlugs = new Set(locations.map((l) => l.slug));
      const batchSlugs = new Set<string>();

      const validated: ImportRow[] = raw.slice(0, 200).map((r, i) => {
        const name = String(r.name ?? '').trim();
        const levelRaw = String(r.level ?? 'colony').trim().toLowerCase() as VjaLevel;
        const dirRaw = String(r.direction ?? 'central').trim().toLowerCase() as VjaDirection;
        const parentId = String(r.parentId ?? `dir-${dirRaw}`).trim();
        const wardRef = String(r.wardRef ?? '').trim();
        const pinCode = String(r.pinCode ?? '').trim();
        const latStr = String(r.lat ?? '').trim();
        const lngStr = String(r.lng ?? '').trim();
        const lat = latStr ? Number(latStr) : undefined;
        const lng = lngStr ? Number(lngStr) : undefined;
        const insideVmcRaw = String(r.insideVmc ?? (dirRaw !== 'outer')).toLowerCase();
        const insideVmc = insideVmcRaw === 'true' || insideVmcRaw === '1' || insideVmcRaw === 'yes';
        const verificationSource = String(
          r.verificationSource ?? 'Admin Bulk Import (pending audit)'
        ).trim();

        const slug = slugify(name);
        const id = `${dirRaw}-${slug}`;
        const issues: string[] = [];

        if (!name || name.length < 2) issues.push('Missing/short name');
        if (!VALID_LEVELS.includes(levelRaw)) issues.push('Invalid level');
        if (!VALID_DIRECTIONS.includes(dirRaw)) issues.push('Invalid direction');
        if (existingIds.has(id)) issues.push('Duplicate location ID');
        if (existingSlugs.has(slug) || batchSlugs.has(slug)) issues.push('Duplicate slug');
        if (pinCode && !/^[1-9][0-9]{5}$/.test(pinCode)) issues.push('Invalid 6-digit PIN');
        if (!pinCode) issues.push('Missing PIN');
        if (lat === undefined || Number.isNaN(lat) || lng === undefined || Number.isNaN(lng)) {
          issues.push('Missing GPS');
        }
        if (wardRef) {
          const wm = wardRef.match(/\b(\d+)\b/);
          if (!wm || Number(wm[1]) < 1 || Number(wm[1]) > 86) {
            issues.push('Invalid ward (must be 1–86)');
          }
        }
        if (parentId && !existingIds.has(parentId)) {
          issues.push('Parent ID not found');
        }
        batchSlugs.add(slug);

        const blocking = issues.some((msg) =>
          /Invalid|Missing\/short|Duplicate|Parent ID/.test(msg)
        );

        return {
          rowNum: i + 2,
          id,
          name,
          slug,
          parentId,
          level: VALID_LEVELS.includes(levelRaw) ? levelRaw : 'colony',
          direction: VALID_DIRECTIONS.includes(dirRaw) ? dirRaw : 'central',
          wardRef,
          pinCode,
          lat: lat !== undefined && !Number.isNaN(lat) ? lat : undefined,
          lng: lng !== undefined && !Number.isNaN(lng) ? lng : undefined,
          insideVmc,
          verificationSource,
          issues,
          approved: !blocking,
        };
      });

      setImportRows(validated);
      setImportMsg(`Parsed ${validated.length} rows. Review flags before publishing.`);
    } catch (err) {
      setImportMsg(
        `File parse error: ${err instanceof Error ? err.message : 'Unsupported file.'}`
      );
    }
    e.target.value = '';
  };

  const handlePublishApproved = async () => {
    if (!user || !isAdmin) return;
    const toPublish = importRows.filter(
      (r) =>
        r.approved &&
        !r.issues.some((i) => /Invalid|Missing\/short|Duplicate|Parent ID/.test(i))
    );
    if (toPublish.length === 0) {
      setImportMsg('No valid approved rows ready to publish.');
      return;
    }
    setPublishing(true);
    let ok = 0;
    try {
      for (const row of toPublish) {
        const docData: Record<string, unknown> = {
          id: row.id,
          name: row.name.slice(0, 120),
          slug: row.slug.slice(0, 120),
          parentId: row.parentId.slice(0, 100),
          level: row.level,
          state: 'Andhra Pradesh',
          district: 'NTR District',
          city: 'Vijayawada',
          direction: row.direction,
          wardRef: row.wardRef.slice(0, 40),
          pinCode: row.pinCode,
          insideVmc: row.insideVmc,
          verificationStatus:
            row.issues.length === 0 ? 'verified' : 'pending_verification',
          verificationSource: row.verificationSource.slice(0, 180),
          active: true,
          summary: `${row.name} (${row.level}) imported via admin review queue.`,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (row.lat !== undefined) docData.lat = row.lat;
        if (row.lng !== undefined) docData.lng = row.lng;
        await setDoc(doc(db, 'vjaLocations', row.id), docData);
        ok++;
      }
      setImportMsg(`Published ${ok} records to Firestore vjaLocations.`);
      setImportRows([]);
      onDataChanged();
    } catch (err) {
      setImportMsg(
        `Publish failed after ${ok} rows: ${err instanceof Error ? err.message : 'Error'}`
      );
      handleFirestoreError(err, OperationType.WRITE, 'vjaLocations');
    } finally {
      setPublishing(false);
    }
  };

  const handleApproveProperty = async (prop: VjaPropertyListing, nextStatus: 'active' | 'archived') => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'properties', prop.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `properties/${prop.id}`);
    }
  };

  const handleEnquiryStatus = async (enqId: string, status: EnquiryItem['status']) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'enquiries', enqId), { status });
      setEnquiries((prev) =>
        prev.map((item) => (item.id === enqId ? { ...item, status } : item))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${enqId}`);
    }
  };

  if (!authReady) {
    return (
      <div className="p-10 text-center text-sm text-slate-500">
        Checking authentication...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 shadow-sm">
        <ShieldCheck className="w-10 h-10 text-[#0284C7] mx-auto" />
        <h2 className="font-display text-2xl font-bold text-[#0B2545]">
          {mode === 'admin'
            ? 'Admin Sign-In Required'
            : 'Advisor / Agent Sign-In Required'}
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          {mode === 'admin'
            ? 'Sign in with the verified administrator Google account to run CSV/Excel bulk imports, review pending listings, and manage customer enquiries.'
            : 'Sign in with Google to register a property with complete Vijayawada hierarchy assignment (direction, ward, locality, colony, layout, street, PIN & GPS).'}
        </p>
        {signInError && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
            {signInError}
          </p>
        )}
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B2545] hover:bg-[#0284C7] text-white text-sm font-semibold transition-colors"
        >
          <LogIn className="w-4 h-4" />
          Sign in with Google
        </button>
      </div>
    );
  }

  const pendingProperties = properties.filter((p) => p.status === 'pending');

  return (
    <div className="space-y-8">
      {/* Signed-in Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F4F7FA] border border-slate-200 rounded-xl px-5 py-3.5 text-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-semibold text-[#0B2545]">
            {user.displayName || user.email}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
              isAdmin
                ? 'bg-[#0B2545] text-white'
                : 'bg-sky-100 text-[#0284C7]'
            }`}
          >
            {isAdmin ? 'Admin' : 'Agent'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-red-600"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>

      {mode === 'register' && (
        <form
          onSubmit={(e) => void handleRegisterProperty(e)}
          className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <PlusCircle className="w-5 h-5 text-[#0284C7]" />
            <div>
              <h2 className="font-display text-xl font-bold text-[#0B2545]">
                Register Property with Full Hierarchy Assignment
              </h2>
              <p className="text-xs text-slate-500">
                Required geographical fields are saved directly to Firestore and linked to the 360° Vijayawada map.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <label className="space-y-1 md:col-span-2">
              <span className="font-semibold text-slate-700 text-xs">Property Title *</span>
              <input
                required
                value={propTitle}
                onChange={(e) => setPropTitle(e.target.value)}
                placeholder="e.g., East-Facing 200 Sq.Yd Residential Plot near Gunadala"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Category *</span>
              <select
                value={propCategory}
                onChange={(e) =>
                  setPropCategory(e.target.value as VjaPropertyListing['category'])
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                {['Open Plots', 'Gated Villas', 'Apartments', 'Commercial', 'Duplex Homes', 'Farmland'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Direction *</span>
              <select
                value={propDir}
                onChange={(e) => setPropDir(e.target.value as VjaDirection)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                {VJA_DIRECTIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Locality *</span>
              <select
                value={propLocalityId}
                onChange={(e) => handleSelectLocality(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                {dirLocalities.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Ward Reference</span>
              <input
                value={propWard}
                onChange={(e) => setPropWard(e.target.value)}
                placeholder="e.g., Ward 1 (leave blank if unverified)"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Colony</span>
              <input
                value={propColony}
                onChange={(e) => setPropColony(e.target.value)}
                placeholder="Colony name"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Layout</span>
              <input
                value={propLayout}
                onChange={(e) => setPropLayout(e.target.value)}
                placeholder="CRDA / LP layout name"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Street / Road</span>
              <input
                value={propStreet}
                onChange={(e) => setPropStreet(e.target.value)}
                placeholder="Street or landmark road"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">PIN Code (6-digit)</span>
              <input
                value={propPin}
                onChange={(e) => setPropPin(e.target.value)}
                maxLength={6}
                placeholder="520010"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Latitude (GPS)</span>
              <input
                value={propLat}
                onChange={(e) => setPropLat(e.target.value)}
                placeholder="16.51155"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Longitude (GPS)</span>
              <input
                value={propLng}
                onChange={(e) => setPropLng(e.target.value)}
                placeholder="80.668213"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
              />
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Numeric Price (INR) *</span>
              <input
                required
                type="number"
                min="1"
                value={propPriceValue}
                onChange={(e) => setPropPriceValue(e.target.value)}
                placeholder="8500000"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Display Price Label *</span>
              <input
                required
                value={propPriceLabel}
                onChange={(e) => setPropPriceLabel(e.target.value)}
                placeholder="₹85 Lakhs"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 text-xs">Size *</span>
                <input
                  required
                  type="number"
                  min="1"
                  step="any"
                  value={propAreaSize}
                  onChange={(e) => setPropAreaSize(e.target.value)}
                  placeholder="200"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 text-xs">Unit *</span>
                <select
                  value={propAreaUnit}
                  onChange={(e) =>
                    setPropAreaUnit(e.target.value as VjaPropertyListing['areaUnit'])
                  }
                  className="w-full h-10 px-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="sq.yds">sq.yds</option>
                  <option value="sq.ft">sq.ft</option>
                  <option value="acres">acres</option>
                </select>
              </label>
            </div>

            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Assigned Agent Name *</span>
              <input
                required
                value={propAgentName}
                onChange={(e) => setPropAgentName(e.target.value)}
                placeholder="Advisor name"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Agent Phone *</span>
              <input
                required
                value={propAgentPhone}
                onChange={(e) => setPropAgentPhone(e.target.value)}
                placeholder="+91 95028 68829"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
              />
            </label>
            <label className="space-y-1 md:col-span-2 lg:col-span-3">
              <span className="font-semibold text-slate-700 text-xs">Property Description</span>
              <textarea
                rows={3}
                value={propDesc}
                onChange={(e) => setPropDesc(e.target.value)}
                placeholder="Facing, road width, approvals, landmark access..."
                className="w-full p-3 rounded-lg border border-slate-300"
              />
            </label>
          </div>

          {propMsg && (
            <p
              className={`text-sm px-4 py-3 rounded-lg border ${
                propMsg.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {propMsg.text}
            </p>
          )}

          <button
            type="submit"
            disabled={propSaving}
            className="px-6 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            {propSaving
              ? 'Saving...'
              : isAdmin
              ? 'Publish Active Property'
              : 'Submit Property for Approval'}
          </button>
        </form>
      )}

      {mode === 'admin' && !isAdmin && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-sm text-amber-900">
          Your account has <strong>Agent</strong> access. Admin bulk CSV/Excel import,
          location publishing, and enquiry management are restricted to verified
          administrators.
        </div>
      )}

      {mode === 'admin' && isAdmin && (
        <>
          {/* CSV / Excel Bulk Location Import */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-5 h-5 text-[#16A34A]" />
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0B2545]">
                    Bulk Location Data Import (CSV / Excel)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Validates duplicate slugs, PIN format, missing GPS, ward range (1–86), and parent IDs before publishing.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 hover:border-[#0284C7] text-xs font-semibold text-slate-700"
                >
                  <Download className="w-3.5 h-3.5" />
                  Sample CSV
                </button>
                <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B2545] hover:bg-[#0284C7] text-white text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Upload CSV / XLSX
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={(e) => void handleFileUpload(e)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {importMsg && (
              <p className="text-xs font-medium bg-sky-50 border border-sky-200 text-[#0B2545] rounded-lg px-4 py-2.5">
                {importMsg}
              </p>
            )}

            {importRows.length > 0 && (
              <div className="space-y-4">
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F4F7FA] text-slate-600 uppercase">
                      <tr>
                        <th className="p-3">Row</th>
                        <th className="p-3">Approve</th>
                        <th className="p-3">Name / Level</th>
                        <th className="p-3">Direction / Parent</th>
                        <th className="p-3">Ward / PIN / GPS</th>
                        <th className="p-3">Validation Issues</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {importRows.map((r, idx) => {
                        const blocking = r.issues.some((i) =>
                          /Invalid|Missing\/short|Duplicate|Parent ID/.test(i)
                        );
                        return (
                          <tr key={`${r.rowNum}-${r.id}`} className="bg-white">
                            <td className="p-3 font-mono">{r.rowNum}</td>
                            <td className="p-3">
                              <input
                                type="checkbox"
                                disabled={blocking}
                                checked={r.approved}
                                onChange={(e) =>
                                  setImportRows((prev) =>
                                    prev.map((item, i) =>
                                      i === idx
                                        ? { ...item, approved: e.target.checked }
                                        : item
                                    )
                                  )
                                }
                              />
                            </td>
                            <td className="p-3">
                              <p className="font-semibold text-[#0B2545]">{r.name}</p>
                              <p className="text-slate-500">{r.level}</p>
                            </td>
                            <td className="p-3">
                              <p className="uppercase font-semibold">{r.direction}</p>
                              <p className="text-slate-500 font-mono">{r.parentId}</p>
                            </td>
                            <td className="p-3 font-mono">
                              <p>{r.wardRef || '—'} · {r.pinCode || '—'}</p>
                              <p className="text-slate-500">
                                {r.lat ?? '—'}, {r.lng ?? '—'}
                              </p>
                            </td>
                            <td className="p-3">
                              {r.issues.length === 0 ? (
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Clean
                                </span>
                              ) : (
                                <span
                                  className={`inline-flex items-center gap-1 font-medium ${
                                    blocking ? 'text-red-700' : 'text-amber-700'
                                  }`}
                                >
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                  {r.issues.join(', ')}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <button
                  type="button"
                  disabled={publishing}
                  onClick={() => void handlePublishApproved()}
                  className="px-5 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold"
                >
                  {publishing
                    ? 'Publishing to Firestore...'
                    : `Publish Approved Rows (${importRows.filter((r) => r.approved).length})`}
                </button>
              </div>
            )}
          </div>

          {/* Pending Property Approvals */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0B2545]">
              Pending Property Approvals ({pendingProperties.length})
            </h3>
            {pendingProperties.length === 0 ? (
              <p className="text-xs text-slate-500">
                No property submissions awaiting approval right now.
              </p>
            ) : (
              <div className="space-y-3">
                {pendingProperties.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 border border-slate-200 rounded-xl p-4"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#0B2545]">{p.title}</p>
                      <p className="text-xs text-slate-600">
                        {p.category} · {p.priceLabel} · {p.localityName} ({p.direction}) ·{' '}
                        {p.agentName} ({p.agentPhone})
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void handleApproveProperty(p, 'active')}
                        className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold"
                      >
                        Approve &amp; Publish
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleApproveProperty(p, 'archived')}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-semibold"
                      >
                        Archive
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Enquiries (Admin-only PII view) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0B2545]">
              Location Page Enquiries ({enquiries.length})
            </h3>
            {enquiries.length === 0 ? (
              <p className="text-xs text-slate-500">
                No enquiries submitted yet.
              </p>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F4F7FA] text-slate-600 uppercase">
                    <tr>
                      <th className="p-3">Lead</th>
                      <th className="p-3">Locality</th>
                      <th className="p-3">Interest / Message</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {enquiries.map((enq) => (
                      <tr key={enq.id}>
                        <td className="p-3">
                          <p className="font-semibold text-[#0B2545]">{enq.name}</p>
                          <p className="font-mono text-slate-600">{enq.phone}</p>
                        </td>
                        <td className="p-3">{enq.localityName}</td>
                        <td className="p-3">
                          <p className="font-medium">{enq.interest || 'General'}</p>
                          <p className="text-slate-500">{enq.message || '—'}</p>
                        </td>
                        <td className="p-3">
                          <select
                            value={enq.status}
                            onChange={(e) =>
                              void handleEnquiryStatus(
                                enq.id,
                                e.target.value as EnquiryItem['status']
                              )
                            }
                            className="h-8 px-2 rounded border border-slate-300 bg-white"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="closed">Closed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
