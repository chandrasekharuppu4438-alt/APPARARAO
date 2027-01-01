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
  where,
} from 'firebase/firestore';
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  Database,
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
import type { AgentAssignmentRecord } from '../data/mangalagiriTadepalli';
import {
  REGIONAL_DIRECTIONS,
  isRegionalLeaf,
  slugifyRegional,
  type RegionalCityConfig,
  type RegionalCoordStatus,
  type RegionalDirection,
  type RegionalLevel,
  type RegionalLocationNode,
  type RegionalPinRecord,
  type RegionalWardRecord,
} from '../data/regionalCities';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useFirebase } from './FirebaseProvider';
import {
  RegionalCityMap,
  type RegionalPropertyCategory,
  type RegionalPropertyListing,
} from './RegionalCityMap';

const CATEGORIES: RegionalPropertyCategory[] = [
  'Apartments',
  'Gated Villas',
  'Open Plots',
  'Commercial',
  'Duplex Homes',
  'Agricultural Land',
  'Rental Properties',
  'Farmland',
];

const ADDABLE_LEVELS: RegionalLevel[] = [
  'locality',
  'revenue_village',
  'gram_panchayat',
  'neighbourhood',
  'colony',
  'layout',
  'street',
];

interface EnquiryRow {
  id: string;
  name: string;
  phone: string;
  city?: string;
  localityName: string;
  direction?: string;
  interest?: string;
  message?: string;
  status: 'new' | 'contacted' | 'closed';
}

interface BulkLocPreview {
  rowNum: number;
  id: string;
  name: string;
  slug: string;
  level: RegionalLevel;
  corporationClass: string;
  direction: RegionalDirection;
  pinCode: string;
  wardRef: string;
  lat?: number;
  lng?: number;
  source: string;
  issue?: string;
  approved: boolean;
}

interface BulkWardPreview {
  rowNum: number;
  wardNumber: number;
  label: string;
  northBoundary: string;
  southBoundary: string;
  eastBoundary: string;
  westBoundary: string;
  originalText: string;
  approved: boolean;
}

export function RegionalAdminView({
  city,
  mode,
  locations,
  wards,
  pinCodes,
  properties,
  assignments,
  onDataChanged,
}: {
  city: RegionalCityConfig;
  mode: 'register' | 'admin';
  locations: RegionalLocationNode[];
  wards: RegionalWardRecord[];
  pinCodes: RegionalPinRecord[];
  properties: RegionalPropertyListing[];
  assignments: AgentAssignmentRecord[];
  onDataChanged: () => void;
}) {
  const { user, isAdmin, signInWithGoogle, signOut } = useFirebase();
  const [adminTab, setAdminTab] = useState<
    'locations' | 'import' | 'wards' | 'agents' | 'properties' | 'enquiries'
  >('locations');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Property Registration Form State
  const leafLocations = useMemo(
    () => locations.filter((l) => l.active && isRegionalLeaf(l)),
    [locations]
  );
  const [pTitle, setPTitle] = useState('');
  const [pCategory, setPCategory] = useState<RegionalPropertyCategory>('Open Plots');
  const [pPriceVal, setPPriceVal] = useState('');
  const [pPriceLabel, setPPriceLabel] = useState('');
  const [pAreaSize, setPAreaSize] = useState('');
  const [pAreaUnit, setPAreaUnit] = useState<'sq.ft' | 'sq.yds' | 'acres'>('sq.yds');
  const [pScope, setPScope] = useState<'core' | 'greater'>('core');
  const [pDir, setPDir] = useState<RegionalDirection>('central');
  const [pWardRef, setPWardRef] = useState('');
  const [pLocalityId, setPLocalityId] = useState('');
  const [pNeighbourhood, setPNeighbourhood] = useState('');
  const [pColony, setPColony] = useState('');
  const [pLayout, setPLayout] = useState('');
  const [pStreet, setPStreet] = useState('');
  const [pPin, setPPin] = useState(city.pinCodes[0]?.pinCode ?? '');
  const [pCoords, setPCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [pMissingLoc, setPMissingLoc] = useState(false);
  const [pAgentName, setPAgentName] = useState('');
  const [pAgentPhone, setPAgentPhone] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pLocSearch, setPLocSearch] = useState('');

  // Filtered localities for cascading property form
  const filteredFormLocs = useMemo(() => {
    const targetClass = pScope === 'core' ? city.coreClass : city.greaterClass;
    const q = pLocSearch.trim().toLowerCase();
    return leafLocations.filter((l) => {
      if (l.corporationClass !== targetClass) return false;
      if (pDir && l.direction !== pDir) return false;
      if (q && !l.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [leafLocations, pScope, city.coreClass, city.greaterClass, pDir, pLocSearch]);

  useEffect(() => {
    setPTitle('');
    setPPin(city.pinCodes[0]?.pinCode ?? '');
    setPCoords(null);
    setPLocalityId('');
    setPWardRef('');
    setNotice(null);
  }, [city.slug, city.pinCodes]);

  // Add Location Form
  const [lName, setLName] = useState('');
  const [lScope, setLScope] = useState<'core' | 'greater'>('core');
  const [lDir, setLDir] = useState<RegionalDirection>('central');
  const [lLevel, setLLevel] = useState<RegionalLevel>(
    city.adminType === 'gram_panchayat' ? 'revenue_village' : 'locality'
  );
  const [lPin, setLPin] = useState('');
  const [lWardRef, setLWardRef] = useState('');
  const [lLat, setLLat] = useState('');
  const [lLng, setLLng] = useState('');
  const [lSource, setLSource] = useState('');
  const [lSummary, setLSummary] = useState('');

  // Bulk Location Import
  const [bulkPreview, setBulkPreview] = useState<BulkLocPreview[]>([]);
  const [lastBatchId, setLastBatchId] = useState<string>('');

  // Bulk Ward Import
  const [wardPreview, setWardPreview] = useState<BulkWardPreview[]>([]);

  // Agent Assignment Form
  const [aName, setAName] = useState('');
  const [aPhone, setAPhone] = useState('');
  const [aRole, setARole] = useState<'chairman' | 'senior_management' | 'manager' | 'agent'>('agent');
  const [aScopeType, setAScopeType] = useState<'corporation' | 'direction' | 'ward' | 'locality'>('locality');
  const [aScopeId, setAScopeId] = useState('');

  // Enquiries
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);

  useEffect(() => {
    if (!isAdmin || adminTab !== 'enquiries') return;
    let alive = true;
    const loadEnq = async () => {
      try {
        const snap = await getDocs(
          query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(100))
        );
        if (!alive) return;
        const rows = snap.docs
          .map((d) => ({ ...(d.data() as Omit<EnquiryRow, 'id'>), id: d.id }))
          .filter((e) => (e.city || '').toLowerCase().includes(city.name.toLowerCase()));
        setEnquiries(rows);
      } catch (err) {
        console.warn('enquiries load skipped:', err);
      }
    };
    void loadEnq();
    return () => {
      alive = false;
    };
  }, [isAdmin, adminTab, city.name]);

  const pinSet = useMemo(() => new Set(pinCodes.map((p) => p.pinCode)), [pinCodes]);
  const duplicateNames = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const l of leafLocations) {
      const k = l.name.trim().toLowerCase();
      counts[k] = (counts[k] || 0) + 1;
    }
    return Object.entries(counts).filter(([, c]) => c > 1);
  }, [leafLocations]);

  const flash = (type: 'ok' | 'err', msg: string) => {
    setNotice({ type, msg });
  };

  const handleUseDeviceGps = () => {
    if (!navigator.geolocation) {
      flash('err', 'Geolocation is not supported in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        });
        flash('ok', 'Device GPS captured successfully.');
      },
      () => flash('err', 'Unable to capture device GPS. Click the map to pin coordinates instead.')
    );
  };

  const handleRegisterProperty = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      flash('err', 'Please sign in with Google first to submit a property.');
      return;
    }
    const priceNum = Number(pPriceVal);
    const areaNum = Number(pAreaSize);
    if (!pTitle.trim() || !priceNum || !areaNum || !pAgentName.trim() || !pAgentPhone.trim()) {
      flash('err', 'Complete all required property and agent fields.');
      return;
    }
    const selectedLoc = leafLocations.find((l) => l.id === pLocalityId);
    if (!selectedLoc && !pMissingLoc) {
      flash('err', 'Select a locality or flag "Location missing / needs admin review".');
      return;
    }
    if (pPin && !/^[1-9][0-9]{5}$/.test(pPin)) {
      flash('err', 'PIN code must be a valid 6-digit Indian postal code.');
      return;
    }
    setBusy(true);
    try {
      const coords = pCoords || (selectedLoc?.lat && selectedLoc?.lng ? { lat: selectedLoc.lat, lng: selectedLoc.lng } : undefined);
      await addDoc(collection(db, 'properties'), {
        title: pTitle.trim(),
        category: pCategory,
        priceValue: priceNum,
        priceLabel: pPriceLabel.trim() || `₹${priceNum.toLocaleString('en-IN')}`,
        areaSize: areaNum,
        areaUnit: pAreaUnit,
        state: city.state,
        district: city.district,
        ...(city.revenueDivision ? { revenueDivision: city.revenueDivision } : {}),
        ...(city.mandal ? { mandal: city.mandal } : {}),
        ...(selectedLoc?.gramPanchayat ? { gramPanchayat: selectedLoc.gramPanchayat } : {}),
        ...(selectedLoc?.revenueVillage ? { revenueVillage: selectedLoc.revenueVillage } : {}),
        city: city.name,
        citySlug: city.slug,
        corporation: city.bodyName,
        corporationClass: pScope === 'core' ? city.coreClass : city.greaterClass,
        direction: selectedLoc?.direction ?? pDir,
        ...(pWardRef.trim() ? { wardRef: pWardRef.trim() } : {}),
        localityId: selectedLoc?.id ?? `${city.slug}-review-needed`,
        localityName: selectedLoc?.name ?? `${city.name} (Pending Location Review)`,
        ...(pNeighbourhood.trim() ? { neighbourhood: pNeighbourhood.trim() } : {}),
        ...(pColony.trim() ? { colony: pColony.trim() } : {}),
        ...(pLayout.trim() ? { layout: pLayout.trim() } : {}),
        ...(pStreet.trim() ? { street: pStreet.trim() } : {}),
        ...(pPin.trim() ? { pinCode: pPin.trim() } : {}),
        ...(coords ? { lat: coords.lat, lng: coords.lng } : {}),
        coordinateStatus: pCoords
          ? 'VERIFIED_CENTROID'
          : selectedLoc?.coordinateStatus ?? 'PENDING_GIS_VERIFICATION',
        locationReviewFlag: pMissingLoc || (!pinSet.has(pPin) && Boolean(pPin)),
        agentName: pAgentName.trim(),
        agentPhone: pAgentPhone.trim(),
        ...(pDesc.trim() ? { description: pDesc.trim() } : {}),
        status: isAdmin ? 'active' : 'pending',
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      flash(
        'ok',
        isAdmin
          ? `Property published live in ${city.name}.`
          : `Property submitted for admin approval in ${city.name}.`
      );
      setPTitle('');
      setPPriceVal('');
      setPPriceLabel('');
      setPAreaSize('');
      setPDesc('');
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'properties');
      flash('err', 'Failed to save property. Check permissions and fields.');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedCityToFirestore = async () => {
    if (!user || !isAdmin) return;
    setBusy(true);
    try {
      let locCount = 0;
      for (const node of locations) {
        await setDoc(
          doc(db, 'regionalLocations', node.id),
          {
            id: node.id,
            citySlug: city.slug,
            name: node.name,
            slug: node.slug,
            ...(node.parentId ? { parentId: node.parentId } : {}),
            level: node.level,
            state: node.state,
            district: node.district,
            ...(node.revenueDivision ? { revenueDivision: node.revenueDivision } : {}),
            ...(node.mandal ? { mandal: node.mandal } : {}),
            ...(node.gramPanchayat ? { gramPanchayat: node.gramPanchayat } : {}),
            ...(node.revenueVillage ? { revenueVillage: node.revenueVillage } : {}),
            city: city.name,
            adminType: city.adminType,
            corporationClass: node.corporationClass,
            direction: node.direction,
            ...(node.wardRef ? { wardRef: node.wardRef } : {}),
            ...(node.pinCode ? { pinCode: node.pinCode } : {}),
            ...(node.lat !== undefined ? { lat: node.lat } : {}),
            ...(node.lng !== undefined ? { lng: node.lng } : {}),
            coordinateStatus: node.coordinateStatus,
            ...(node.source ? { source: node.source } : {}),
            verificationStatus: node.verificationStatus,
            active: node.active,
            ...(node.summary ? { summary: node.summary } : {}),
            createdBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: false }
        );
        locCount++;
      }
      for (const pin of pinCodes) {
        await setDoc(
          doc(db, 'regionalPinCodes', pin.id),
          {
            citySlug: city.slug,
            pinCode: pin.pinCode,
            postOffice: pin.postOffice,
            deliveryAreas: pin.deliveryAreas ?? [],
            source: pin.source,
            ...(pin.verifiedDate ? { verifiedDate: pin.verifiedDate } : {}),
            verificationStatus: pin.verificationStatus,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
      for (const ward of wards) {
        await setDoc(
          doc(db, 'regionalWards', ward.id),
          {
            citySlug: city.slug,
            wardNumber: ward.wardNumber,
            label: ward.label,
            gazetteRef: ward.gazetteRef,
            originalText: ward.originalText,
            spatialBoundaryStatus: ward.spatialBoundaryStatus,
            verificationStatus: ward.verificationStatus,
            updatedBy: user.uid,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
      flash(
        'ok',
        `Seeded ${locCount} locations, ${pinCodes.length} PINs, and ${wards.length} ward slots for ${city.name}.`
      );
      onDataChanged();
    } catch (err) {
      console.error(err);
      flash('err', 'Seed stopped (records may already exist). Only admins can seed.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddLocation = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin || !lName.trim()) return;
    const slug = slugifyRegional(lName);
    const id = `${city.slug}-loc-${slug}`.slice(0, 120);
    const latNum = lLat.trim() ? Number(lLat) : undefined;
    const lngNum = lLng.trim() ? Number(lLng) : undefined;
    if (lPin && !/^[1-9][0-9]{5}$/.test(lPin)) {
      flash('err', 'PIN must be a 6-digit Indian postal code.');
      return;
    }
    setBusy(true);
    try {
      await setDoc(doc(db, 'regionalLocations', id), {
        id,
        citySlug: city.slug,
        name: lName.trim(),
        slug,
        parentId: `${city.slug}-dir-${lDir}`,
        level: lLevel,
        state: city.state,
        district: city.district,
        ...(city.revenueDivision ? { revenueDivision: city.revenueDivision } : {}),
        ...(city.mandal ? { mandal: city.mandal } : {}),
        city: city.name,
        adminType: city.adminType,
        corporationClass: lScope === 'core' ? city.coreClass : city.greaterClass,
        direction: lDir,
        ...(lWardRef.trim() ? { wardRef: lWardRef.trim() } : {}),
        ...(lPin.trim() ? { pinCode: lPin.trim() } : {}),
        ...(latNum !== undefined && !Number.isNaN(latNum) ? { lat: latNum } : {}),
        ...(lngNum !== undefined && !Number.isNaN(lngNum) ? { lng: lngNum } : {}),
        coordinateStatus:
          latNum !== undefined && lngNum !== undefined
            ? 'VERIFIED_CENTROID'
            : 'PENDING_GIS_VERIFICATION',
        ...(lSource.trim() ? { source: lSource.trim() } : {}),
        verificationStatus: 'verified',
        active: true,
        ...(lSummary.trim() ? { summary: lSummary.trim() } : {}),
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      flash('ok', `Added "${lName.trim()}" to ${city.name}.`);
      setLName('');
      setLPin('');
      setLLat('');
      setLLng('');
      setLSummary('');
      onDataChanged();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `regionalLocations/${id}`);
      flash('err', 'Could not create location.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleLocation = async (loc: RegionalLocationNode) => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, 'regionalLocations', loc.id), {
        active: !loc.active,
        updatedAt: serverTimestamp(),
      });
      flash('ok', `${loc.name} ${!loc.active ? 'restored' : 'deactivated'}.`);
      onDataChanged();
    } catch (err) {
      console.error(err);
      flash('err', 'Seed this city to Firestore first before toggling seed nodes.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyLocation = async (loc: RegionalLocationNode) => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, 'regionalLocations', loc.id), {
        verificationStatus: 'verified',
        active: true,
        updatedAt: serverTimestamp(),
      });
      flash('ok', `${loc.name} marked verified.`);
      onDataChanged();
    } catch (err) {
      console.error(err);
      flash('err', 'Could not update verification status.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportCsv = () => {
    const rows = locations.map((l) => ({
      id: l.id,
      citySlug: l.citySlug,
      name: l.name,
      level: l.level,
      corporationClass: l.corporationClass,
      direction: l.direction,
      wardRef: l.wardRef || '',
      pinCode: l.pinCode || '',
      lat: l.lat ?? '',
      lng: l.lng ?? '',
      coordinateStatus: l.coordinateStatus,
      verificationStatus: l.verificationStatus,
      active: l.active,
      source: l.source || '',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, city.slug);
    XLSX.writeFile(wb, `aja-${city.slug}-locations.csv`);
  };

  const handleBulkLocFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: 'array' });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
    const parsed: BulkLocPreview[] = raw.slice(0, 300).map((r, idx) => {
      const name = String(r.name || r.locality || '').trim();
      const slug = slugifyRegional(name || `row-${idx + 1}`);
      const dirRaw = String(r.direction || 'central').trim().toLowerCase() as RegionalDirection;
      const validDir = REGIONAL_DIRECTIONS.some((d) => d.id === dirRaw) ? dirRaw : 'central';
      const scopeRaw = String(r.scope || r.corporationClass || 'core').toLowerCase();
      const cls = scopeRaw.includes('greater') ? city.greaterClass : city.coreClass;
      const lvlRaw = String(r.level || 'locality').toLowerCase() as RegionalLevel;
      const level = ADDABLE_LEVELS.includes(lvlRaw) ? lvlRaw : 'locality';
      const pinCode = String(r.pinCode || r.pin || '').trim();
      const lat = r.lat !== '' ? Number(r.lat) : undefined;
      const lng = r.lng !== '' ? Number(r.lng) : undefined;
      let issue: string | undefined;
      if (!name || name.length < 2) issue = 'Missing name';
      else if (pinCode && !/^[1-9][0-9]{5}$/.test(pinCode)) issue = 'Invalid PIN';
      return {
        rowNum: idx + 2,
        id: `${city.slug}-loc-${slug}`.slice(0, 120),
        name,
        slug,
        level,
        corporationClass: cls,
        direction: validDir,
        pinCode,
        wardRef: String(r.wardRef || r.ward || '').trim(),
        lat: lat !== undefined && !Number.isNaN(lat) ? lat : undefined,
        lng: lng !== undefined && !Number.isNaN(lng) ? lng : undefined,
        source: String(r.source || `CSV Upload (${file.name})`).trim(),
        issue,
        approved: !issue,
      };
    });
    setBulkPreview(parsed);
    flash('ok', `Loaded ${parsed.length} rows for preview. Confirm to stage into Firestore.`);
  };

  const handleCommitBulkLocations = async () => {
    if (!user || !isAdmin) return;
    const toWrite = bulkPreview.filter((r) => r.approved && !r.issue);
    if (!toWrite.length) return;
    const batchId = `batch-${city.slug}-${Date.now()}`;
    setBusy(true);
    try {
      for (const row of toWrite) {
        await setDoc(doc(db, 'regionalLocations', row.id), {
          id: row.id,
          citySlug: city.slug,
          name: row.name,
          slug: row.slug,
          parentId: `${city.slug}-dir-${row.direction}`,
          level: row.level,
          state: city.state,
          district: city.district,
          ...(city.revenueDivision ? { revenueDivision: city.revenueDivision } : {}),
          ...(city.mandal ? { mandal: city.mandal } : {}),
          city: city.name,
          adminType: city.adminType,
          corporationClass: row.corporationClass,
          direction: row.direction,
          ...(row.wardRef ? { wardRef: row.wardRef } : {}),
          ...(row.pinCode ? { pinCode: row.pinCode } : {}),
          ...(row.lat !== undefined ? { lat: row.lat } : {}),
          ...(row.lng !== undefined ? { lng: row.lng } : {}),
          coordinateStatus:
            row.lat !== undefined && row.lng !== undefined
              ? 'VERIFIED_CENTROID'
              : 'PENDING_GIS_VERIFICATION',
          source: row.source,
          verificationStatus: 'pending_verification',
          active: true,
          batchId,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setLastBatchId(batchId);
      setBulkPreview([]);
      flash('ok', `Staged ${toWrite.length} records as pending_verification (batch: ${batchId}).`);
      onDataChanged();
    } catch (err) {
      console.error(err);
      flash('err', 'Bulk import failed partway. Verify Firestore admin session.');
    } finally {
      setBusy(false);
    }
  };

  const handleRollbackBatch = async () => {
    if (!isAdmin || !lastBatchId) return;
    setBusy(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'regionalLocations'), where('batchId', '==', lastBatchId), limit(300))
      );
      for (const d of snap.docs) {
        await deleteDoc(doc(db, 'regionalLocations', d.id));
      }
      flash('ok', `Rolled back ${snap.size} records from ${lastBatchId}.`);
      setLastBatchId('');
      onDataChanged();
    } catch (err) {
      console.error(err);
      flash('err', 'Rollback failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleWardFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: 'array' });
    const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[wb.SheetNames[0]], {
      defval: '',
    });
    const parsed: BulkWardPreview[] = raw
      .map((r, i) => ({
        rowNum: i + 2,
        wardNumber: Number(r.wardNumber || r.ward || i + 1),
        label: String(r.label || `Ward ${Number(r.wardNumber || r.ward || i + 1)}`).trim(),
        northBoundary: String(r.northBoundary || r.north || '').trim(),
        southBoundary: String(r.southBoundary || r.south || '').trim(),
        eastBoundary: String(r.eastBoundary || r.east || '').trim(),
        westBoundary: String(r.westBoundary || r.west || '').trim(),
        originalText: String(r.originalText || r.description || r.text || '').trim(),
        approved: true,
      }))
      .filter((w) => !Number.isNaN(w.wardNumber) && w.wardNumber >= 1 && w.wardNumber <= 200);
    setWardPreview(parsed);
    flash('ok', `Parsed ${parsed.length} ward rows for ${city.name}. Review & save.`);
  };

  const handleCommitWards = async () => {
    if (!user || !isAdmin) return;
    const selected = wardPreview.filter((w) => w.approved);
    if (!selected.length) return;
    setBusy(true);
    try {
      for (const w of selected) {
        const id = `${city.slug}-w${String(w.wardNumber).padStart(2, '0')}`;
        await setDoc(doc(db, 'regionalWards', id), {
          citySlug: city.slug,
          wardNumber: w.wardNumber,
          label: w.label,
          gazetteRef: city.gazetteRef || `${city.bodyName} Official Gazette`,
          northBoundary: w.northBoundary,
          southBoundary: w.southBoundary,
          eastBoundary: w.eastBoundary,
          westBoundary: w.westBoundary,
          originalText: w.originalText || `${w.label} Gazette boundary imported.`,
          spatialBoundaryStatus: 'PENDING_GIS_VERIFICATION',
          verificationStatus: 'verified',
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
      }
      setWardPreview([]);
      flash('ok', `Imported ${selected.length} verified ward records for ${city.name}.`);
      onDataChanged();
    } catch (err) {
      console.error(err);
      flash('err', 'Ward import failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddAssignment = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin || !aName.trim() || !aScopeId.trim()) return;
    setBusy(true);
    try {
      const targetLoc = locations.find((l) => l.id === aScopeId);
      await addDoc(collection(db, 'agentAssignments'), {
        agentName: aName.trim(),
        agentPhone: aPhone.trim(),
        hierarchyRole: aRole,
        scopeType: aScopeType,
        scopeId: aScopeId.trim(),
        scopeLabel: targetLoc?.name || aScopeId.trim(),
        active: true,
        assignedBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      flash('ok', `Assigned ${aName.trim()} to ${targetLoc?.name || aScopeId}.`);
      setAName('');
      setAPhone('');
      onDataChanged();
    } catch (err) {
      console.error(err);
      flash('err', 'Failed to create agent assignment.');
    } finally {
      setBusy(false);
    }
  };

  const handlePropertyStatus = async (prop: RegionalPropertyListing, status: 'active' | 'archived') => {
    if (!isAdmin) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, 'properties', prop.id), {
        status,
        updatedAt: serverTimestamp(),
      });
      flash('ok', `Listing "${prop.title}" updated to ${status}.`);
      onDataChanged();
    } catch (err) {
      console.error(err);
      flash('err', 'Could not update listing status.');
    } finally {
      setBusy(false);
    }
  };

  const handleEnquiryStatus = async (id: string, status: 'contacted' | 'closed') => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'enquiries', id), { status });
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      flash('ok', `Enquiry marked ${status}.`);
    } catch (err) {
      console.error(err);
      flash('err', 'Failed to update enquiry.');
    }
  };

  if (mode === 'register') {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0B2545]">
              Register Property — {city.name} 360°
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              {city.state} → {city.district}
              {city.revenueDivision ? ` → ${city.revenueDivision} Div` : ''}
              {city.mandal ? ` → ${city.mandal} Mandal` : ''} → {city.bodyName} → Direction → Locality → PIN → GPS
            </p>
          </div>
          {!user ? (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B2545] text-white text-xs font-semibold hover:bg-[#0284C7]"
            >
              <LogIn className="w-4 h-4" />
              Sign In to Submit
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              {user.email}
            </button>
          )}
        </div>

        {notice && (
          <div
            className={`px-4 py-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
              notice.type === 'ok'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border border-rose-200 text-rose-800'
            }`}
          >
            {notice.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            {notice.msg}
          </div>
        )}

        <form onSubmit={handleRegisterProperty} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Property Title *</label>
            <input
              required
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
              placeholder={`e.g., Corner Open Plot in ${city.name}`}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:border-[#0284C7] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
            <select
              value={pCategory}
              onChange={(e) => setPCategory(e.target.value as RegionalPropertyCategory)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Jurisdiction Scope *</label>
            <select
              value={pScope}
              onChange={(e) => {
                setPScope(e.target.value as 'core' | 'greater');
                setPLocalityId('');
              }}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300"
            >
              <option value="core">{city.coreLabel} ({city.coreClass})</option>
              <option value="greater">{city.greaterLabel} ({city.greaterClass})</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Compass Direction *</label>
            <select
              value={pDir}
              onChange={(e) => {
                setPDir(e.target.value as RegionalDirection);
                setPLocalityId('');
              }}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300"
            >
              {REGIONAL_DIRECTIONS.map((d) => (
                <option key={d.id} value={d.id}>{d.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {city.adminType === 'municipality' || city.adminType === 'nagar_panchayat'
                ? 'Ward Reference (optional)'
                : 'Panchayat Ward (if verified)'}
            </label>
            <input
              value={pWardRef}
              onChange={(e) => setPWardRef(e.target.value)}
              placeholder={city.expectedWardCount ? `Ward 1–${city.expectedWardCount}` : 'Pending LGD'}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300"
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="block text-xs font-semibold text-slate-700">Locality / Settlement / Village *</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                value={pLocSearch}
                onChange={(e) => setPLocSearch(e.target.value)}
                placeholder="Search locality name..."
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs"
              />
              <select
                value={pLocalityId}
                onChange={(e) => {
                  setPLocalityId(e.target.value);
                  const found = leafLocations.find((l) => l.id === e.target.value);
                  if (found?.pinCode) setPPin(found.pinCode);
                }}
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs"
              >
                <option value="">-- Select Locality ({filteredFormLocs.length}) --</option>
                {filteredFormLocs.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.direction})
                  </option>
                ))}
              </select>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={pMissingLoc}
                onChange={(e) => setPMissingLoc(e.target.checked)}
              />
              My locality is missing — flag for admin location review
            </label>
          </div>

          <input
            value={pNeighbourhood}
            onChange={(e) => setPNeighbourhood(e.target.value)}
            placeholder="Neighbourhood / Landmark"
            className="px-3.5 py-2.5 rounded-lg border border-slate-300"
          />
          <input
            value={pColony}
            onChange={(e) => setPColony(e.target.value)}
            placeholder="Colony / Venture"
            className="px-3.5 py-2.5 rounded-lg border border-slate-300"
          />
          <input
            value={pLayout}
            onChange={(e) => setPLayout(e.target.value)}
            placeholder="Layout / Survey No."
            className="px-3.5 py-2.5 rounded-lg border border-slate-300"
          />
          <input
            value={pStreet}
            onChange={(e) => setPStreet(e.target.value)}
            placeholder="Street / Road"
            className="px-3.5 py-2.5 rounded-lg border border-slate-300"
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Price Value (INR) *</label>
            <input
              required
              type="number"
              min={1}
              value={pPriceVal}
              onChange={(e) => setPPriceVal(e.target.value)}
              placeholder="e.g., 4500000"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Price Label</label>
            <input
              value={pPriceLabel}
              onChange={(e) => setPPriceLabel(e.target.value)}
              placeholder="e.g., ₹45 Lakhs"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              required
              type="number"
              min={1}
              value={pAreaSize}
              onChange={(e) => setPAreaSize(e.target.value)}
              placeholder="Area size *"
              className="px-3.5 py-2.5 rounded-lg border border-slate-300"
            />
            <select
              value={pAreaUnit}
              onChange={(e) => setPAreaUnit(e.target.value as 'sq.ft' | 'sq.yds' | 'acres')}
              className="px-3.5 py-2.5 rounded-lg border border-slate-300"
            >
              <option value="sq.yds">sq.yds</option>
              <option value="sq.ft">sq.ft</option>
              <option value="acres">acres</option>
            </select>
          </div>

          <div>
            <input
              value={pPin}
              onChange={(e) => setPPin(e.target.value)}
              placeholder="6-digit PIN Code"
              maxLength={6}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300"
            />
            {pPin && !pinSet.has(pPin) && (
              <p className="text-[11px] text-amber-700 mt-1">
                PIN not yet in {city.name} verified master — listing will be flagged for review.
              </p>
            )}
          </div>

          <input
            required
            value={pAgentName}
            onChange={(e) => setPAgentName(e.target.value)}
            placeholder="Agent / Owner Name *"
            className="px-3.5 py-2.5 rounded-lg border border-slate-300"
          />
          <input
            required
            value={pAgentPhone}
            onChange={(e) => setPAgentPhone(e.target.value)}
            placeholder="Contact Phone *"
            className="px-3.5 py-2.5 rounded-lg border border-slate-300"
          />

          <div className="md:col-span-2">
            <textarea
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              rows={3}
              placeholder="Highlights, facing, approvals (DTCP / CRDA / LRS / Clear Title)..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300"
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Pin Exact GPS Coordinates {pCoords ? `(${pCoords.lat}, ${pCoords.lng})` : '(optional)'}
              </span>
              <button
                type="button"
                onClick={handleUseDeviceGps}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-xs font-semibold text-[#0369A1]"
              >
                <Crosshair className="w-3.5 h-3.5" />
                Use My GPS
              </button>
            </div>
            <RegionalCityMap
              city={city}
              locations={locations}
              properties={[]}
              activeDirection={pDir}
              heightClass="h-[300px]"
              pickerMode
              pickedCoords={pCoords}
              onPickCoords={setPCoords}
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B2545] hover:bg-[#0284C7] text-white text-sm font-semibold disabled:opacity-60"
            >
              <PlusCircle className="w-4 h-4" />
              {busy ? 'Saving...' : isAdmin ? 'Publish Property Live' : 'Submit for Approval'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ADMIN MANAGEMENT VIEW
  if (!isAdmin) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
        <ShieldCheck className="w-10 h-10 text-[#0B2545] mx-auto" />
        <h3 className="font-display text-xl font-bold text-[#0B2545]">
          Admin Sign-In Required — {city.name}
        </h3>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Sign in with the authorised administrator account to manage {city.name} locations, bulk
          CSV imports, Gazette ward records, agent assignments, property approvals, and enquiries.
        </p>
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#0284C7] text-white text-sm font-semibold"
        >
          <LogIn className="w-4 h-4" />
          Sign In with Google
        </button>
      </div>
    );
  }

  const cityProps = properties.filter(
    (p) => p.citySlug === city.slug || p.city?.toLowerCase() === city.name.toLowerCase()
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-[#0B2545]">
            {city.name} Admin Console
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {city.bodyName} · Signed in as {user?.email}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSeedCityToFirestore()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold"
          >
            <Database className="w-3.5 h-3.5" />
            Seed {city.name} to Firestore
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`px-4 py-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
            notice.type === 'ok'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          {notice.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          {notice.msg}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['locations', `Locations (${locations.length})`],
            ['import', 'CSV / XLSX Import'],
            [
              'wards',
              city.adminType === 'municipality' || city.adminType === 'nagar_panchayat'
                ? `Wards (${city.expectedWardCount})`
                : 'Panchayat Wards',
            ],
            ['agents', `Agents (${assignments.length})`],
            ['properties', `Listings (${cityProps.length})`],
            ['enquiries', 'Enquiries'],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => setAdminTab(k)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              adminTab === k
                ? 'bg-[#0B2545] text-white border-[#0B2545]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {adminTab === 'locations' && (
        <div className="space-y-6">
          {duplicateNames.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Duplicate locality names detected:{' '}
              {duplicateNames.map(([n, c]) => `${n} (${c})`).join(', ')}
            </div>
          )}

          <form
            onSubmit={handleAddLocation}
            className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3 p-4 rounded-xl bg-[#F4F7FA] border border-slate-200 text-xs"
          >
            <input
              required
              value={lName}
              onChange={(e) => setLName(e.target.value)}
              placeholder="New Locality / Colony / Village *"
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white sm:col-span-2"
            />
            <select
              value={lScope}
              onChange={(e) => setLScope(e.target.value as 'core' | 'greater')}
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
            >
              <option value="core">{city.coreLabel}</option>
              <option value="greater">{city.greaterLabel}</option>
            </select>
            <select
              value={lDir}
              onChange={(e) => setLDir(e.target.value as RegionalDirection)}
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
            >
              {REGIONAL_DIRECTIONS.map((d) => (
                <option key={d.id} value={d.id}>{d.shortTitle}</option>
              ))}
            </select>
            <select
              value={lLevel}
              onChange={(e) => setLLevel(e.target.value as RegionalLevel)}
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
            >
              {ADDABLE_LEVELS.map((lv) => (
                <option key={lv} value={lv}>{lv.replace('_', ' ')}</option>
              ))}
            </select>
            <input
              value={lPin}
              onChange={(e) => setLPin(e.target.value)}
              placeholder="PIN (6 digits)"
              maxLength={6}
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
            />
            <input
              value={lWardRef}
              onChange={(e) => setLWardRef(e.target.value)}
              placeholder="Ward ref"
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
            />
            <input
              value={lLat}
              onChange={(e) => setLLat(e.target.value)}
              placeholder="Latitude (optional)"
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
            />
            <input
              value={lLng}
              onChange={(e) => setLLng(e.target.value)}
              placeholder="Longitude (optional)"
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
            />
            <input
              value={lSource}
              onChange={(e) => setLSource(e.target.value)}
              placeholder="Source citation"
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
            />
            <input
              value={lSummary}
              onChange={(e) => setLSummary(e.target.value)}
              placeholder="Short summary"
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-lg bg-[#0B2545] hover:bg-[#0284C7] text-white font-semibold"
            >
              + Add Location
            </button>
          </form>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 uppercase">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Scope</th>
                  <th className="p-3">Dir</th>
                  <th className="p-3">PIN</th>
                  <th className="p-3">GIS</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leafLocations.map((loc) => (
                  <tr key={loc.id} className="hover:bg-slate-50/70">
                    <td className="p-3 font-semibold text-[#0B2545]">{loc.name}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          loc.corporationClass === city.coreClass
                            ? 'bg-sky-100 text-sky-900'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {loc.corporationClass === city.coreClass ? 'CORE' : 'GREATER'}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600">{loc.direction}</td>
                    <td className="p-3 font-mono">{loc.pinCode || '—'}</td>
                    <td className="p-3 text-slate-600">
                      {loc.lat !== undefined ? 'Verified' : 'Pending'}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          loc.verificationStatus === 'verified'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {loc.verificationStatus}
                      </span>
                    </td>
                    <td className="p-3 flex gap-1.5">
                      {loc.verificationStatus !== 'verified' && (
                        <button
                          type="button"
                          onClick={() => void handleVerifyLocation(loc)}
                          className="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-semibold"
                        >
                          Verify
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleToggleLocation(loc)}
                        className="px-2 py-1 rounded border border-slate-200 text-slate-700 text-[10px] font-semibold"
                      >
                        {loc.active ? 'Deactivate' : 'Restore'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {adminTab === 'import' && (
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-2">
            <p className="font-semibold text-[#0B2545] flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-[#0284C7]" />
              Bulk CSV / XLSX Location Import — {city.name}
            </p>
            <p className="text-slate-600">
              Columns: <code>name, direction, scope (core|greater), level, pinCode, wardRef, lat, lng, source</code>.
              Imported records stage as <code>pending_verification</code> until admin review.
            </p>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B2545] text-white font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Select CSV / XLSX File
              <input type="file" accept=".csv,.xlsx,.xls" onChange={handleBulkLocFile} className="hidden" />
            </label>
            {lastBatchId && (
              <button
                type="button"
                onClick={() => void handleRollbackBatch()}
                className="ml-2 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-600 text-white font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Rollback Batch ({lastBatchId})
              </button>
            )}
          </div>

          {bulkPreview.length > 0 && (
            <div className="space-y-3">
              <div className="max-h-72 overflow-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr>
                      <th className="p-2">Row</th>
                      <th className="p-2">Name</th>
                      <th className="p-2">Dir</th>
                      <th className="p-2">Scope</th>
                      <th className="p-2">PIN</th>
                      <th className="p-2">Validation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bulkPreview.map((r) => (
                      <tr key={r.rowNum}>
                        <td className="p-2">{r.rowNum}</td>
                        <td className="p-2 font-semibold">{r.name || '—'}</td>
                        <td className="p-2">{r.direction}</td>
                        <td className="p-2">{r.corporationClass}</td>
                        <td className="p-2 font-mono">{r.pinCode || '—'}</td>
                        <td className="p-2">
                          {r.issue ? (
                            <span className="text-rose-700 font-semibold">{r.issue}</span>
                          ) : (
                            <span className="text-emerald-700 font-semibold">Ready</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleCommitBulkLocations()}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              >
                Stage {bulkPreview.filter((r) => r.approved && !r.issue).length} Rows to Firestore
              </button>
            </div>
          )}
        </div>
      )}

      {adminTab === 'wards' && (
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
            <p className="font-semibold text-[#0B2545]">
              {city.adminType === 'municipality' || city.adminType === 'nagar_panchayat'
                ? `${city.bodyName} Official ${city.expectedWardCount}-Ward Gazette Importer`
                : `${city.bodyName} Panchayat Ward / Revenue Village Importer`}
            </p>
            <p className="text-slate-700">{city.wardNote}</p>
            <p className="text-slate-600">
              Upload CSV/XLSX with columns:{' '}
              <code>wardNumber, label, northBoundary, southBoundary, eastBoundary, westBoundary, originalText</code>.
            </p>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B2545] text-white font-semibold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Upload Official Ward File
              <input type="file" accept=".csv,.xlsx,.xls" onChange={handleWardFile} className="hidden" />
            </label>
          </div>
          {wardPreview.length > 0 && (
            <div className="space-y-2">
              <p className="font-semibold text-slate-800">{wardPreview.length} wards ready to import.</p>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleCommitWards()}
                className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold"
              >
                Import Verified Wards to Firestore
              </button>
            </div>
          )}
        </div>
      )}

      {adminTab === 'agents' && (
        <div className="space-y-4 text-xs">
          <form onSubmit={handleAddAssignment} className="grid grid-cols-1 sm:grid-cols-5 gap-2 p-4 rounded-xl bg-[#F4F7FA] border border-slate-200">
            <input required value={aName} onChange={(e) => setAName(e.target.value)} placeholder="Agent / Manager Name *" className="px-3 py-2 rounded-lg border border-slate-300 bg-white" />
            <input value={aPhone} onChange={(e) => setAPhone(e.target.value)} placeholder="Phone" className="px-3 py-2 rounded-lg border border-slate-300 bg-white" />
            <select value={aRole} onChange={(e) => setARole(e.target.value as 'chairman' | 'senior_management' | 'manager' | 'agent')} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
              <option value="agent">Field Agent</option>
              <option value="manager">Area Manager</option>
              <option value="senior_management">Senior Management</option>
              <option value="chairman">Chairman</option>
            </select>
            <select value={aScopeId} onChange={(e) => { setAScopeId(e.target.value); setAScopeType('locality'); }} className="px-3 py-2 rounded-lg border border-slate-300 bg-white" required>
              <option value="">Assign Scope...</option>
              <option value={`${city.slug}-body`}>{city.bodyName} (Full)</option>
              {leafLocations.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
            <button type="submit" disabled={busy} className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B2545] text-white font-semibold">
              <UserCheck className="w-3.5 h-3.5" /> Assign
            </button>
          </form>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
            {assignments.length === 0 ? (
              <p className="p-4 text-slate-500">No active agent assignments yet for {city.name}.</p>
            ) : (
              assignments.map((a) => (
                <div key={a.id} className="p-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#0B2545]">{a.agentName} ({a.hierarchyRole})</p>
                    <p className="text-slate-500">{a.scopeLabel} {a.agentPhone ? `· ${a.agentPhone}` : ''}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {adminTab === 'properties' && (
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl text-xs">
          {cityProps.length === 0 ? (
            <p className="p-4 text-slate-500">No Firestore listings registered yet for {city.name}.</p>
          ) : (
            cityProps.map((p) => (
              <div key={p.id} className="p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#0B2545]">{p.title}</p>
                  <p className="text-slate-500">
                    {p.category} · {p.priceLabel} · {p.localityName} ·{' '}
                    <span className="font-semibold uppercase">{p.status}</span>
                  </p>
                </div>
                <div className="flex gap-1.5">
                  {p.status !== 'active' && (
                    <button type="button" onClick={() => void handlePropertyStatus(p, 'active')} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold">
                      Approve
                    </button>
                  )}
                  {p.status !== 'archived' && (
                    <button type="button" onClick={() => void handlePropertyStatus(p, 'archived')} className="px-2.5 py-1 rounded border border-slate-200 text-slate-700 font-semibold">
                      Archive
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDoc(doc(db, 'properties', p.id));
                      onDataChanged();
                    }}
                    className="p-1.5 rounded text-rose-600 hover:bg-rose-50"
                    aria-label="Delete listing"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {adminTab === 'enquiries' && (
        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl text-xs">
          {enquiries.length === 0 ? (
            <p className="p-4 text-slate-500">No enquiries recorded yet for {city.name}.</p>
          ) : (
            enquiries.map((enq) => (
              <div key={enq.id} className="p-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#0B2545]">{enq.name} · {enq.phone}</p>
                  <p className="text-slate-600">{enq.localityName} · {enq.interest || 'General'}</p>
                  {enq.message && <p className="text-slate-500 mt-0.5">{enq.message}</p>}
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => void handleEnquiryStatus(enq.id, 'contacted')} className="px-2.5 py-1 rounded bg-sky-600 text-white font-semibold">
                    Mark Contacted
                  </button>
                  <button type="button" onClick={() => void handleEnquiryStatus(enq.id, 'closed')} className="px-2.5 py-1 rounded border border-slate-200 text-slate-700 font-semibold">
                    Close
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
