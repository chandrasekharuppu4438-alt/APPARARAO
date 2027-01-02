import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  calculateTransactionAllocations,
  DEFAULT_PERFORMANCE_TARGETS,
  DEFAULT_PROMOTION_RULES,
  resolveReportingChainSnapshot,
  type ChainSnapshotSlot,
  type CommissionAllocationRow,
  type DesignationCode,
  type EmployeeRecord,
  type PerformanceTargetConfig,
  type PromotionApplicationRecord,
  type PromotionRule,
  type PropertySaleRecord,
  type SaleStage,
} from '../data/promotionCommissionPolicy';
import {
  activeFirebaseDatabaseId,
  activeFirebaseProjectId,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';

export interface CommissionTransactionDoc {
  id: string;
  saleId: string;
  saleReference: string;
  propertyTitle: string;
  sellerEmployeeId: string;
  sellerName: string;
  totalPool: number;
  allocatedToManagers: number;
  vacantUnallocated: number;
  paidTotal: number;
  approvedUnpaidTotal: number;
  pendingTotal: number;
  reconciled: boolean;
  status: 'calculated' | 'approved' | 'paid' | 'reversed';
  chainSnapshot: ChainSnapshotSlot[];
  createdAt?: string;
}

export interface UnallocatedLedgerDoc {
  id: string;
  saleId: string;
  saleReference: string;
  designation: string;
  amount: number;
  status: 'held' | 'reassigned' | 'adjusted';
  note: string;
  createdAt: string;
}

export interface AuditLogDoc {
  id: string;
  category: string;
  action: string;
  actorEmail: string;
  createdAt: string;
}

export interface PortalNotificationDoc {
  id: string;
  employeeId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface ReferralCodeDoc {
  code: string;
  designation: DesignationCode;
  reportingManagerId: string | null;
  reportingManagerName: string | null;
  ownerEmployeeId?: string;
  createdByUid?: string;
  maxUses: number;
  usedCount: number;
  active: boolean;
  note: string;
  createdBy: string;
  createdAt: string;
  lastUsedBy?: string;
}

export interface PortalDataset {
  employees: EmployeeRecord[];
  rules: PromotionRule[];
  targets: PerformanceTargetConfig[];
  sales: PropertySaleRecord[];
  applications: PromotionApplicationRecord[];
  transactions: CommissionTransactionDoc[];
  allocations: CommissionAllocationRow[];
  unallocatedLedger: UnallocatedLedgerDoc[];
  auditLogs: AuditLogDoc[];
  notifications: PortalNotificationDoc[];
  referralCodes: ReferralCodeDoc[];
}

function nowIso() {
  return new Date().toISOString();
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, '');
}

export function isValidUsernameFormat(username: string): boolean {
  return /^[a-z0-9._-]{3,32}$/.test(username);
}

export function usernameToAuthEmail(username: string): string {
  return `${normalizeUsername(username)}@staff.aparealventures.com`;
}

export const ROOT_SPONSOR_CODE = 'APA_CC_0001';
export const ROOT_SPONSOR_NAME = 'Chandrasekhar Uppu';
export const REFERRAL_SEQ_START = 2103;

export function normalizeReferralCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
}

export function isValidReferralCodeFormat(code: string): boolean {
  return /^[A-Z0-9_-]{4,32}$/.test(code);
}

function randomFourDigitFromStart(minVal = REFERRAL_SEQ_START, maxVal = 9999): number {
  const span = Math.max(1, maxVal - minVal + 1);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return minVal + (buf[0] % span);
  }
  return minVal + Math.floor(Math.random() * span);
}

export function generateRandomCodeSegment(length = 4): string {
  if (length === 4) return String(randomFourDigitFromStart());
  const chars = '0123456789';
  const buf = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < length; i++) buf[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(buf, (b) => chars[b % chars.length]).join('');
}

/**
 * Generates a paired unique Member ID (APA_<RANK>_####) and personal Sponsor
 * Referral Code (APA_CC_####) starting sequentially from 2103 (e.g. APA_CC_2103).
 */
export async function generateUniqueCodePair(designation: DesignationCode): Promise<{
  employeeId: string;
  referralCode: string;
}> {
  const slug = designation.replace(/[^A-Z0-9]/g, '') || 'MM';

  // 1. Try sequential numbers starting from APA_CC_2103
  for (let offset = 0; offset < 15; offset++) {
    const num = REFERRAL_SEQ_START + offset;
    const referralCode = `APA_CC_${num}`;
    try {
      const snap = await getDoc(doc(db, 'referral_codes', referralCode));
      if (!snap.exists()) {
        return { employeeId: `APA_${slug}_${num}`, referralCode };
      }
    } catch {
      return { employeeId: `APA_${slug}_${num}`, referralCode };
    }
  }

  // 2. Fall back to random 4-digit number >= 2103
  for (let attempt = 0; attempt < 10; attempt++) {
    const num = randomFourDigitFromStart(REFERRAL_SEQ_START, 9999);
    const referralCode = `APA_CC_${num}`;
    try {
      const snap = await getDoc(doc(db, 'referral_codes', referralCode));
      if (!snap.exists()) {
        return { employeeId: `APA_${slug}_${num}`, referralCode };
      }
    } catch {
      return { employeeId: `APA_${slug}_${num}`, referralCode };
    }
  }

  const tail = String(Date.now()).slice(-5);
  return { employeeId: `APA_${slug}_${tail}`, referralCode: `APA_CC_${tail}` };
}

export async function generateUniqueEmployeeId(designation: DesignationCode): Promise<string> {
  const pair = await generateUniqueCodePair(designation);
  return pair.employeeId;
}

export async function generateUniqueReferralCode(prefix = 'APA_CC'): Promise<string> {
  const cleanPrefix = prefix.replace(/[^A-Z0-9_]/g, '').slice(0, 12) || 'APA_CC';
  if (cleanPrefix === 'APA_CC') {
    const pair = await generateUniqueCodePair('MM');
    return pair.referralCode;
  }
  for (let offset = 0; offset < 15; offset++) {
    const candidate = `${cleanPrefix}_${REFERRAL_SEQ_START + offset}`;
    try {
      const snap = await getDoc(doc(db, 'referral_codes', candidate));
      if (!snap.exists()) return candidate;
    } catch {
      return candidate;
    }
  }
  return `${cleanPrefix}_${randomFourDigitFromStart(REFERRAL_SEQ_START, 9999)}`;
}

export async function verifyReferralCode(rawCode: string): Promise<ReferralCodeDoc> {
  const code = normalizeReferralCode(rawCode);
  if (!isValidReferralCodeFormat(code)) {
    throw new Error('Enter a valid referral code (e.g. APA_CC_0001 or APA_CC_2103).');
  }
  let snap;
  try {
    snap = await getDoc(doc(db, 'referral_codes', code));
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    const fbCode =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code ?? '')
        : '';
    if (fbCode === 'unavailable' || rawMsg.toLowerCase().includes('client is offline')) {
      console.error(`Firestore offline on ${activeFirebaseProjectId} / ${activeFirebaseDatabaseId}:`, rawMsg);
      throw new Error(
        `Cannot reach Firestore database "${activeFirebaseDatabaseId}" in project "${activeFirebaseProjectId}". Check your internet connection and verify the Firestore database exists in Firebase Console.`
      );
    }
    if (fbCode === 'permission-denied' || rawMsg.toLowerCase().includes('insufficient permissions')) {
      console.error(`Firestore permission denied on referral_codes/${code}:`, rawMsg);
      throw new Error(
        `Permission denied checking referral code "${code}" in project "${activeFirebaseProjectId}". Publish the latest firestore.rules in Firebase Console → Firestore Database → Rules.`
      );
    }
    handleFirestoreError(err, OperationType.GET, `referral_codes/${code}`);
  }
  if (!snap.exists()) {
    if (code === ROOT_SPONSOR_CODE) {
      throw new Error(
        `Root sponsor code "${ROOT_SPONSOR_CODE}" is not activated yet. Sign in as Admin once and click "Activate ${ROOT_SPONSOR_CODE}" to enable it.`
      );
    }
    throw new Error(`Referral code "${code}" was not found. Ask your sponsor or Admin for a valid code.`);
  }
  const data = snap.data() as ReferralCodeDoc;
  if (!data.active) {
    throw new Error(`Referral code "${code}" has been revoked by Admin.`);
  }
  if ((data.usedCount ?? 0) >= (data.maxUses ?? 1)) {
    throw new Error(`Referral code "${code}" has already reached its usage limit (${data.usedCount}/${data.maxUses}).`);
  }
  return { ...data, code };
}

/**
 * Registers the root Chairman Club (CC) profile and sponsor referral code
 * APA_CC_0001 for Chandrasekhar Uppu (Admin-only, idempotent).
 */
export async function registerRootChairmanCode(payload: {
  actorUid: string;
  actorEmail: string;
  name?: string;
}): Promise<{ employee: EmployeeRecord; referralCode: ReferralCodeDoc }> {
  const name = (payload.name || ROOT_SPONSOR_NAME).trim().slice(0, 120);
  const email = payload.actorEmail.trim().toLowerCase();
  const existingEmp = await getDoc(doc(db, 'employees', ROOT_SPONSOR_CODE));
  const existingRef = await getDoc(doc(db, 'referral_codes', ROOT_SPONSOR_CODE));

  const employee: EmployeeRecord = existingEmp.exists()
    ? (existingEmp.data() as EmployeeRecord)
    : {
        employeeId: ROOT_SPONSOR_CODE,
        authUid: payload.actorUid,
        ownReferralCode: ROOT_SPONSOR_CODE,
        email,
        emailVerified: true,
        name,
        phone: '+91 95028 68829',
        designation: 'CC',
        reportingManagerId: null,
        reportingVerified: true,
        department: 'Executive Leadership',
        status: 'active',
        joiningDate: new Date().toISOString().slice(0, 10),
        personalSalesCount: 0,
        personalSalesVolume: 0,
        revenueContribution: 0,
        businessDevCount: 0,
        performanceScore: 0,
        customerSatisfactionScore: 0,
        complianceCleared: true,
        consistencyMet: true,
        salesRecordsVerified: true,
      };

  const referralCode: ReferralCodeDoc = existingRef.exists()
    ? { ...(existingRef.data() as ReferralCodeDoc), code: ROOT_SPONSOR_CODE }
    : {
        code: ROOT_SPONSOR_CODE,
        designation: 'MM',
        reportingManagerId: ROOT_SPONSOR_CODE,
        reportingManagerName: name,
        ownerEmployeeId: ROOT_SPONSOR_CODE,
        createdByUid: payload.actorUid,
        maxUses: 500,
        usedCount: 0,
        active: true,
        note: `Root Chairman Club sponsor ID for ${name}`,
        createdBy: email,
        createdAt: nowIso(),
      };

  try {
    const batch = writeBatch(db);
    if (!existingEmp.exists()) {
      batch.set(doc(db, 'employees', ROOT_SPONSOR_CODE), {
        ...employee,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    if (!existingRef.exists()) {
      batch.set(doc(db, 'referral_codes', ROOT_SPONSOR_CODE), {
        ...referralCode,
        createdAtTs: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    if (!existingEmp.exists() || !existingRef.exists()) {
      const logId = makeId('log');
      batch.set(doc(db, 'audit_logs', logId), {
        id: logId,
        category: 'referral_code',
        action: `Activated root sponsor ID ${ROOT_SPONSOR_CODE} for ${name} (CC)`,
        actorEmail: email,
        createdAt: nowIso(),
      });
      await batch.commit();
    }
    return { employee, referralCode };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `referral_codes/${ROOT_SPONSOR_CODE}`);
  }
}

export async function createReferralCodeByAdmin(payload: {
  customCode?: string;
  designation: DesignationCode;
  reportingManagerId: string | null;
  reportingManagerName: string | null;
  maxUses: number;
  note: string;
  actorEmail: string;
}): Promise<ReferralCodeDoc> {
  const autoCode = await generateUniqueReferralCode('APA_CC');
  const code = normalizeReferralCode(payload.customCode?.trim() || autoCode);
  if (!isValidReferralCodeFormat(code)) {
    throw new Error('Code must be 4–32 characters using letters, numbers, underscores, or dashes only.');
  }
  const maxUses = Math.max(1, Math.min(500, Math.floor(payload.maxUses || 1)));

  const existing = await getDoc(doc(db, 'referral_codes', code));
  if (existing.exists()) {
    throw new Error(`Referral code "${code}" already exists. Choose a different code.`);
  }

  const record: ReferralCodeDoc = {
    code,
    designation: payload.designation,
    reportingManagerId: payload.reportingManagerId || null,
    reportingManagerName: payload.reportingManagerName || null,
    maxUses,
    usedCount: 0,
    active: true,
    note: payload.note.trim().slice(0, 160),
    createdBy: payload.actorEmail,
    createdAt: nowIso(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'referral_codes', code), {
      ...record,
      createdAtTs: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const logId = makeId('log');
    batch.set(doc(db, 'audit_logs', logId), {
      id: logId,
      category: 'referral_code',
      action: `Created referral code ${code} for ${record.designation} (maxUses=${maxUses})`,
      actorEmail: payload.actorEmail,
      createdAt: nowIso(),
    });
    await batch.commit();
    return record;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `referral_codes/${code}`);
  }
}

export async function toggleReferralCodeStatus(
  code: string,
  active: boolean,
  actorEmail: string
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'referral_codes', code), {
      active,
      updatedAt: serverTimestamp(),
    });
    const logId = makeId('log');
    batch.set(doc(db, 'audit_logs', logId), {
      id: logId,
      category: 'referral_code',
      action: `${active ? 'Activated' : 'Revoked'} referral code ${code}`,
      actorEmail,
      createdAt: nowIso(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `referral_codes/${code}`);
  }
}

export async function deleteReferralCodeByAdmin(
  code: string,
  actorEmail: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'referral_codes', code));
    const logId = makeId('log');
    await setDoc(doc(db, 'audit_logs', logId), {
      id: logId,
      category: 'referral_code',
      action: `Deleted referral code ${code}`,
      actorEmail,
      createdAt: nowIso(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `referral_codes/${code}`);
  }
}

export { increment };

export async function loadMyEmployeeByEmail(
  email: string,
  authUid?: string
): Promise<EmployeeRecord | null> {
  try {
    if (authUid) {
      const qUid = query(
        collection(db, 'employees'),
        where('authUid', '==', authUid),
        limit(1)
      );
      const snapUid = await getDocs(qUid);
      if (!snapUid.empty) return snapUid.docs[0].data() as EmployeeRecord;
    }
    if (email) {
      const q1 = query(
        collection(db, 'employees'),
        where('email', '==', email),
        limit(1)
      );
      const snap1 = await getDocs(q1);
      if (!snap1.empty) return snap1.docs[0].data() as EmployeeRecord;
    }
    return null;
  } catch (err) {
    console.warn('Could not load employee profile:', err);
    return null;
  }
}

export async function loadAdminPortalDataset(): Promise<PortalDataset> {
  const safeList = async <T,>(colName: string, maxRows = 200): Promise<T[]> => {
    try {
      const snap = await getDocs(query(collection(db, colName), limit(maxRows)));
      return snap.docs.map((d) => ({ ...(d.data() as T) }));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, colName);
    }
  };

  const [
    employees,
    rulesRaw,
    targetsRaw,
    sales,
    applications,
    transactions,
    allocations,
    unallocatedLedger,
    auditLogs,
    notifications,
    referralCodes,
  ] = await Promise.all([
    safeList<EmployeeRecord>('employees', 250),
    safeList<PromotionRule>('promotion_rules', 20),
    safeList<PerformanceTargetConfig>('performance_targets', 20),
    safeList<PropertySaleRecord>('sales_records', 200),
    safeList<PromotionApplicationRecord>('promotion_applications', 200),
    safeList<CommissionTransactionDoc>('commission_transactions', 200),
    safeList<CommissionAllocationRow>('commission_allocations', 500),
    safeList<UnallocatedLedgerDoc>('unallocated_ledger', 200),
    safeList<AuditLogDoc>('audit_logs', 150),
    safeList<PortalNotificationDoc>('portal_notifications', 150),
    safeList<ReferralCodeDoc>('referral_codes', 200),
  ]);

  const rules = rulesRaw.length > 0 ? rulesRaw : DEFAULT_PROMOTION_RULES;
  const targets = targetsRaw.length > 0 ? targetsRaw : DEFAULT_PERFORMANCE_TARGETS;

  auditLogs.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  notifications.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  referralCodes.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  return {
    employees,
    rules,
    targets,
    sales,
    applications,
    transactions,
    allocations,
    unallocatedLedger,
    auditLogs,
    notifications,
    referralCodes,
  };
}

export async function requestEmployeeRegistration(payload: {
  authUid: string;
  email: string;
  name: string;
  phone: string;
}): Promise<EmployeeRecord> {
  const empId = `ARV-REQ-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  const record: EmployeeRecord = {
    employeeId: empId,
    authUid: payload.authUid,
    email: payload.email.trim().toLowerCase(),
    name: payload.name.trim().slice(0, 120),
    phone: payload.phone.trim().slice(0, 30),
    designation: 'MM',
    reportingManagerId: null,
    reportingVerified: false,
    department: 'Sales & Marketing',
    status: 'active',
    joiningDate: new Date().toISOString().slice(0, 10),
    personalSalesCount: 0,
    personalSalesVolume: 0,
    revenueContribution: 0,
    businessDevCount: 0,
    performanceScore: 0,
    customerSatisfactionScore: 0,
    complianceCleared: false,
    consistencyMet: false,
    salesRecordsVerified: false,
  };
  try {
    await setDoc(doc(db, 'employees', empId), {
      ...record,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return record;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `employees/${empId}`);
  }
}

export async function markMyEmailVerified(employeeId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'employees', employeeId), {
      emailVerified: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `employees/${employeeId}`);
  }
}

export async function saveEmployeeByAdmin(
  record: EmployeeRecord,
  actorEmail: string,
  previousManagerId?: string | null
): Promise<void> {
  try {
    const batch = writeBatch(db);
    const ref = doc(db, 'employees', record.employeeId);
    batch.set(
      ref,
      {
        ...record,
        email: record.email.trim().toLowerCase(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    if (previousManagerId !== undefined && previousManagerId !== record.reportingManagerId) {
      const hId = makeId('hier');
      batch.set(doc(db, 'management_hierarchy', hId), {
        id: hId,
        category: 'hierarchy_change',
        action: `${record.employeeId} reporting manager changed from ${previousManagerId || 'NONE'} to ${record.reportingManagerId || 'NONE'}`,
        actorEmail,
        createdAt: nowIso(),
      });
    }

    const logId = makeId('log');
    batch.set(doc(db, 'audit_logs', logId), {
      id: logId,
      category: 'employee',
      action: `Saved ${record.employeeId} (${record.name}) · ${record.designation} · ${record.status}`,
      actorEmail,
      createdAt: nowIso(),
    });

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `employees/${record.employeeId}`);
  }
}

export async function savePromotionRules(rules: PromotionRule[], actorEmail: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const r of rules) {
      batch.set(doc(db, 'promotion_rules', r.id), r);
    }
    const logId = makeId('log');
    batch.set(doc(db, 'audit_logs', logId), {
      id: logId,
      category: 'promotion_rules',
      action: `Updated ${rules.length} promotion count rules`,
      actorEmail,
      createdAt: nowIso(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'promotion_rules');
  }
}

export async function savePerformanceTarget(
  target: PerformanceTargetConfig,
  actorEmail: string
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'performance_targets', target.designation), {
      ...target,
      id: target.designation,
    });
    const logId = makeId('log');
    batch.set(doc(db, 'audit_logs', logId), {
      id: logId,
      category: 'performance_target',
      action: `Updated targets for ${target.designation} (period: ${target.evaluationPeriod || 'unset'})`,
      actorEmail,
      createdAt: nowIso(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `performance_targets/${target.designation}`);
  }
}

export async function createOrUpdateSaleRecord(
  sale: PropertySaleRecord,
  actorEmail: string
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'sales_records', sale.id), sale, { merge: true });
    const logId = makeId('log');
    batch.set(doc(db, 'audit_logs', logId), {
      id: logId,
      category: 'sale',
      action: `Saved sale ${sale.referenceNo} · stage=${sale.stage} · base=₹${sale.commissionBase}`,
      actorEmail,
      createdAt: nowIso(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `sales_records/${sale.id}`);
  }
}

export async function updateSaleStage(
  saleId: string,
  stage: SaleStage,
  actorEmail: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'sales_records', saleId), { stage });
    const logId = makeId('log');
    await setDoc(doc(db, 'audit_logs', logId), {
      id: logId,
      category: 'sale_stage',
      action: `Sale ${saleId} moved to stage "${stage}"`,
      actorEmail,
      createdAt: nowIso(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `sales_records/${saleId}`);
  }
}

/**
 * Generates commission allocations ONLY for verified, completed sales,
 * strictly preventing duplicate generation per sale ID.
 * Captures an immutable transaction-time hierarchy snapshot.
 */
export async function generateCommissionForSale(
  sale: PropertySaleRecord,
  allEmployees: EmployeeRecord[],
  actorEmail: string
): Promise<CommissionTransactionDoc> {
  if (sale.stage !== 'completed') {
    throw new Error('Commission can only be generated after property sale completion.');
  }
  if (sale.commissionGenerated) {
    throw new Error(`Commission already generated for ${sale.referenceNo} (duplicate blocked).`);
  }

  const seller = allEmployees.find((e) => e.employeeId === sale.sellerEmployeeId);
  if (!seller) {
    throw new Error(`Seller employee ${sale.sellerEmployeeId} not found.`);
  }

  const chainSnapshot = resolveReportingChainSnapshot(seller, allEmployees);
  const calc = calculateTransactionAllocations(sale, chainSnapshot);

  const txDoc: CommissionTransactionDoc = {
    id: `TX_${sale.id}`,
    saleId: sale.id,
    saleReference: sale.referenceNo,
    propertyTitle: sale.propertyTitle,
    sellerEmployeeId: sale.sellerEmployeeId,
    sellerName: sale.sellerName,
    totalPool: calc.totalPool,
    allocatedToManagers: calc.allocatedToManagers,
    vacantUnallocated: calc.vacantUnallocated,
    paidTotal: 0,
    approvedUnpaidTotal: 0,
    pendingTotal: calc.allocatedToManagers,
    reconciled: calc.reconciled,
    status: 'calculated',
    chainSnapshot,
    createdAt: nowIso(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'commission_transactions', txDoc.id), txDoc);
    batch.update(doc(db, 'sales_records', sale.id), { commissionGenerated: true });

    for (const row of calc.allocations) {
      batch.set(doc(db, 'commission_allocations', row.id), row);
      if (row.isVacant) {
        const ledgerDoc: UnallocatedLedgerDoc = {
          id: `UL_${row.id}`,
          saleId: sale.id,
          saleReference: sale.referenceNo,
          designation: row.designation,
          amount: row.amount,
          status: 'held',
          note: `Vacant ${row.designation} share retained in company ledger (no auto-redistribution).`,
          createdAt: nowIso(),
        };
        batch.set(doc(db, 'unallocated_ledger', ledgerDoc.id), ledgerDoc);
      }
    }

    const logId = makeId('log');
    batch.set(doc(db, 'audit_logs', logId), {
      id: logId,
      category: 'commission_generated',
      action: `Generated ₹${calc.totalPool} pool for ${sale.referenceNo} (Allocated ₹${calc.allocatedToManagers}, Unallocated ₹${calc.vacantUnallocated})`,
      actorEmail,
      createdAt: nowIso(),
    });

    await batch.commit();
    return txDoc;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `commission_transactions/${txDoc.id}`);
  }
}

export async function approveAndPayAllocation(
  allocation: CommissionAllocationRow,
  tx: CommissionTransactionDoc,
  action: 'approve' | 'pay_full',
  paymentRef: string,
  actorEmail: string
): Promise<void> {
  if (allocation.isVacant) {
    throw new Error('Vacant management shares stay in the unallocated ledger and cannot be paid directly.');
  }
  if (action === 'pay_full' && allocation.status !== 'approved') {
    throw new Error('Finance approval is required before full payment release.');
  }
  if (allocation.status === 'paid') {
    throw new Error('Duplicate payment blocked: allocation is already paid.');
  }

  try {
    const batch = writeBatch(db);
    const allocRef = doc(db, 'commission_allocations', allocation.id);
    const txRef = doc(db, 'commission_transactions', tx.id);

    if (action === 'approve') {
      batch.update(allocRef, { status: 'approved' });
      batch.update(txRef, {
        pendingTotal: Math.max(0, tx.pendingTotal - allocation.amount),
        approvedUnpaidTotal: tx.approvedUnpaidTotal + allocation.amount,
        status: 'approved',
      });
    } else {
      const paidAt = nowIso();
      batch.update(allocRef, { status: 'paid', paymentRef, paidAt });
      const newPaid = tx.paidTotal + allocation.amount;
      batch.update(txRef, {
        approvedUnpaidTotal: Math.max(0, tx.approvedUnpaidTotal - allocation.amount),
        paidTotal: newPaid,
        status: newPaid >= tx.allocatedToManagers ? 'paid' : 'approved',
      });
      const payId = makeId('pay');
      batch.set(doc(db, 'commission_payments', payId), {
        id: payId,
        category: 'full_payment',
        action: `Paid full ₹${allocation.amount} to ${allocation.employeeId} (${allocation.designation}) · Ref: ${paymentRef}`,
        actorEmail,
        createdAt: paidAt,
      });
      if (allocation.employeeId) {
        const notifId = makeId('notif');
        batch.set(doc(db, 'portal_notifications', notifId), {
          id: notifId,
          employeeId: allocation.employeeId,
          title: `Commission Paid: ₹${allocation.amount}`,
          message: `Full ${allocation.designation} payout (${allocation.individualPct}%) released for ${allocation.saleReference}. Ref: ${paymentRef}.`,
          read: false,
          createdAt: paidAt,
        });
      }
    }

    const logId = makeId('log');
    batch.set(doc(db, 'audit_logs', logId), {
      id: logId,
      category: action === 'approve' ? 'commission_approve' : 'commission_pay',
      action: `${action === 'approve' ? 'Approved' : 'Paid full'} ₹${allocation.amount} (${allocation.designation} · ${allocation.saleReference})`,
      actorEmail,
      createdAt: nowIso(),
    });

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `commission_allocations/${allocation.id}`);
  }
}

export async function submitPromotionApplication(
  employee: EmployeeRecord,
  toDesignation: DesignationCode,
  directEligibleCount: number,
  requiredDirectCount: number
): Promise<PromotionApplicationRecord> {
  const id = makeId('promo');
  const app: PromotionApplicationRecord = {
    id,
    employeeId: employee.employeeId,
    employeeName: employee.name,
    fromDesignation: employee.designation,
    toDesignation,
    reportingManagerId: employee.reportingManagerId,
    directEligibleCount,
    requiredDirectCount,
    performanceScore: employee.performanceScore,
    status: 'under_review',
    submittedAt: nowIso(),
  };
  try {
    await setDoc(doc(db, 'promotion_applications', id), app);
    return app;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `promotion_applications/${id}`);
  }
}

export async function decidePromotionApplication(
  application: PromotionApplicationRecord,
  decision: 'manager_verified' | 'approve_and_promote' | 'reject',
  note: string,
  actorEmail: string
): Promise<void> {
  try {
    const batch = writeBatch(db);
    const decidedAt = nowIso();
    const appRef = doc(db, 'promotion_applications', application.id);

    if (decision === 'manager_verified') {
      batch.update(appRef, {
        status: 'manager_verified',
        reviewedBy: actorEmail,
        decisionNote: note,
      });
    } else if (decision === 'reject') {
      batch.update(appRef, {
        status: 'rejected',
        reviewedBy: actorEmail,
        decisionNote: note || 'Requirements not satisfied',
        decidedAt,
      });
      const notifId = makeId('notif');
      batch.set(doc(db, 'portal_notifications', notifId), {
        id: notifId,
        employeeId: application.employeeId,
        title: `Promotion Application Rejected`,
        message: `Your application for ${application.toDesignation} was rejected: ${note || 'See missing requirements.'}`,
        read: false,
        createdAt: decidedAt,
      });
    } else {
      const certNo = `ARV-CERT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      batch.update(appRef, {
        status: 'promoted',
        reviewedBy: actorEmail,
        decisionNote: note || 'Approved & promoted by authorized management.',
        certificateNo: certNo,
        decidedAt,
      });
      batch.update(doc(db, 'employees', application.employeeId), {
        designation: application.toDesignation,
        updatedAt: serverTimestamp(),
      });
      const histId = makeId('hist');
      batch.set(doc(db, 'promotion_history', histId), {
        id: histId,
        category: 'promotion_activated',
        action: `${application.employeeId} promoted ${application.fromDesignation} → ${application.toDesignation} (${certNo})`,
        actorEmail,
        createdAt: decidedAt,
      });
      const apprId = makeId('appr');
      batch.set(doc(db, 'promotion_approvals', apprId), {
        id: apprId,
        category: 'approval',
        action: `Approved ${application.id} for ${application.employeeId} · ${note || 'Verified'}`,
        actorEmail,
        createdAt: decidedAt,
      });
      const notifId = makeId('notif');
      batch.set(doc(db, 'portal_notifications', notifId), {
        id: notifId,
        employeeId: application.employeeId,
        title: `Congratulations! Promoted to ${application.toDesignation}`,
        message: `Your new designation (${application.toDesignation}) is officially active. Certificate No: ${certNo}.`,
        read: false,
        createdAt: decidedAt,
      });
    }

    const logId = makeId('log');
    batch.set(doc(db, 'audit_logs', logId), {
      id: logId,
      category: 'promotion_decision',
      action: `Application ${application.id} (${application.employeeId}) → ${decision}`,
      actorEmail,
      createdAt: decidedAt,
    });

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `promotion_applications/${application.id}`);
  }
}
