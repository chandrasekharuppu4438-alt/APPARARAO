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
  MTMC_DIRECTIONS,
  MTMC_GAZETTE_TITLE,
  type AgentAssignmentRecord,
  type CoordinateStatus,
  type MtmcCorpClass,
  type MtmcDirection,
  type MtmcLevel,
  type MtmcLocationNode,
  type MtmcPinCodeRecord,
  type MtmcPropertyCategory,
  type MtmcPropertyListing,
  type MtmcWardRecord,
} from '../data/mangalagiriTadepalli';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useFirebase } from './FirebaseProvider';
import { MtmcCityMap } from './MtmcCityMap';

const MTMC_CATEGORIES: MtmcPropertyCategory[] = [
  'Apartments',
  'Gated Villas',
  'Open Plots',
  'Commercial',
  'Duplex Homes',
  'Agricultural Land',
  'Rental Properties',
  'Farmland',
];

const VALID_LEVELS: MtmcLevel[] = [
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
  level: MtmcLevel;
  corporationClass: MtmcCorpClass;
  direction: MtmcDirection;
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
  boundaryText: string;
  mentionedSettlements: string[];
  mentionedRoadsLandmarks: string[];
  linkedLocalityIds: string[];
  issues: string[];
  approved: boolean;
}

export function MtmcAdminView({
  mode,
  locations,
  wards,
  pinCodes,
  properties,
  assignments,
  onDataChanged,
}: {
  mode: 'register' | 'admin';
  locations: MtmcLocationNode[];
  wards: MtmcWardRecord[];
  pinCodes: MtmcPinCodeRecord[];
  properties: MtmcPropertyListing[];
  assignments: AgentAssignmentRecord[];
  onDataChanged: () => void;
}) {
  const { authReady, user, isAdmin, signInError, signInWithGoogle, signOut } =
    useFirebase();

  /* ---------------- 13-STEP CASCADING PROPERTY REGISTRATION ---------------- */
  const [corpClass, setCorpClass] = useState<MtmcCorpClass>('MTMC_CORE');
  const [propDir, setPropDir] = useState<MtmcDirection>('central_mangalagiri');
  const [propWard, setPropWard] = useState('');
  const [propLocalityId, setPropLocalityId] = useState('mtmc-loc-mangalagiri');
  const [propNeighbourhood, setPropNeighbourhood] = useState('');
  const [propColony, setPropColony] = useState('');
  const [propLayout, setPropLayout] = useState('');
  const [propStreet, setPropStreet] = useState('');
  const [propPin, setPropPin] = useState('522503');
  const [propLat, setPropLat] = useState('16.4346');
  const [propLng, setPropLng] = useState('80.5662');
  const [propTitle, setPropTitle] = useState('');
  const [propCategory, setPropCategory] =
    useState<MtmcPropertyCategory>('Open Plots');
  const [propPriceValue, setPropPriceValue] = useState('');
  const [propPriceLabel, setPropPriceLabel] = useState('');
  const [propAreaSize, setPropAreaSize] = useState('');
  const [propAreaUnit, setPropAreaUnit] =
    useState<MtmcPropertyListing['areaUnit']>('sq.yds');
  const [propAgentName, setPropAgentName] = useState('');
  const [propAgentPhone, setPropAgentPhone] = useState('+91 ');
  const [propDesc, setPropDesc] = useState('');
  const [flagMissingLoc, setFlagMissingLoc] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [propSaving, setPropSaving] = useState(false);
  const [propMsg, setPropMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Filtered cascading lists (active locations only!)
  const availableDirs = useMemo(
    () =>
      MTMC_DIRECTIONS.filter((d) =>
        corpClass === 'MTMC_CORE' ? !d.isOutsideCorp : Boolean(d.isOutsideCorp)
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
    if (!availableDirs.some((d) => d.id === propDir)) {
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
          text: 'Location permission denied. You can click the map picker or type GPS manually.',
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
      setPropMsg({ type: 'err', text: 'Please select an active verified locality.' });
      return;
    }
    if (propPin && !/^[1-9][0-9]{5}$/.test(propPin.trim())) {
      setPropMsg({ type: 'err', text: 'PIN code must be a valid 6-digit Indian PIN.' });
      return;
    }
    // Check PIN relationship warning (soft validation if master PIN exists)
    const knownPin = pinCodes.find((p) => p.pinCode === propPin.trim());
    if (propPin && !knownPin && !flagMissingLoc) {
      setPropMsg({
        type: 'err',
        text: `PIN ${propPin} is not in the MTMC master PIN table yet. Check "Flag missing location/PIN for admin review" or verify against India Post.`,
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
        city: 'Mangalagiri-Tadepalli',
        corporation:
          corpClass === 'MTMC_CORE'
            ? 'Mangalagiri–Tadepalli Municipal Corporation'
            : 'Greater Mangalagiri Market',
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
          propLat.trim() && propLng.trim() ? 'approximate_marker' : 'pending_gis',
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
          ? 'Property published live to Mangalagiri–Tadepalli map and locality page.'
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
    { id: string; name: string; phone: string; localityName: string; interest?: string; message?: string; status: 'new' | 'contacted' | 'closed' }[]
  >([]);

  // Add/Edit Location state
  const [newName, setNewName] = useState('');
  const [newLevel, setNewLevel] = useState<MtmcLevel>('colony');
  const [newCorpClass, setNewCorpClass] = useState<MtmcCorpClass>('MTMC_CORE');
  const [newDir, setNewDir] = useState<MtmcDirection>('central_mangalagiri');
  const [newParentId, setNewParentId] = useState('mtmc-loc-mangalagiri');
  const [newWard, setNewWard] = useState('');
  const [newPin, setNewPin] = useState('522503');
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
  const [agRole, setAgRole] = useState<AgentAssignmentRecord['hierarchyRole']>('agent');
  const [agScopeType, setAgScopeType] =
    useState<AgentAssignmentRecord['scopeType']>('locality');
  const [agScopeId, setAgScopeId] = useState('mtmc-loc-mangalagiri');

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
    const id = `mtmc-${newLevel.slice(0, 3)}-${slug}`;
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
        city: 'Mangalagiri-Tadepalli',
        corporationClass: newCorpClass,
        direction: newDir,
        wardRef: newWard.trim().slice(0, 40),
        pinCode: newPin.trim(),
        pinCodes: newPin.trim() ? [newPin.trim()] : [],
        coordinateStatus: (hasGps ? 'approximate_marker' : 'pending_gis') as CoordinateStatus,
        source: (newSource.trim() || 'Admin manual entry (pending verification)').slice(0, 220),
        verificationStatus: newSource.trim() ? 'verified' : 'pending_verification',
        active: true,
        summary: `${newName.trim()} (${newLevel}) in Mangalagiri–Tadepalli.`,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (hasGps) {
        docData.lat = Number(newLat);
        docData.lng = Number(newLng);
      }
      await setDoc(doc(db, 'mtmcLocations', id), docData);
      setAdminNotice(`Saved ${newName.trim()} (${id}) to Firestore mtmcLocations.`);
      setNewName('');
      setNewWard('');
      setNewLat('');
      setNewLng('');
      setNewSource('');
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `mtmcLocations/${id}`);
    }
  };

  const handleToggleActiveLocation = async (loc: MtmcLocationNode, nextActive: boolean) => {
    if (!user || !isAdmin) return;
    try {
      await setDoc(
        doc(db, 'mtmcLocations', loc.id),
        {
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
        },
        { merge: true }
      );
      setAdminNotice(
        nextActive
          ? `Restored ${loc.name}.`
          : `Deactivated ${loc.name} (historical property links preserved).`
      );
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `mtmcLocations/${loc.id}`);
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
    a.download = 'mtmc_locations_export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadLocTemplate = () => {
    const csv = [
      'name,level,corporationClass,direction,parentId,wardRef,pinCode,lat,lng,source',
      'Sample Colony,colony,MTMC_CORE,central_mangalagiri,mtmc-loc-mangalagiri,,522503,16.435,80.567,Official survey pending',
      'Sample Layout,layout,MTMC_CORE,south,mtmc-loc-kaza,,522503,16.39,80.541,APCRDA layout approval',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mtmc_locations_template.csv';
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

      const rows: ImportLocRow[] = raw.slice(0, 200).map((r, i) => {
        const name = String(r.name ?? '').trim();
        const level = String(r.level ?? 'colony').trim().toLowerCase() as MtmcLevel;
        const corp = (
          String(r.corporationClass ?? 'MTMC_CORE').trim().toUpperCase() ===
          'GREATER_MANGALAGIRI_MARKET'
            ? 'GREATER_MANGALAGIRI_MARKET'
            : 'MTMC_CORE'
        ) as MtmcCorpClass;
        const direction = String(r.direction ?? 'central_mangalagiri')
          .trim()
          .toLowerCase() as MtmcDirection;
        const parentId = String(r.parentId ?? `mtmc-dir-${direction}`).trim();
        const wardRef = String(r.wardRef ?? '').trim();
        const pinCode = String(r.pinCode ?? '').trim();
        const lat = String(r.lat ?? '').trim() ? Number(r.lat) : undefined;
        const lng = String(r.lng ?? '').trim() ? Number(r.lng) : undefined;
        const source = String(r.source ?? 'Admin CSV Import (pending audit)').trim();

        const slug = slugify(name);
        const id = `mtmc-imp-${slug}`;
        const issues: string[] = [];

        if (!name || name.length < 2) issues.push('Missing name');
        if (!VALID_LEVELS.includes(level)) issues.push('Invalid level');
        if (!MTMC_DIRECTIONS.some((d) => d.id === direction)) issues.push('Invalid direction');
        if (existingIds.has(id) || existingSlugs.has(slug) || batchSlugs.has(slug)) {
          issues.push('Duplicate slug/ID');
        }
        if (pinCode && !/^[1-9][0-9]{5}$/.test(pinCode)) issues.push('Invalid 6-digit PIN');
        if (!pinCode) issues.push('Missing PIN');
        if (lat === undefined || Number.isNaN(lat) || lng === undefined || Number.isNaN(lng)) {
          issues.push('Missing GPS');
        }
        if (wardRef) {
          const m = wardRef.match(/\b(\d+)\b/);
          if (!m || Number(m[1]) < 1 || Number(m[1]) > 62) {
            issues.push('Invalid ward (1–62)');
          }
        }
        if (parentId && !existingIds.has(parentId)) issues.push('Parent ID not found');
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
          direction: MTMC_DIRECTIONS.some((d) => d.id === direction)
            ? direction
            : 'central_mangalagiri',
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
      setAdminNotice(`Parsed ${rows.length} rows. Unverified rows stay pending review.`);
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
    const batchId = `batch-${Date.now()}`;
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
          city: 'Mangalagiri-Tadepalli',
          corporationClass: r.corporationClass,
          direction: r.direction,
          wardRef: r.wardRef.slice(0, 40),
          pinCode: r.pinCode,
          pinCodes: r.pinCode ? [r.pinCode] : [],
          coordinateStatus:
            r.lat !== undefined && r.lng !== undefined ? 'approximate_marker' : 'pending_gis',
          source: r.source.slice(0, 220),
          verificationStatus: 'pending_verification', // Never auto-publish unverified data!
          active: true,
          summary: `${r.name} (${r.level}) imported pending verification.`,
          batchId,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (r.lat !== undefined) docData.lat = r.lat;
        if (r.lng !== undefined) docData.lng = r.lng;
        await setDoc(doc(db, 'mtmcLocations', r.id), docData);
        createdIds.push(r.id);
      }
      setLastBatchIds(createdIds);
      setImportRows([]);
      setAdminNotice(
        `Imported ${createdIds.length} records as pending_verification (Batch ${batchId}).`
      );
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'mtmcLocations');
    } finally {
      setPublishing(false);
    }
  };

  const handleRollbackBatch = async () => {
    if (!isAdmin || lastBatchIds.length === 0) return;
    setPublishing(true);
    try {
      for (const id of lastBatchIds) {
        await deleteDoc(doc(db, 'mtmcLocations', id));
      }
      setAdminNotice(`Rolled back ${lastBatchIds.length} imported records.`);
      setLastBatchIds([]);
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'mtmcLocations');
    } finally {
      setPublishing(false);
    }
  };

  /* ---------------- 62-WARD GAZETTE CSV/XLSX IMPORTER ---------------- */
  const handleDownloadWardTemplate = () => {
    const csv = [
      'wardNumber,boundaryText,mentionedSettlements,mentionedRoadsLandmarks,linkedLocalityIds',
      '1,"Paste exact AP Gazette 17 Oct 2026 boundary text here","Mangalagiri","Gouthama Buddha Road","mtmc-loc-mangalagiri"',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mtmc_62_wards_template.csv';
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
      const parsed: ImportWardRow[] = raw.slice(0, 62).map((r, i) => {
        const num = Number(r.wardNumber ?? 0);
        const text = String(r.boundaryText ?? '').trim();
        const settlements = String(r.mentionedSettlements ?? '')
          .split(/[;,]/)
          .map((s) => s.trim())
          .filter(Boolean);
        const roads = String(r.mentionedRoadsLandmarks ?? '')
          .split(/[;,]/)
          .map((s) => s.trim())
          .filter(Boolean);
        const linkedIds = String(r.linkedLocalityIds ?? '')
          .split(/[;,]/)
          .map((s) => s.trim())
          .filter(Boolean);
        const issues: string[] = [];
        if (!Number.isInteger(num) || num < 1 || num > 62) {
          issues.push('Ward number must be 1–62');
        }
        if (text.length < 15) issues.push('Boundary text too short');
        return {
          rowNum: i + 2,
          wardNumber: num,
          boundaryText: text,
          mentionedSettlements: settlements,
          mentionedRoadsLandmarks: roads,
          linkedLocalityIds: linkedIds,
          issues,
          approved: issues.length === 0,
        };
      });
      setImportWardRows(parsed);
      setAdminNotice(`Parsed ${parsed.length} Gazette ward rows.`);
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
        const id = `mtmc-ward-${String(w.wardNumber).padStart(2, '0')}`;
        await setDoc(doc(db, 'mtmcWards', id), {
          wardNumber: w.wardNumber,
          label: `MTMC Ward ${w.wardNumber}`,
          gazetteRef: MTMC_GAZETTE_TITLE,
          boundaryText: w.boundaryText.slice(0, 4000),
          mentionedSettlements: w.mentionedSettlements.slice(0, 50),
          mentionedRoadsLandmarks: w.mentionedRoadsLandmarks.slice(0, 60),
          linkedLocalityIds: w.linkedLocalityIds.slice(0, 50),
          spatialBoundaryStatus: 'pending_gis',
          verificationStatus: 'verified',
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
      }
      setAdminNotice(`Updated ${valid.length} official MTMC wards in Firestore.`);
      setImportWardRows([]);
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'mtmcWards');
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
            ? 'MTMC Admin Sign-In Required'
            : 'Agent / Advisor Sign-In Required'}
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          {mode === 'admin'
            ? 'Sign in with an authorized administrator Google account to manage MTMC locations, import the 62-ward Gazette, assign agents, and verify PIN/GIS records.'
            : 'Sign in with Google to register a Mangalagiri–Tadepalli property using the 13-step cascading location selector and GPS picker.'}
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
      (p.city === 'Mangalagiri-Tadepalli' ||
        p.corporationClass === 'MTMC_CORE' ||
        p.corporationClass === 'GREATER_MANGALAGIRI_MARKET')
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
                  Register Mangalagiri–Tadepalli Property (13-Step Cascade)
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
            <MtmcCityMap
              locations={locations}
              properties={[]}
              activeDirection={propDir}
              heightClass="h-[320px]"
              pickerMode
              pickedCoords={
                propLat && propLng ? { lat: Number(propLat), lng: Number(propLng) } : null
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
              <input value="Andhra Pradesh" readOnly className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-600" />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">2. District</span>
              <input value="Guntur District" readOnly className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-600" />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">3. City / Urban Region</span>
              <input value="Mangalagiri–Tadepalli" readOnly className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-600" />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">4. Corporation Class *</span>
              <select
                value={corpClass}
                onChange={(e) => setCorpClass(e.target.value as MtmcCorpClass)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                <option value="MTMC_CORE">MTMC Core (Inside Corp)</option>
                <option value="GREATER_MANGALAGIRI_MARKET">Greater Market (Outside Corp)</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-semibold text-slate-700">5. Direction Group *</span>
              <select
                value={propDir}
                onChange={(e) => setPropDir(e.target.value as MtmcDirection)}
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
              <span className="font-semibold text-slate-700">6. Ward (optional until Gazette verified)</span>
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
              <span className="font-semibold text-slate-700">7. Village / Locality (Active Only) *</span>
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
                list="mtmc-nb-list"
                value={propNeighbourhood}
                onChange={(e) => setPropNeighbourhood(e.target.value)}
                placeholder="Select or type neighbourhood"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
              <datalist id="mtmc-nb-list">
                {childNeighbourhoods.map((n) => (
                  <option key={n.id} value={n.name} />
                ))}
              </datalist>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">9. Colony</span>
              <input
                list="mtmc-col-list"
                value={propColony}
                onChange={(e) => setPropColony(e.target.value)}
                placeholder="Colony name"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
              <datalist id="mtmc-col-list">
                {childColonies.map((n) => (
                  <option key={n.id} value={n.name} />
                ))}
              </datalist>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">10. Layout</span>
              <input
                list="mtmc-lay-list"
                value={propLayout}
                onChange={(e) => setPropLayout(e.target.value)}
                placeholder="APCRDA / LP layout"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
              <datalist id="mtmc-lay-list">
                {childLayouts.map((n) => (
                  <option key={n.id} value={n.name} />
                ))}
              </datalist>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">11. Street / Road</span>
              <input
                list="mtmc-st-list"
                value={propStreet}
                onChange={(e) => setPropStreet(e.target.value)}
                placeholder="Street or landmark road"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
              <datalist id="mtmc-st-list">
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
                placeholder="522503"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">13a. Latitude (GPS)</span>
              <input
                value={propLat}
                onChange={(e) => setPropLat(e.target.value)}
                placeholder="16.4346"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">13b. Longitude (GPS)</span>
              <input
                value={propLng}
                onChange={(e) => setPropLng(e.target.value)}
                placeholder="80.5662"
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
              <span className="font-semibold text-slate-700 text-xs">Property Title *</span>
              <input
                required
                value={propTitle}
                onChange={(e) => setPropTitle(e.target.value)}
                placeholder="e.g., 3 BHK Riverfront Apartment near Undavalli Caves"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Category *</span>
              <select
                value={propCategory}
                onChange={(e) => setPropCategory(e.target.value as MtmcPropertyCategory)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                {MTMC_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Numeric Price (INR) *</span>
              <input
                required
                type="number"
                min="1"
                value={propPriceValue}
                onChange={(e) => setPropPriceValue(e.target.value)}
                placeholder="6500000"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Price Label *</span>
              <input
                required
                value={propPriceLabel}
                onChange={(e) => setPropPriceLabel(e.target.value)}
                placeholder="₹65 Lakhs"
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
                    setPropAreaUnit(e.target.value as MtmcPropertyListing['areaUnit'])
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
              <span className="font-semibold text-slate-700 text-xs">Assigned Agent *</span>
              <input
                required
                value={propAgentName}
                onChange={(e) => setPropAgentName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700 text-xs">Agent Phone *</span>
              <input
                required
                value={propAgentPhone}
                onChange={(e) => setPropAgentPhone(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 font-mono"
              />
            </label>
            <label className="space-y-1 md:col-span-2 lg:col-span-3">
              <span className="font-semibold text-slate-700 text-xs">Description</span>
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

      {/* ================== ADMIN DASHBOARD: LOCATION MANAGEMENT ================== */}
      {mode === 'admin' && !isAdmin && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-sm text-amber-900">
          Your account has <strong>Agent</strong> access. Master ward, PIN, location verification, and agent assignments are restricted to verified administrators.
        </div>
      )}

      {mode === 'admin' && isAdmin && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['locations', 'Manage Locations'],
                ['import', 'CSV / Excel Bulk Import'],
                ['wards', '62-Ward Gazette Import'],
                ['agents', 'Agent Assignments'],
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

          {/* Sub-tab: Add / Deactivate / Restore Locations */}
          {adminSubTab === 'locations' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => void handleSaveNewLocation(e)}
                className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs"
              >
                <h3 className="font-display text-lg font-bold text-[#0B2545]">
                  Add Location / Colony / Layout / Street
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <input required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Location Name *" className="h-10 px-3 rounded-lg border border-slate-300" />
                  <select value={newLevel} onChange={(e) => setNewLevel(e.target.value as MtmcLevel)} className="h-10 px-3 rounded-lg border border-slate-300 bg-white">
                    {VALID_LEVELS.map((lv) => (
                      <option key={lv} value={lv}>{lv}</option>
                    ))}
                  </select>
                  <select value={newCorpClass} onChange={(e) => setNewCorpClass(e.target.value as MtmcCorpClass)} className="h-10 px-3 rounded-lg border border-slate-300 bg-white">
                    <option value="MTMC_CORE">MTMC_CORE</option>
                    <option value="GREATER_MANGALAGIRI_MARKET">GREATER_MANGALAGIRI_MARKET</option>
                  </select>
                  <select value={newDir} onChange={(e) => setNewDir(e.target.value as MtmcDirection)} className="h-10 px-3 rounded-lg border border-slate-300 bg-white">
                    {MTMC_DIRECTIONS.map((d) => (
                      <option key={d.id} value={d.id}>{d.title}</option>
                    ))}
                  </select>
                  <select value={newParentId} onChange={(e) => setNewParentId(e.target.value)} className="h-10 px-3 rounded-lg border border-slate-300 bg-white">
                    {locations.filter((l) => ['direction', 'locality', 'neighbourhood'].includes(l.level)).map((p) => (
                      <option key={p.id} value={p.id}>{p.name} ({p.level})</option>
                    ))}
                  </select>
                  <input value={newWard} onChange={(e) => setNewWard(e.target.value)} placeholder="Ward Ref (e.g. Ward 12)" className="h-10 px-3 rounded-lg border border-slate-300" />
                  <input value={newPin} onChange={(e) => setNewPin(e.target.value)} maxLength={6} placeholder="PIN Code" className="h-10 px-3 rounded-lg border border-slate-300 font-mono" />
                  <input value={newSource} onChange={(e) => setNewSource(e.target.value)} placeholder="Verification source" className="h-10 px-3 rounded-lg border border-slate-300" />
                  <input value={newLat} onChange={(e) => setNewLat(e.target.value)} placeholder="Latitude (optional)" className="h-10 px-3 rounded-lg border border-slate-300 font-mono" />
                  <input value={newLng} onChange={(e) => setNewLng(e.target.value)} placeholder="Longitude (optional)" className="h-10 px-3 rounded-lg border border-slate-300 font-mono" />
                </div>
                <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#0B2545] hover:bg-[#0284C7] text-white text-xs font-semibold">
                  Save to Firestore mtmcLocations
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 overflow-x-auto">
                <h3 className="font-display text-base font-bold text-[#0B2545]">
                  Active &amp; Deactivated Locations ({locations.length})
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
                        <tr key={loc.id} className={loc.active ? '' : 'bg-slate-50 opacity-70'}>
                          <td className="p-2.5">
                            <p className="font-semibold text-[#0B2545]">{loc.name}</p>
                            <p className="text-[11px] text-slate-400">{loc.level} · {loc.id}</p>
                          </td>
                          <td className="p-2.5 font-mono text-[10px]">{loc.corporationClass}</td>
                          <td className="p-2.5 font-mono">{loc.pinCode || '—'} · {loc.wardRef || 'Pending'}</td>
                          <td className="p-2.5 font-mono">
                            {loc.lat !== undefined && loc.lng !== undefined ? `${loc.lat}, ${loc.lng}` : 'Pending'}
                          </td>
                          <td className="p-2.5">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${loc.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-700'}`}>
                              {loc.active ? loc.verificationStatus : 'inactive'}
                            </span>
                          </td>
                          <td className="p-2.5 text-right">
                            <button
                              type="button"
                              onClick={() => void handleToggleActiveLocation(loc, !loc.active)}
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
                      Bulk Import Locations (CSV / XLSX)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Validates duplicates, PINs, parent IDs, ward 1–62, GPS. Imports stay pending_verification until approved.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={handleDownloadLocTemplate} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold">
                    <Download className="w-3.5 h-3.5" /> Sample CSV
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B2545] text-white text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Upload File
                    <input type="file" accept=".csv,.xlsx,.xls" onChange={(e) => void handleLocFileUpload(e)} className="hidden" />
                  </label>
                  {lastBatchIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleRollbackBatch()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Rollback Last Batch ({lastBatchIds.length})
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
                                  prev.map((x, idx) => (idx === i ? { ...x, approved: e.target.checked } : x))
                                )
                              }
                            />
                          </td>
                          <td className="p-2.5 font-semibold">{r.name} ({r.level})</td>
                          <td className="p-2.5">{r.corporationClass} · {r.direction}</td>
                          <td className="p-2.5 font-mono">{r.pinCode || '—'} · {r.lat ?? '—'}, {r.lng ?? '—'}</td>
                          <td className="p-2.5">
                            {r.issues.length === 0 ? (
                              <span className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Clean
                              </span>
                            ) : (
                              <span className={`font-medium inline-flex items-center gap-1 ${r.blocking ? 'text-red-700' : 'text-amber-700'}`}>
                                <AlertTriangle className="w-3.5 h-3.5" /> {r.issues.join(', ')}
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
                    {publishing ? 'Importing...' : `Import Valid Rows as Pending Verification (${importRows.filter((r) => r.approved).length})`}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Sub-tab: 62-Ward Gazette Importer */}
          {adminSubTab === 'wards' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B2545]">
                    Official 62-Ward Gazette Import (AP Gazette 17 Oct 2026)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Upload exact extracted ward numbers (1–62), boundary descriptions, mentioned settlements, and linked locality IDs.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={handleDownloadWardTemplate} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold">
                    <Download className="w-3.5 h-3.5" /> Ward Template
                  </button>
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B2545] text-white text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Upload Wards CSV/XLSX
                    <input type="file" accept=".csv,.xlsx,.xls" onChange={(e) => void handleWardFileUpload(e)} className="hidden" />
                  </label>
                </div>
              </div>
              {importWardRows.length > 0 && (
                <div className="space-y-4">
                  <div className="max-h-72 overflow-y-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#F4F7FA] text-slate-600 sticky top-0">
                        <tr>
                          <th className="p-2.5">Ward</th>
                          <th className="p-2.5">Boundary Excerpt</th>
                          <th className="p-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {importWardRows.map((w) => (
                          <tr key={w.rowNum}>
                            <td className="p-2.5 font-mono font-bold">#{w.wardNumber}</td>
                            <td className="p-2.5 line-clamp-2">{w.boundaryText}</td>
                            <td className="p-2.5">
                              {w.issues.length === 0 ? (
                                <span className="text-emerald-700 font-semibold">Ready</span>
                              ) : (
                                <span className="text-red-700">{w.issues.join(', ')}</span>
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
                    Save Verified Wards to Firestore ({importWardRows.filter((w) => w.issues.length === 0).length})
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
                  <input required value={agName} onChange={(e) => setAgName(e.target.value)} placeholder="Full Name *" className="h-10 px-3 rounded-lg border border-slate-300" />
                  <input value={agPhone} onChange={(e) => setAgPhone(e.target.value)} placeholder="Phone" className="h-10 px-3 rounded-lg border border-slate-300 font-mono" />
                  <select value={agRole} onChange={(e) => setAgRole(e.target.value as AgentAssignmentRecord['hierarchyRole'])} className="h-10 px-3 rounded-lg border border-slate-300 bg-white">
                    <option value="chairman">Chairman</option>
                    <option value="senior_management">Senior Management</option>
                    <option value="manager">Manager</option>
                    <option value="agent">Agent</option>
                  </select>
                  <select value={agScopeType} onChange={(e) => setAgScopeType(e.target.value as AgentAssignmentRecord['scopeType'])} className="h-10 px-3 rounded-lg border border-slate-300 bg-white">
                    <option value="corporation">Corporation</option>
                    <option value="direction">Direction</option>
                    <option value="ward">Ward</option>
                    <option value="locality">Locality</option>
                    <option value="colony">Colony</option>
                    <option value="layout">Layout</option>
                  </select>
                  <select value={agScopeId} onChange={(e) => setAgScopeId(e.target.value)} className="h-10 px-3 rounded-lg border border-slate-300 bg-white">
                    {locations.filter((l) => l.active).map((l) => (
                      <option key={l.id} value={l.id}>{l.name} ({l.level})</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#0B2545] text-white text-xs font-semibold">
                  Create Assignment
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h4 className="font-display font-bold text-sm text-[#0B2545] mb-3">
                  Active Assignments ({assignments.length})
                </h4>
                {assignments.length === 0 ? (
                  <p className="text-xs text-slate-500">No assignments saved yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {assignments.map((a) => (
                      <div key={a.id} className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-[#0B2545]">{a.agentName}</p>
                          <p className="text-slate-500 uppercase text-[10px] font-semibold">
                            {a.hierarchyRole.replace(/_/g, ' ')} · {a.scopeType}: {a.scopeLabel}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">Active</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Sub-tab: Approvals */}
          {adminSubTab === 'approvals' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <h3 className="font-display text-lg font-bold text-[#0B2545]">
                Pending MTMC Property Approvals ({pendingProps.length})
              </h3>
              {pendingProps.length === 0 ? (
                <p className="text-xs text-slate-500">No pending property approvals.</p>
              ) : (
                pendingProps.map((p) => (
                  <div key={p.id} className="p-4 border border-slate-200 rounded-xl flex flex-wrap justify-between items-center gap-3 text-xs">
                    <div>
                      <p className="font-bold text-[#0B2545] text-sm">{p.title}</p>
                      <p className="text-slate-600">{p.category} · {p.priceLabel} · {p.localityName} · {p.agentName}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void updateDoc(doc(db, 'properties', p.id), { status: 'active', updatedAt: serverTimestamp() }).then(onDataChanged)}
                        className="px-3 py-1.5 rounded bg-[#16A34A] text-white font-semibold"
                      >
                        Approve &amp; Publish
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateDoc(doc(db, 'properties', p.id), { status: 'archived', updatedAt: serverTimestamp() }).then(onDataChanged)}
                        className="px-3 py-1.5 rounded bg-slate-200 text-slate-700 font-semibold"
                      >
                        Archive
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Sub-tab: Enquiries */}
          {adminSubTab === 'enquiries' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 overflow-x-auto">
              <h3 className="font-display text-lg font-bold text-[#0B2545] mb-3">
                Buyer Enquiries ({enquiries.length})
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
                    {enquiries.map((enq) => (
                      <tr key={enq.id}>
                        <td className="p-2.5">
                          <p className="font-bold text-[#0B2545]">{enq.name}</p>
                          <p className="font-mono text-slate-600">{enq.phone}</p>
                        </td>
                        <td className="p-2.5">{enq.localityName}</td>
                        <td className="p-2.5">{enq.interest || 'General'} — {enq.message || '—'}</td>
                        <td className="p-2.5">
                          <select
                            value={enq.status}
                            onChange={(e) =>
                              void updateDoc(doc(db, 'enquiries', enq.id), { status: e.target.value }).then(() =>
                                setEnquiries((prev) =>
                                  prev.map((x) => (x.id === enq.id ? { ...x, status: e.target.value as typeof enq.status } : x))
                                )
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
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
