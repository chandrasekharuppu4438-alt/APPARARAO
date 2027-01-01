import {
  addDoc,
  collection,
  deleteDoc,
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
  Crosshair,
  Download,
  FileSpreadsheet,
  LogIn,
  LogOut,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import * as XLSX from 'xlsx';
import {
  GUNTUR_DIRECTIONS,
  GUNTUR_GAZETTE_TITLE,
  type GunturCoordStatus,
  type GunturCorpClass,
  type GunturDirection,
  type GunturLevel,
  type GunturLocationNode,
  type GunturPinCodeRecord,
  type GunturWardRecord,
} from '../data/guntur360';
import type { AgentAssignmentRecord } from '../data/mangalagiriTadepalli';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useFirebase } from './FirebaseProvider';
import {
  GunturCityMap,
  type GunturPropertyCategory,
  type GunturPropertyListing,
} from './GunturCityMap';

const GUNTUR_CATEGORIES: GunturPropertyCategory[] = [
  'Apartments',
  'Gated Villas',
  'Open Plots',
  'Commercial',
  'Duplex Homes',
  'Agricultural Land',
  'Rental Properties',
  'Farmland',
];

const VALID_LEVELS: GunturLevel[] = [
  'locality',
  'neighbourhood',
  'colony',
  'layout',
  'street',
];

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

interface ImportLocRow {
  rowNum: number;
  id: string;
  name: string;
  slug: string;
  parentId: string;
  level: GunturLevel;
  corporationClass: GunturCorpClass;
  direction: GunturDirection;
  wardRef: string;
  pinCode: string;
  lat?: number;
  lng?: number;
  source: string;
  issues: string[];
  blocking: boolean;
  approved: boolean;
}

interface ImportWardRow {
  rowNum: number;
  wardNumber: number;
  northBoundary: string;
  southBoundary: string;
  eastBoundary: string;
  westBoundary: string;
  originalText: string;
  mentionedReferences: string[];
  linkedLocalityIds: string[];
  issues: string[];
  approved: boolean;
}

export function GunturAdminView({
  mode,
  locations,
  wards,
  pinCodes,
  properties,
  assignments,
  onDataChanged,
}: {
  mode: 'register' | 'admin';
  locations: GunturLocationNode[];
  wards: GunturWardRecord[];
  pinCodes: GunturPinCodeRecord[];
  properties: GunturPropertyListing[];
  assignments: AgentAssignmentRecord[];
  onDataChanged: () => void;
}) {
  const { authReady, user, isAdmin, signInError, signInWithGoogle, signOut } =
    useFirebase();

  /* ---------------- 13-STEP CASCADING PROPERTY REGISTRATION ---------------- */
  const [corpClass, setCorpClass] = useState<GunturCorpClass>('GUNTUR_CORPORATION_CORE');
  const [propDir, setPropDir] = useState<GunturDirection>('central');
  const [propWard, setPropWard] = useState('');
  const [propLocalityId, setPropLocalityId] = useState('gtr-loc-arundelpet');
  const [propNeighbourhood, setPropNeighbourhood] = useState('');
  const [propColony, setPropColony] = useState('');
  const [propLayout, setPropLayout] = useState('');
  const [propStreet, setPropStreet] = useState('');
  const [propPin, setPropPin] = useState('522002');
  const [propLat, setPropLat] = useState('16.3051');
  const [propLng, setPropLng] = useState('80.4403');
  const [propTitle, setPropTitle] = useState('');
  const [propCategory, setPropCategory] =
    useState<GunturPropertyCategory>('Apartments');
  const [propPriceValue, setPropPriceValue] = useState('');
  const [propPriceLabel, setPropPriceLabel] = useState('');
  const [propAreaSize, setPropAreaSize] = useState('');
  const [propAreaUnit, setPropAreaUnit] =
    useState<GunturPropertyListing['areaUnit']>('sq.yds');
  const [propAgentName, setPropAgentName] = useState('');
  const [propAgentPhone, setPropAgentPhone] = useState('+91 ');
  const [propDesc, setPropDesc] = useState('');
  const [flagMissingLoc, setFlagMissingLoc] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [propSaving, setPropSaving] = useState(false);
  const [propMsg, setPropMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const availableDirs = useMemo(
    () =>
      GUNTUR_DIRECTIONS.filter((d) =>
        corpClass === 'GUNTUR_CORPORATION_CORE' ? !d.isOutsideCorp : Boolean(d.isOutsideCorp)
      ),
    [corpClass]
  );

  const cascadingLocalities = useMemo(
    () =>
      locations.filter(
        (l) =>
          l.active &&
          l.level === 'locality' &&
          l.corporationClass === corpClass &&
          l.direction === propDir
      ),
    [locations, corpClass, propDir]
  );

  const childNodes = useMemo(
    () => locations.filter((l) => l.active && l.parentId === propLocalityId),
    [locations, propLocalityId]
  );
  const childNeighbourhoods = childNodes.filter((l) => l.level === 'neighbourhood');
  const childColonies = childNodes.filter((l) => l.level === 'colony');
  const childLayouts = childNodes.filter((l) => l.level === 'layout');
  const childStreets = childNodes.filter((l) => l.level === 'street');

  useEffect(() => {
    if (availableDirs.length > 0 && !availableDirs.some((d) => d.id === propDir)) {
      setPropDir(availableDirs[0].id);
    }
  }, [corpClass, availableDirs, propDir]);

  useEffect(() => {
    const first = cascadingLocalities[0];
    if (first && !cascadingLocalities.some((l) => l.id === propLocalityId)) {
      setPropLocalityId(first.id);
      setPropPin(first.pinCode || '');
      setPropWard(first.wardRef || '');
      setPropLat(first.lat !== undefined ? String(first.lat) : '');
      setPropLng(first.lng !== undefined ? String(first.lng) : '');
    }
  }, [cascadingLocalities, propLocalityId]);

  const handleSelectLocality = (id: string) => {
    setPropLocalityId(id);
    setPropNeighbourhood('');
    setPropColony('');
    setPropLayout('');
    setPropStreet('');
    const loc = locations.find((l) => l.id === id);
    if (loc) {
      setPropPin(loc.pinCode || '');
      setPropWard(loc.wardRef || '');
      setPropLat(loc.lat !== undefined ? String(loc.lat) : '');
      setPropLng(loc.lng !== undefined ? String(loc.lng) : '');
    }
  };

  const captureBrowserGps = () => {
    if (!navigator.geolocation) {
      setPropMsg({ type: 'err', text: 'Geolocation is not supported in this browser.' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPropLat(pos.coords.latitude.toFixed(6));
        setPropLng(pos.coords.longitude.toFixed(6));
        setPropMsg({ type: 'ok', text: 'Captured live browser GPS coordinates.' });
      },
      () => {
        setPropMsg({
          type: 'err',
          text: 'Location permission denied. Use the interactive map picker or enter GPS manually.',
        });
      }
    );
  };

  const handleRegisterProperty = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setPropMsg(null);
    const loc = locations.find((l) => l.id === propLocalityId && l.active);
    if (!loc) {
      setPropMsg({ type: 'err', text: 'Please select an active verified Guntur locality.' });
      return;
    }
    if (propPin && !/^[1-9][0-9]{5}$/.test(propPin.trim())) {
      setPropMsg({ type: 'err', text: 'PIN code must be a valid 6-digit Indian PIN.' });
      return;
    }
    const knownPin = pinCodes.find((p) => p.pinCode === propPin.trim());
    if (propPin && !knownPin && !flagMissingLoc) {
      setPropMsg({
        type: 'err',
        text: `PIN ${propPin} is not in the Guntur master PIN directory (${pinCodes.length} codes). Check "Flag missing location/PIN for admin review" or verify against guntur.ap.gov.in.`,
      });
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
        state: 'Andhra Pradesh',
        district: 'Guntur District',
        city: 'Guntur',
        corporation:
          corpClass === 'GUNTUR_CORPORATION_CORE'
            ? 'Guntur Municipal Corporation'
            : 'Greater Guntur Property Market',
        corporationClass: corpClass,
        direction: propDir,
        wardRef: propWard.trim().slice(0, 40),
        localityId: loc.id,
        localityName: loc.name,
        neighbourhood: propNeighbourhood.trim().slice(0, 120),
        colony: propColony.trim().slice(0, 120),
        layout: propLayout.trim().slice(0, 120),
        street: propStreet.trim().slice(0, 140),
        pinCode: propPin.trim(),
        coordinateStatus:
          propLat.trim() && propLng.trim() ? 'APPROXIMATE_MARKER' : 'PENDING_GIS_VERIFICATION',
        locationReviewFlag: flagMissingLoc,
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
          ? 'Property published live to Guntur 360° map and locality page.'
          : 'Property submitted for admin review and approval.',
      });
      setPropTitle('');
      setPropPriceValue('');
      setPropPriceLabel('');
      setPropAreaSize('');
      setPropDesc('');
      setFlagMissingLoc(false);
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

  /* ---------------- ADMIN STATE ---------------- */
  const [adminSubTab, setAdminSubTab] = useState<
    'locations' | 'import' | 'wards' | 'agents' | 'approvals' | 'enquiries'
  >('locations');
  const [adminNotice, setAdminNotice] = useState<string | null>(null);
  const [enquiries, setEnquiries] = useState<
    {
      id: string;
      name: string;
      phone: string;
      city?: string;
      localityName: string;
      interest?: string;
      message?: string;
      status: 'new' | 'contacted' | 'closed';
    }[]
  >([]);

  // Add Location state
  const [newName, setNewName] = useState('');
  const [newLevel, setNewLevel] = useState<GunturLevel>('colony');
  const [newCorpClass, setNewCorpClass] =
    useState<GunturCorpClass>('GUNTUR_CORPORATION_CORE');
  const [newDir, setNewDir] = useState<GunturDirection>('central');
  const [newParentId, setNewParentId] = useState('gtr-loc-arundelpet');
  const [newWard, setNewWard] = useState('');
  const [newPin, setNewPin] = useState('522002');
  const [newLat, setNewLat] = useState('');
  const [newLng, setNewLng] = useState('');
  const [newSource, setNewSource] = useState('');

  // Bulk import state
  const [importRows, setImportRows] = useState<ImportLocRow[]>([]);
  const [lastBatchIds, setLastBatchIds] = useState<string[]>([]);
  const [importWardRows, setImportWardRows] = useState<ImportWardRow[]>([]);
  const [publishing, setPublishing] = useState(false);

  // Agent assignment state
  const [agName, setAgName] = useState('');
  const [agPhone, setAgPhone] = useState('+91 ');
  const [agRole, setAgRole] =
    useState<AgentAssignmentRecord['hierarchyRole']>('agent');
  const [agScopeType, setAgScopeType] =
    useState<AgentAssignmentRecord['scopeType']>('locality');
  const [agScopeId, setAgScopeId] = useState('gtr-loc-arundelpet');

  useEffect(() => {
    if (!authReady || !isAdmin || mode !== 'admin') return;
    let alive = true;
    const loadEnq = async () => {
      try {
        const q = query(
          collection(db, 'enquiries'),
          orderBy('createdAt', 'desc'),
          limit(50)
        );
        const snap = await getDocs(q);
        if (!alive) return;
        setEnquiries(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<(typeof enquiries)[number], 'id'>),
          }))
        );
      } catch (err) {
        console.warn('Enquiries read skipped:', err);
      }
    };
    void loadEnq();
    return () => {
      alive = false;
    };
  }, [authReady, isAdmin, mode]);

  const handleSaveNewLocation = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    const slug = slugify(newName);
    const id = `gtr-${newLevel.slice(0, 3)}-${slug}`;
    if (newPin && !/^[1-9][0-9]{5}$/.test(newPin.trim())) {
      setAdminNotice('Invalid 6-digit PIN code.');
      return;
    }
    try {
      const hasGps = Boolean(newLat.trim() && newLng.trim());
      const docData: Record<string, unknown> = {
        id,
        name: newName.trim().slice(0, 120),
        slug,
        parentId: newParentId,
        level: newLevel,
        state: 'Andhra Pradesh',
        district: 'Guntur District',
        city: 'Guntur',
        corporationClass: newCorpClass,
        direction: newDir,
        wardRef: newWard.trim().slice(0, 40),
        pinCode: newPin.trim(),
        pinCodes: newPin.trim() ? [newPin.trim()] : [],
        coordinateStatus: (hasGps
          ? 'APPROXIMATE_MARKER'
          : 'PENDING_GIS_VERIFICATION') as GunturCoordStatus,
        source: (
          newSource.trim() || 'Admin manual entry (pending verification)'
        ).slice(0, 220),
        verificationStatus: newSource.trim() ? 'verified' : 'pending_verification',
        active: true,
        summary: `${newName.trim()} (${newLevel}) in Guntur.`,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (hasGps) {
        docData.lat = Number(newLat);
        docData.lng = Number(newLng);
      }
      await setDoc(doc(db, 'gunturLocations', id), docData);
      setAdminNotice(`Saved ${newName.trim()} (${id}) to Firestore gunturLocations.`);
      setNewName('');
      setNewWard('');
      setNewLat('');
      setNewLng('');
      setNewSource('');
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `gunturLocations/${id}`);
    }
  };

  const handleToggleActiveLocation = async (
    loc: GunturLocationNode,
    nextActive: boolean
  ) => {
    if (!user || !isAdmin) return;
    try {
      if (loc.isFromFirestore) {
        await updateDoc(doc(db, 'gunturLocations', loc.id), {
          active: nextActive,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'gunturLocations', loc.id), {
          id: loc.id,
          name: loc.name,
          slug: loc.slug,
          parentId: loc.parentId,
          level: loc.level,
          state: loc.state,
          district: loc.district,
          city: loc.city,
          corporationClass: loc.corporationClass,
          direction: loc.direction,
          wardRef: loc.wardRef || '',
          pinCode: loc.pinCode || '',
          pinCodes: loc.pinCodes || [],
          coordinateStatus: loc.coordinateStatus,
          source: loc.source,
          verificationStatus: loc.verificationStatus,
          active: nextActive,
          summary: loc.summary,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          ...(loc.lat !== undefined ? { lat: loc.lat } : {}),
          ...(loc.lng !== undefined ? { lng: loc.lng } : {}),
        });
      }
      setAdminNotice(
        nextActive
          ? `Restored ${loc.name}.`
          : `Deactivated ${loc.name} (historical property links preserved).`
      );
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `gunturLocations/${loc.id}`);
    }
  };

  const handleVerifyPendingLocation = async (loc: GunturLocationNode) => {
    if (!isAdmin || !loc.isFromFirestore) return;
    try {
      await updateDoc(doc(db, 'gunturLocations', loc.id), {
        verificationStatus: 'verified',
        updatedAt: serverTimestamp(),
      });
      setAdminNotice(`Approved & verified ${loc.name} for public pages and sitemap.`);
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `gunturLocations/${loc.id}`);
    }
  };

  const handleExportCsv = () => {
    const header =
      'id,name,level,corporationClass,direction,parentId,wardRef,pinCode,lat,lng,coordinateStatus,verificationStatus,active,source';
    const rows = locations.map((l) =>
      [
        l.id,
        `"${l.name.replace(/"/g, '""')}"`,
        l.level,
        l.corporationClass,
        l.direction,
        l.parentId,
        l.wardRef || '',
        l.pinCode || '',
        l.lat ?? '',
        l.lng ?? '',
        l.coordinateStatus,
        l.verificationStatus,
        l.active,
        `"${l.source.replace(/"/g, '""')}"`,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'guntur_360_locations_export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadLocTemplate = () => {
    const csv = [
      'name,level,corporationClass,direction,parentId,wardRef,pinCode,lat,lng,source',
      'Sample Colony,colony,GUNTUR_CORPORATION_CORE,west,gtr-loc-pattabhipuram,,522006,16.308,80.415,Official field survey pending',
      'Sample Layout,layout,GUNTUR_CORPORATION_CORE,north,gtr-loc-gorantla,,522034,16.345,80.442,GMC LP layout verification',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'guntur_locations_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLocFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        wb.Sheets[wb.SheetNames[0]],
        { defval: '' }
      );
      const existingIds = new Set(locations.map((l) => l.id));
      const existingSlugs = new Set(locations.map((l) => l.slug));
      const batchSlugs = new Set<string>();

      const rows: ImportLocRow[] = raw.slice(0, 250).map((r, i) => {
        const name = String(r.name ?? '').trim();
        const level = String(r.level ?? 'colony').trim().toLowerCase() as GunturLevel;
        const corp = (
          String(r.corporationClass ?? 'GUNTUR_CORPORATION_CORE')
            .trim()
            .toUpperCase() === 'GREATER_GUNTUR_PROPERTY_MARKET'
            ? 'GREATER_GUNTUR_PROPERTY_MARKET'
            : 'GUNTUR_CORPORATION_CORE'
        ) as GunturCorpClass;
        const direction = String(r.direction ?? 'central')
          .trim()
          .toLowerCase() as GunturDirection;
        const parentId = String(r.parentId ?? `gtr-dir-${direction}`).trim();
        const wardRef = String(r.wardRef ?? '').trim();
        const pinCode = String(r.pinCode ?? '').trim();
        const lat = String(r.lat ?? '').trim() ? Number(r.lat) : undefined;
        const lng = String(r.lng ?? '').trim() ? Number(r.lng) : undefined;
        const source = String(r.source ?? 'Admin CSV Import (pending audit)').trim();

        const slug = slugify(name);
        const id = `gtr-imp-${slug}`;
        const issues: string[] = [];

        if (!name || name.length < 2) issues.push('Missing name');
        if (!VALID_LEVELS.includes(level)) issues.push('Invalid level');
        if (!GUNTUR_DIRECTIONS.some((d) => d.id === direction))
          issues.push('Invalid direction');
        if (existingIds.has(id) || existingSlugs.has(slug) || batchSlugs.has(slug)) {
          issues.push('Duplicate slug/ID');
        }
        if (pinCode && !/^[1-9][0-9]{5}$/.test(pinCode))
          issues.push('Invalid 6-digit PIN');
        if (!pinCode) issues.push('Missing PIN');
        if (
          lat === undefined ||
          Number.isNaN(lat) ||
          lng === undefined ||
          Number.isNaN(lng)
        ) {
          issues.push('Missing GPS');
        }
        if (wardRef) {
          const m = wardRef.match(/\b(\d+)\b/);
          if (!m || Number(m[1]) < 1 || Number(m[1]) > 76) {
            issues.push('Invalid ward (1–76)');
          }
        }
        if (parentId && !existingIds.has(parentId))
          issues.push('Parent ID not found');
        batchSlugs.add(slug);

        const blocking = issues.some((x) =>
          /Missing name|Invalid|Duplicate|Parent ID/.test(x)
        );
        return {
          rowNum: i + 2,
          id,
          name,
          slug,
          parentId,
          level: VALID_LEVELS.includes(level) ? level : 'colony',
          corporationClass: corp,
          direction: GUNTUR_DIRECTIONS.some((d) => d.id === direction)
            ? direction
            : 'central',
          wardRef,
          pinCode,
          lat: lat !== undefined && !Number.isNaN(lat) ? lat : undefined,
          lng: lng !== undefined && !Number.isNaN(lng) ? lng : undefined,
          source,
          issues,
          blocking,
          approved: !blocking,
        };
      });
      setImportRows(rows);
      setAdminNotice(
        `Parsed ${rows.length} rows. Imported records are staged as pending_verification until reviewed.`
      );
    } catch (err) {
      setAdminNotice(
        `Import parse failed: ${err instanceof Error ? err.message : 'Unsupported file'}`
      );
    }
    e.target.value = '';
  };

  const handlePublishLocations = async () => {
    if (!user || !isAdmin) return;
    const valid = importRows.filter((r) => r.approved && !r.blocking);
    if (valid.length === 0) return;
    setPublishing(true);
    const batchId = `gtr-batch-${Date.now()}`;
    const createdIds: string[] = [];
    try {
      for (const r of valid) {
        const docData: Record<string, unknown> = {
          id: r.id,
          name: r.name.slice(0, 120),
          slug: r.slug.slice(0, 120),
          parentId: r.parentId.slice(0, 100),
          level: r.level,
          state: 'Andhra Pradesh',
          district: 'Guntur District',
          city: 'Guntur',
          corporationClass: r.corporationClass,
          direction: r.direction,
          wardRef: r.wardRef.slice(0, 40),
          pinCode: r.pinCode,
          pinCodes: r.pinCode ? [r.pinCode] : [],
          coordinateStatus:
            r.lat !== undefined && r.lng !== undefined
              ? 'APPROXIMATE_MARKER'
              : 'PENDING_GIS_VERIFICATION',
          source: r.source.slice(0, 220),
          verificationStatus: 'pending_verification',
          active: true,
          summary: `${r.name} (${r.level}) imported pending verification.`,
          batchId,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (r.lat !== undefined) docData.lat = r.lat;
        if (r.lng !== undefined) docData.lng = r.lng;
        await setDoc(doc(db, 'gunturLocations', r.id), docData);
        createdIds.push(r.id);
      }
      setLastBatchIds(createdIds);
      setImportRows([]);
      setAdminNotice(
        `Imported ${createdIds.length} records as pending_verification (Batch ${batchId}).`
      );
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'gunturLocations');
    } finally {
      setPublishing(false);
    }
  };

  const handleRollbackBatch = async () => {
    if (!isAdmin || lastBatchIds.length === 0) return;
    setPublishing(true);
    try {
      for (const id of lastBatchIds) {
        await deleteDoc(doc(db, 'gunturLocations', id));
      }
      setAdminNotice(`Rolled back ${lastBatchIds.length} imported Guntur records.`);
      setLastBatchIds([]);
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'gunturLocations');
    } finally {
      setPublishing(false);
    }
  };

  /* ---------------- 76-WARD GAZETTE CSV/XLSX IMPORTER ---------------- */
  const handleDownloadWardTemplate = () => {
    const csv = [
      'wardNumber,northBoundary,southBoundary,eastBoundary,westBoundary,originalText,mentionedReferences,linkedLocalityIds',
      '1,"Paste exact North boundary","Paste exact South boundary","Paste exact East boundary","Paste exact West boundary","Paste full AP Gazette 15 Sep 2026 (Roc. No. 997422/2026/G1) text","Arundelpet;Brodipet","gtr-loc-arundelpet"',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gmc_76_wards_gazette_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleWardFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        wb.Sheets[wb.SheetNames[0]],
        { defval: '' }
      );
      const parsed: ImportWardRow[] = raw.slice(0, 76).map((r, i) => {
        const num = Number(r.wardNumber ?? 0);
        const northBoundary = String(r.northBoundary ?? '').trim();
        const southBoundary = String(r.southBoundary ?? '').trim();
        const eastBoundary = String(r.eastBoundary ?? '').trim();
        const westBoundary = String(r.westBoundary ?? '').trim();
        const originalText = String(r.originalText ?? '').trim();
        const mentionedReferences = String(r.mentionedReferences ?? '')
          .split(/[;,]/)
          .map((s) => s.trim())
          .filter(Boolean);
        const linkedLocalityIds = String(r.linkedLocalityIds ?? '')
          .split(/[;,]/)
          .map((s) => s.trim())
          .filter(Boolean);
        const issues: string[] = [];
        if (!Number.isInteger(num) || num < 1 || num > 76) {
          issues.push('Ward number must be 1–76');
        }
        if (originalText.length < 15) issues.push('Gazette text too short');
        return {
          rowNum: i + 2,
          wardNumber: num,
          northBoundary,
          southBoundary,
          eastBoundary,
          westBoundary,
          originalText,
          mentionedReferences,
          linkedLocalityIds,
          issues,
          approved: issues.length === 0,
        };
      });
      setImportWardRows(parsed);
      setAdminNotice(`Parsed ${parsed.length} GMC Gazette ward rows.`);
    } catch (err) {
      setAdminNotice(
        `Ward import error: ${err instanceof Error ? err.message : 'Unsupported file'}`
      );
    }
    e.target.value = '';
  };

  const handlePublishWards = async () => {
    if (!user || !isAdmin) return;
    const valid = importWardRows.filter((r) => r.approved && r.issues.length === 0);
    if (valid.length === 0) return;
    setPublishing(true);
    try {
      for (const w of valid) {
        const id = `gtr-ward-${String(w.wardNumber).padStart(2, '0')}`;
        await setDoc(doc(db, 'gunturWards', id), {
          wardNumber: w.wardNumber,
          label: `GMC Ward ${w.wardNumber}`,
          gazetteRef: GUNTUR_GAZETTE_TITLE,
          northBoundary: w.northBoundary.slice(0, 1500),
          southBoundary: w.southBoundary.slice(0, 1500),
          eastBoundary: w.eastBoundary.slice(0, 1500),
          westBoundary: w.westBoundary.slice(0, 1500),
          originalText: w.originalText.slice(0, 4000),
          mentionedReferences: w.mentionedReferences.slice(0, 60),
          linkedLocalityIds: w.linkedLocalityIds.slice(0, 50),
          spatialBoundaryStatus: 'PENDING_GIS_VERIFICATION',
          verificationStatus: 'verified',
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
      }
      setAdminNotice(`Updated ${valid.length} official GMC wards in Firestore.`);
      setImportWardRows([]);
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'gunturWards');
    } finally {
      setPublishing(false);
    }
  };

  /* ---------------- AGENT LOCATION ASSIGNMENT ---------------- */
  const handleAssignAgent = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    const duplicate = assignments.some(
      (a) =>
        a.active &&
        a.agentName.toLowerCase() === agName.trim().toLowerCase() &&
        a.scopeType === agScopeType &&
        a.scopeId === agScopeId
    );
    if (duplicate) {
      setAdminNotice('Duplicate active assignment blocked for this agent and scope.');
      return;
    }
    const targetLoc = locations.find((l) => l.id === agScopeId);
    const scopeLabel = targetLoc?.name ?? agScopeId;
    try {
      await addDoc(collection(db, 'agentAssignments'), {
        userId: '',
        agentName: agName.trim().slice(0, 100),
        agentPhone: agPhone.trim().slice(0, 20),
        hierarchyRole: agRole,
        scopeType: agScopeType,
        scopeId: agScopeId,
        scopeLabel: scopeLabel.slice(0, 120),
        active: true,
        assignedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setAdminNotice(`Assigned ${agName.trim()} (${agRole}) to ${scopeLabel}.`);
      setAgName('');
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'agentAssignments');
    }
  };

  const handleDeactivateAssignment = async (id: string) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'agentAssignments', id), {
        active: false,
        updatedAt: serverTimestamp(),
      });
      setAdminNotice('Deactivated agent assignment.');
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `agentAssignments/${id}`);
    }
  };

  const handlePropertyStatus = async (
    id: string,
    status: 'active' | 'archived' | 'sold'
  ) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'properties', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setAdminNotice(`Updated property status to ${status}.`);
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `properties/${id}`);
    }
  };

  const handleEnquiryStatus = async (
    id: string,
    status: 'new' | 'contacted' | 'closed'
  ) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'enquiries', id), { status });
      setEnquiries((prev) =>
        prev.map((x) => (x.id === id ? { ...x, status } : x))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${id}`);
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
            ? 'Guntur 360° Admin Sign-In Required'
            : 'Agent / Advisor Sign-In Required'}
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          {mode === 'admin'
            ? 'Sign in with an authorized administrator Google account to manage Guntur locations, import the 76-ward Gazette (N/S/E/W boundaries), assign agents, and verify PIN/GIS records.'
            : 'Sign in with Google to register a Guntur property using the 13-step cascading location selector and GPS picker.'}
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

  const pendingProps = properties.filter(
    (p) =>
      p.status === 'pending' &&
      (p.city === 'Guntur' ||
        p.corporationClass === 'GUNTUR_CORPORATION_CORE' ||
        p.corporationClass === 'GREATER_GUNTUR_PROPERTY_MARKET')
  );

  const gunturAssignments = assignments.filter(
    (a) => a.scopeId.startsWith('gtr-')
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F4F7FA] border border-slate-200 rounded-xl px-5 py-3.5 text-sm">
        <div className="flex items-center gap-2.5">
          <span className="font-semibold text-[#0B2545]">
            {user.displayName || user.email}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
              isAdmin ? 'bg-[#0B2545] text-white' : 'bg-sky-100 text-[#0284C7]'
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

      {/* ================== PROPERTY REGISTRATION (13-STEP CASCADE) ================== */}
      {mode === 'register' && (
        <form
          onSubmit={(e) => void handleRegisterProperty(e)}
          className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <PlusCircle className="w-5 h-5 text-[#0284C7]" />
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B2545]">
                  Register Guntur City Property (13-Step Cascade)
                </h2>
                <p className="text-xs text-slate-500">
                  State → District → City → Corporation → Direction → Ward → Locality → Neighbourhood → Colony → Layout → Street → PIN → GPS
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={captureBrowserGps}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:border-[#0284C7] text-xs font-semibold text-slate-700"
              >
                <Crosshair className="w-3.5 h-3.5" /> Use Device GPS
              </button>
              <button
                type="button"
                onClick={() => setShowMapPicker((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2545] text-white text-xs font-semibold"
              >
                {showMapPicker ? 'Hide Map Picker' : 'Pick on Map'}
              </button>
            </div>
          </div>

          {showMapPicker && (
            <GunturCityMap
              locations={locations}
              properties={[]}
              activeDirection={propDir}
              heightClass="h-[320px]"
              pickerMode
              pickedCoords={
                propLat && propLng
                  ? { lat: Number(propLat), lng: Number(propLng) }
                  : null
              }
              onPickCoords={(c) => {
                setPropLat(String(c.lat));
                setPropLng(String(c.lng));
              }}
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">1. State</span>
              <input
                value="Andhra Pradesh"
                readOnly
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-600"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">2. District</span>
              <input
                value="Guntur District"
                readOnly
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-600"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">3. City</span>
              <input
                value="Guntur"
                readOnly
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-600"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">4. Corporation Class *</span>
              <select
                value={corpClass}
                onChange={(e) => setCorpClass(e.target.value as GunturCorpClass)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                <option value="GUNTUR_CORPORATION_CORE">
                  GMC Core (Inside Corporation)
                </option>
                <option value="GREATER_GUNTUR_PROPERTY_MARKET">
                  Greater Market (Outside GMC)
                </option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-slate-700">5. Direction Group *</span>
              <select
                value={propDir}
                onChange={(e) => setPropDir(e.target.value as GunturDirection)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                {availableDirs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">
                6. Ward (1–76, optional until Gazette loaded)
              </span>
              <select
                value={propWard}
                onChange={(e) => setPropWard(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                <option value="">Pending Gazette verification</option>
                {wards.map((w) => (
                  <option key={w.id} value={w.label}>
                    {w.label} ({w.verificationStatus === 'verified' ? 'Verified' : 'Pending'})
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 lg:col-span-2">
              <span className="font-semibold text-slate-700">
                7. Locality (Active Only) *
              </span>
              <select
                value={propLocalityId}
                onChange={(e) => handleSelectLocality(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                {cascadingLocalities.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.pinCode || 'PIN pending'})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-slate-700">8. Neighbourhood</span>
              <input
                list="gtr-nb-list"
                value={propNeighbourhood}
                onChange={(e) => setPropNeighbourhood(e.target.value)}
                placeholder="Select or type neighbourhood"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
              <datalist id="gtr-nb-list">
                {childNeighbourhoods.map((n) => (
                  <option key={n.id} value={n.name} />
                ))}
              </datalist>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">9. Colony</span>
              <input
                list="gtr-col-list"
                value={propColony}
                onChange={(e) => setPropColony(e.target.value)}
                placeholder="Colony name"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
              <datalist id="gtr-col-list">
                {childColonies.map((n) => (
                  <option key={n.id} value={n.name} />
                ))}
              </datalist>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">10. Layout</span>
              <input
                list="gtr-lay-list"
                value={propLayout}
                onChange={(e) => setPropLayout(e.target.value)}
                placeholder="APCRDA / LP layout"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
              <datalist id="gtr-lay-list">
                {childLayouts.map((n) => (
                  <option key={n.id} value={n.name} />
                ))}
              </datalist>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">11. Street / Road</span>
              <input
                list="gtr-st-list"
                value={propStreet}
                onChange={(e) => setPropStreet(e.target.value)}
                placeholder="Street or landmark road"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
              <datalist id="gtr-st-list">
                {childStreets.map((n) => (
                  <option key={n.id} value={n.name} />
                ))}
              </datalist>
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-slate-700">12. PIN Code *</span>
              <input
                value={propPin}
                onChange={(e) => setPropPin(e.target.value)}
                maxLength={6}
                placeholder="522002"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">13a. Latitude (GPS)</span>
              <input
                value={propLat}
                onChange={(e) => setPropLat(e.target.value)}
                placeholder="16.3051"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">13b. Longitude (GPS)</span>
              <input
                value={propLng}
                onChange={(e) => setPropLng(e.target.value)}
                placeholder="80.4403"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
              />
            </label>
            <label className="flex items-center gap-2 pt-5 text-slate-700 font-medium">
              <input
                type="checkbox"
                checked={flagMissingLoc}
                onChange={(e) => setFlagMissingLoc(e.target.checked)}
              />
              Flag missing location/PIN for admin review
            </label>
          </div>

          <hr className="border-slate-100" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <label className="space-y-1 md:col-span-2">
              <span className="font-semibold text-slate-700 text-xs">
                Property Title *
              </span>
              <input
                required
                value={propTitle}
                onChange={(e) => setPropTitle(e.target.value)}
                placeholder="e.g., 3 BHK Flat in Brodipet 4th Lane"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Category *</span>
              <select
                value={propCategory}
                onChange={(e) =>
                  setPropCategory(e.target.value as GunturPropertyCategory)
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                {GUNTUR_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">
                Numeric Price (INR) *
              </span>
              <input
                required
                type="number"
                min="1"
                value={propPriceValue}
                onChange={(e) => setPropPriceValue(e.target.value)}
                placeholder="7200000"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">
                Price Label *
              </span>
              <input
                required
                value={propPriceLabel}
                onChange={(e) => setPropPriceLabel(e.target.value)}
                placeholder="₹72 Lakhs"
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
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700 text-xs">Unit</span>
                <select
                  value={propAreaUnit}
                  onChange={(e) =>
                    setPropAreaUnit(
                      e.target.value as GunturPropertyListing['areaUnit']
                    )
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
              <span className="font-semibold text-slate-700 text-xs">
                Assigned Agent *
              </span>
              <input
                required
                value={propAgentName}
                onChange={(e) => setPropAgentName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">
                Agent Phone *
              </span>
              <input
                required
                value={propAgentPhone}
                onChange={(e) => setPropAgentPhone(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
              />
            </label>
            <label className="space-y-1 md:col-span-2 lg:col-span-3">
              <span className="font-semibold text-slate-700 text-xs">
                Description
              </span>
              <textarea
                rows={2}
                value={propDesc}
                onChange={(e) => setPropDesc(e.target.value)}
                className="w-full p-3 rounded-lg border border-slate-300"
              />
            </label>
          </div>

          {propMsg && (
            <p
              className={`text-xs font-medium px-4 py-3 rounded-lg border ${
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
            className="px-6 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-sm font-semibold"
          >
            {propSaving
              ? 'Saving...'
              : isAdmin
              ? 'Publish Active Property'
              : 'Submit for Admin Approval'}
          </button>
        </form>
      )}

      {/* ================== ADMIN DASHBOARD: GUNTUR LOCATION MANAGEMENT ================== */}
      {mode === 'admin' && !isAdmin && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-sm text-amber-900">
          Your account has <strong>Agent</strong> access. Master 76-ward Gazette imports,
          PIN verification, location management, and agent assignments are restricted to
          verified administrators.
        </div>
      )}

      {mode === 'admin' && isAdmin && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['locations', 'Manage Locations'],
                ['import', 'CSV / Excel Bulk Import'],
                ['wards', '76-Ward Gazette Import'],
                ['agents', `Agent Assignments (${gunturAssignments.length})`],
                ['approvals', `Approvals (${pendingProps.length})`],
                ['enquiries', `Enquiries (${enquiries.length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setAdminSubTab(id)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  adminSubTab === id
                    ? 'bg-[#0B2545] text-white border-[#0B2545]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7]'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleExportCsv}
              className="ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-[#0284C7]"
            >
              <Download className="w-3.5 h-3.5" /> Export All CSV
            </button>
          </div>

          {adminNotice && (
            <div className="bg-sky-50 border border-sky-200 text-[#0B2545] text-xs font-medium px-4 py-2.5 rounded-lg">
              {adminNotice}
            </div>
          )}

          {/* Sub-tab: Add / Verify / Deactivate / Restore Locations */}
          {adminSubTab === 'locations' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => void handleSaveNewLocation(e)}
                className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs"
              >
                <h3 className="font-display text-lg font-bold text-[#0B2545]">
                  Add Guntur Locality / Neighbourhood / Colony / Layout / Street
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <input
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Location Name *"
                    className="h-10 px-3 rounded-lg border border-slate-300"
                  />
                  <select
                    value={newLevel}
                    onChange={(e) => setNewLevel(e.target.value as GunturLevel)}
                    className="h-10 px-3 rounded-lg border border-slate-300 bg-white"
                  >
                    {VALID_LEVELS.map((lv) => (
                      <option key={lv} value={lv}>
                        {lv}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newCorpClass}
                    onChange={(e) =>
                      setNewCorpClass(e.target.value as GunturCorpClass)
                    }
                    className="h-10 px-3 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="GUNTUR_CORPORATION_CORE">
                      GUNTUR_CORPORATION_CORE
                    </option>
                    <option value="GREATER_GUNTUR_PROPERTY_MARKET">
                      GREATER_GUNTUR_PROPERTY_MARKET
                    </option>
                  </select>
                  <select
                    value={newDir}
                    onChange={(e) => setNewDir(e.target.value as GunturDirection)}
                    className="h-10 px-3 rounded-lg border border-slate-300 bg-white"
                  >
                    {GUNTUR_DIRECTIONS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newParentId}
                    onChange={(e) => setNewParentId(e.target.value)}
                    className="h-10 px-3 rounded-lg border border-slate-300 bg-white"
                  >
                    {locations
                      .filter((l) =>
                        ['direction', 'locality', 'neighbourhood'].includes(l.level)
                      )
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.level})
                        </option>
                      ))}
                  </select>
                  <input
                    value={newWard}
                    onChange={(e) => setNewWard(e.target.value)}
                    placeholder="Ward Ref (e.g. GMC Ward 12)"
                    className="h-10 px-3 rounded-lg border border-slate-300"
                  />
                  <input
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    maxLength={6}
                    placeholder="PIN Code"
                    className="h-10 px-3 rounded-lg border border-slate-300 font-mono"
                  />
                  <input
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    placeholder="Verification source"
                    className="h-10 px-3 rounded-lg border border-slate-300"
                  />
                  <input
                    value={newLat}
                    onChange={(e) => setNewLat(e.target.value)}
                    placeholder="Latitude (optional)"
                    className="h-10 px-3 rounded-lg border border-slate-300 font-mono"
                  />
                  <input
                    value={newLng}
                    onChange={(e) => setNewLng(e.target.value)}
                    placeholder="Longitude (optional)"
                    className="h-10 px-3 rounded-lg border border-slate-300 font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#0B2545] hover:bg-[#0284C7] text-white text-xs font-semibold"
                >
                  Save to Firestore gunturLocations
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 overflow-x-auto">
                <h3 className="font-display text-base font-bold text-[#0B2545]">
                  Active &amp; Deactivated Guntur Locations (
                  {locations.filter((l) => VALID_LEVELS.includes(l.level)).length})
                </h3>
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F4F7FA] text-slate-600 uppercase">
                    <tr>
                      <th className="p-2.5">Name / Level</th>
                      <th className="p-2.5">Classification</th>
                      <th className="p-2.5">PIN / Ward</th>
                      <th className="p-2.5">GPS</th>
                      <th className="p-2.5">Status</th>
                      <th className="p-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {locations
                      .filter((l) => VALID_LEVELS.includes(l.level))
                      .map((loc) => (
                        <tr
                          key={loc.id}
                          className={loc.active ? '' : 'bg-slate-50 opacity-70'}
                        >
                          <td className="p-2.5">
                            <p className="font-semibold text-[#0B2545]">{loc.name}</p>
                            <p className="text-[11px] text-slate-400">
                              {loc.level} · {loc.id}
                            </p>
                          </td>
                          <td className="p-2.5 font-mono text-[10px]">
                            {loc.corporationClass}
                          </td>
                          <td className="p-2.5 font-mono">
                            {loc.pinCode || '—'} · {loc.wardRef || 'Pending'}
                          </td>
                          <td className="p-2.5 font-mono">
                            {loc.lat !== undefined && loc.lng !== undefined
                              ? `${loc.lat}, ${loc.lng}`
                              : 'Pending'}
                          </td>
                          <td className="p-2.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                !loc.active
                                  ? 'bg-slate-200 text-slate-700'
                                  : loc.verificationStatus === 'verified'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-800'
                              }`}
                            >
                              {loc.active ? loc.verificationStatus : 'inactive'}
                            </span>
                          </td>
                          <td className="p-2.5 text-right space-x-1.5 whitespace-nowrap">
                            {loc.isFromFirestore &&
                              loc.verificationStatus === 'pending_verification' && (
                                <button
                                  type="button"
                                  onClick={() => void handleVerifyPendingLocation(loc)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px] font-semibold"
                                >
                                  <CheckCircle2 className="w-3 h-3" /> Verify
                                </button>
                              )}
                            <button
                              type="button"
                              onClick={() =>
                                void handleToggleActiveLocation(loc, !loc.active)
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 text-[11px] font-semibold hover:border-[#0284C7]"
                            >
                              {loc.active ? (
                                <>
                                  <Trash2 className="w-3 h-3" /> Deactivate
                                </>
                              ) : (
                                <>
                                  <RotateCcw className="w-3 h-3" /> Restore
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sub-tab: Bulk Location CSV / XLSX Import with Rollback */}
          {adminSubTab === 'import' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <FileSpreadsheet className="w-5 h-5 text-[#16A34A]" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B2545]">
                      Bulk Import Guntur Locations (CSV / XLSX)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Validates duplicates, PINs, parent IDs, wards 1–76, and GPS. Staged as
                      pending_verification with one-click rollback.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadLocTemplate}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" /> Sample CSV
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B2545] text-white text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Upload File
                    <input
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      onChange={(e) => void handleLocFileUpload(e)}
                      className="hidden"
                    />
                  </label>
                  {lastBatchIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleRollbackBatch()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Rollback Last Batch (
                      {lastBatchIds.length})
                    </button>
                  )}
                </div>
              </div>

              {importRows.length > 0 && (
                <div className="space-y-4 overflow-x-auto">
                  <table className="w-full text-xs text-left border border-slate-200 rounded-xl overflow-hidden">
                    <thead className="bg-[#F4F7FA] text-slate-600 uppercase">
                      <tr>
                        <th className="p-2.5">Row</th>
                        <th className="p-2.5">Import</th>
                        <th className="p-2.5">Name / Level</th>
                        <th className="p-2.5">Class / Direction</th>
                        <th className="p-2.5">PIN / GPS</th>
                        <th className="p-2.5">Validation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {importRows.map((r, i) => (
                        <tr key={`${r.rowNum}-${r.id}`}>
                          <td className="p-2.5 font-mono">{r.rowNum}</td>
                          <td className="p-2.5">
                            <input
                              type="checkbox"
                              disabled={r.blocking}
                              checked={r.approved}
                              onChange={(e) =>
                                setImportRows((prev) =>
                                  prev.map((x, idx) =>
                                    idx === i
                                      ? { ...x, approved: e.target.checked }
                                      : x
                                  )
                                )
                              }
                            />
                          </td>
                          <td className="p-2.5 font-semibold">
                            {r.name} ({r.level})
                          </td>
                          <td className="p-2.5">
                            {r.corporationClass} · {r.direction}
                          </td>
                          <td className="p-2.5 font-mono">
                            {r.pinCode || '—'} · {r.lat ?? '—'}, {r.lng ?? '—'}
                          </td>
                          <td className="p-2.5">
                            {r.issues.length === 0 ? (
                              <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Clean
                              </span>
                            ) : (
                              <span
                                className={`font-medium inline-flex items-center gap-1 ${
                                  r.blocking ? 'text-red-700' : 'text-amber-700'
                                }`}
                              >
                                <AlertTriangle className="w-3.5 h-3.5" />{' '}
                                {r.issues.join(', ')}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button
                    type="button"
                    disabled={publishing}
                    onClick={() => void handlePublishLocations()}
                    className="px-5 py-2.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold"
                  >
                    {publishing
                      ? 'Importing...'
                      : `Stage Valid Rows as Pending Verification (${
                          importRows.filter((r) => r.approved).length
                        })`}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Sub-tab: 76-Ward Gazette Importer */}
          {adminSubTab === 'wards' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B2545]">
                    Official 76-Ward Gazette Import (AP Gazette 15 Sep 2026)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Notification Roc. No. 997422/2026/G1 · Upload ward numbers (1–76) with
                    exact North, South, East, West boundary descriptions and original Gazette text.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadWardTemplate}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" /> 76-Ward Template
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B2545] text-white text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Upload Wards CSV/XLSX
                    <input
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      onChange={(e) => void handleWardFileUpload(e)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              {importWardRows.length > 0 && (
                <div className="space-y-4">
                  <div className="max-h-80 overflow-y-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#F4F7FA] text-slate-600 sticky top-0">
                        <tr>
                          <th className="p-2.5">Ward</th>
                          <th className="p-2.5">N / S / E / W Boundaries</th>
                          <th className="p-2.5">Gazette Text</th>
                          <th className="p-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {importWardRows.map((w) => (
                          <tr key={w.rowNum}>
                            <td className="p-2.5 font-mono font-bold">
                              #{w.wardNumber}
                            </td>
                            <td className="p-2.5 text-[11px] text-slate-600 max-w-xs">
                              {['N', 'S', 'E', 'W']
                                .map((dir, idx) =>
                                  [
                                    w.northBoundary,
                                    w.southBoundary,
                                    w.eastBoundary,
                                    w.westBoundary,
                                  ][idx]
                                    ? `${dir}: ok`
                                    : `${dir}: —`
                                )
                                .join(' · ')}
                            </td>
                            <td className="p-2.5 line-clamp-2">
                              {w.originalText}
                            </td>
                            <td className="p-2.5">
                              {w.issues.length === 0 ? (
                                <span className="text-emerald-700 font-semibold">
                                  Ready
                                </span>
                              ) : (
                                <span className="text-red-700">
                                  {w.issues.join(', ')}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <button
                    type="button"
                    disabled={publishing}
                    onClick={() => void handlePublishWards()}
                    className="px-5 py-2.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold"
                  >
                    Save Verified Wards to Firestore (
                    {importWardRows.filter((w) => w.issues.length === 0).length})
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Sub-tab: Agent Location Assignments */}
          {adminSubTab === 'agents' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => void handleAssignAgent(e)}
                className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-[#0284C7]" />
                  <h3 className="font-display text-lg font-bold text-[#0B2545]">
                    Assign Team Hierarchy (Chairman → Senior Mgmt → Manager → Agent)
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                  <input
                    required
                    value={agName}
                    onChange={(e) => setAgName(e.target.value)}
                    placeholder="Full Name *"
                    className="h-10 px-3 rounded-lg border border-slate-300"
                  />
                  <input
                    value={agPhone}
                    onChange={(e) => setAgPhone(e.target.value)}
                    placeholder="Phone"
                    className="h-10 px-3 rounded-lg border border-slate-300 font-mono"
                  />
                  <select
                    value={agRole}
                    onChange={(e) =>
                      setAgRole(
                        e.target.value as AgentAssignmentRecord['hierarchyRole']
                      )
                    }
                    className="h-10 px-3 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="chairman">Chairman</option>
                    <option value="senior_management">Senior Management</option>
                    <option value="manager">Manager</option>
                    <option value="agent">Agent</option>
                  </select>
                  <select
                    value={agScopeType}
                    onChange={(e) =>
                      setAgScopeType(
                        e.target.value as AgentAssignmentRecord['scopeType']
                      )
                    }
                    className="h-10 px-3 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="corporation">Corporation</option>
                    <option value="direction">Direction</option>
                    <option value="ward">Ward</option>
                    <option value="locality">Locality</option>
                    <option value="colony">Colony</option>
                    <option value="layout">Layout</option>
                  </select>
                  <select
                    value={agScopeId}
                    onChange={(e) => setAgScopeId(e.target.value)}
                    className="h-10 px-3 rounded-lg border border-slate-300 bg-white"
                  >
                    {locations
                      .filter((l) => l.active)
                      .map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name} ({l.level})
                        </option>
                      ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#0B2545] hover:bg-[#0284C7] text-white text-xs font-semibold"
                >
                  Save Assignment (Duplicate-Protected)
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto">
                <h3 className="font-display text-base font-bold text-[#0B2545] mb-3">
                  Active Guntur Assignments ({gunturAssignments.length})
                </h3>
                {gunturAssignments.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No Guntur team assignments yet. Use the form above to assign advisors.
                  </p>
                ) : (
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F4F7FA] text-slate-600 uppercase">
                      <tr>
                        <th className="p-2.5">Name</th>
                        <th className="p-2.5">Role</th>
                        <th className="p-2.5">Scope</th>
                        <th className="p-2.5">Status</th>
                        <th className="p-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {gunturAssignments.map((a) => (
                        <tr key={a.id}>
                          <td className="p-2.5 font-semibold text-[#0B2545]">
                            {a.agentName}
                            {a.agentPhone ? ` · ${a.agentPhone}` : ''}
                          </td>
                          <td className="p-2.5 uppercase text-[10px] font-bold">
                            {a.hierarchyRole.replace(/_/g, ' ')}
                          </td>
                          <td className="p-2.5">
                            {a.scopeLabel} ({a.scopeType})
                          </td>
                          <td className="p-2.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                a.active
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {a.active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="p-2.5 text-right">
                            {a.active && (
                              <button
                                type="button"
                                onClick={() => void handleDeactivateAssignment(a.id)}
                                className="px-2.5 py-1 rounded border border-slate-300 text-[11px] font-semibold hover:border-red-400 hover:text-red-600"
                              >
                                Remove
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* Sub-tab: Property Approvals */}
          {adminSubTab === 'approvals' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-[#0B2545]">
                Pending Guntur Property Approvals ({pendingProps.length})
              </h3>
              {pendingProps.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No pending Guntur property submissions right now.
                </p>
              ) : (
                <div className="space-y-3">
                  {pendingProps.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-sm text-[#0B2545]">{p.title}</p>
                        <p className="text-slate-600">
                          {p.category} · {p.priceLabel} · {p.localityName} ({p.pinCode || 'PIN pending'})
                        </p>
                        {p.locationReviewFlag && (
                          <span className="inline-block px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold text-[10px]">
                            Flagged for missing location / PIN review
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => void handlePropertyStatus(p.id, 'active')}
                          className="px-3 py-1.5 rounded-lg bg-[#16A34A] text-white font-semibold"
                        >
                          Approve Live
                        </button>
                        <button
                          type="button"
                          onClick={() => void handlePropertyStatus(p.id, 'archived')}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-semibold"
                        >
                          Archive
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Sub-tab: Enquiries */}
          {adminSubTab === 'enquiries' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto space-y-3">
              <h3 className="font-display text-base font-bold text-[#0B2545]">
                Recent Enquiries ({enquiries.length})
              </h3>
              {enquiries.length === 0 ? (
                <p className="text-xs text-slate-500">No enquiries submitted yet.</p>
              ) : (
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#F4F7FA] text-slate-600 uppercase">
                    <tr>
                      <th className="p-2.5">Lead</th>
                      <th className="p-2.5">Locality</th>
                      <th className="p-2.5">Interest / Note</th>
                      <th className="p-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {enquiries.map((q) => (
                      <tr key={q.id}>
                        <td className="p-2.5">
                          <p className="font-semibold text-[#0B2545]">{q.name}</p>
                          <p className="font-mono text-[11px] text-slate-500">
                            {q.phone}
                          </p>
                        </td>
                        <td className="p-2.5">
                          {q.localityName}
                          {q.city ? ` (${q.city})` : ''}
                        </td>
                        <td className="p-2.5 max-w-xs text-slate-600">
                          {q.interest ? `${q.interest}: ` : ''}
                          {q.message || '—'}
                        </td>
                        <td className="p-2.5">
                          <select
                            value={q.status}
                            onChange={(e) =>
                              void handleEnquiryStatus(
                                q.id,
                                e.target.value as 'new' | 'contacted' | 'closed'
                              )
                            }
                            className="h-8 px-2 rounded border border-slate-300 bg-white text-[11px]"
                          >
                            <option value="new">new</option>
                            <option value="contacted">contacted</option>
                            <option value="closed">closed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
