export type DesignationCode =
  | 'MM'
  | 'SMM'
  | 'DGM'
  | 'GM'
  | 'CGM'
  | 'DED'
  | 'ED'
  | 'S&ED'
  | 'CC';

export type CommissionableDesignation = Exclude<DesignationCode, 'CC'>;

export type PromotionStatus =
  | 'not_started'
  | 'in_progress'
  | 'team_completed'
  | 'performance_pending'
  | 'eligible'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'promoted';

export type SaleStage =
  | 'enquiry'
  | 'registered'
  | 'booked'
  | 'advance_paid'
  | 'agreement'
  | 'verification'
  | 'completed'
  | 'cancelled';

export type CommissionTxStatus =
  | 'not_generated'
  | 'not_payable'
  | 'pending'
  | 'under_review'
  | 'calculated'
  | 'approved'
  | 'paid'
  | 'reversed';

export type RoleTier =
  | 'employee'
  | 'team_manager'
  | 'senior_management'
  | 'chairman'
  | 'super_admin';

export interface DesignationMeta {
  code: DesignationCode;
  fullTitle: string;
  shortTitle: string;
  rankLevel: number; // 1 = MM ... 9 = CC
  cumulativePct: number | null; // null for CC (no separate commission slice)
  individualPct: number | null;
  nextPromotion: DesignationCode | null;
  requiredDirectCount: number | null;
  defaultRoleTier: RoleTier;
  color: string;
  badgeClass: string;
  description: string;
}

export const DESIGNATION_ORDER_ASC: DesignationCode[] = [
  'MM',
  'SMM',
  'DGM',
  'GM',
  'CGM',
  'DED',
  'ED',
  'S&ED',
  'CC',
];

export const DESIGNATION_ORDER_DESC: DesignationCode[] = [
  'CC',
  'S&ED',
  'ED',
  'DED',
  'CGM',
  'GM',
  'DGM',
  'SMM',
  'MM',
];

export const COMMISSIONABLE_ORDER: CommissionableDesignation[] = [
  'MM',
  'SMM',
  'DGM',
  'GM',
  'CGM',
  'DED',
  'ED',
  'S&ED',
];

export const DESIGNATIONS: Record<DesignationCode, DesignationMeta> = {
  CC: {
    code: 'CC',
    fullTitle: 'Chairman Club',
    shortTitle: 'Chairman',
    rankLevel: 9,
    cumulativePct: null,
    individualPct: null,
    nextPromotion: null,
    requiredDirectCount: 1, // 1 S&ED reports to Chairman
    defaultRoleTier: 'chairman',
    color: '#B45309',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    description:
      'Top-level leadership appointment. One S&ED reports directly to the Chairman. Separate commission slice is disabled.',
  },
  'S&ED': {
    code: 'S&ED',
    fullTitle: 'Senior & Executive Director',
    shortTitle: 'Sr. & ED',
    rankLevel: 8,
    cumulativePct: 100,
    individualPct: 5,
    nextPromotion: null, // CC is an appointment, not a standard count promotion
    requiredDirectCount: null,
    defaultRoleTier: 'senior_management',
    color: '#0B2545',
    badgeClass: 'bg-[#0B2545] text-white border-[#0B2545]',
    description:
      'Executive head reporting directly to the Chairman Club. Earns final 5% incremental share (100% cumulative).',
  },
  ED: {
    code: 'ED',
    fullTitle: 'Executive Director',
    shortTitle: 'Exec. Director',
    rankLevel: 7,
    cumulativePct: 95,
    individualPct: 5,
    nextPromotion: 'S&ED',
    requiredDirectCount: 2,
    defaultRoleTier: 'senior_management',
    color: '#1E3A8A',
    badgeClass: 'bg-blue-900 text-white border-blue-900',
    description: 'Requires 2 qualified direct ED reports plus approved performance targets for S&ED promotion.',
  },
  DED: {
    code: 'DED',
    fullTitle: 'Deputy Executive Director',
    shortTitle: 'Dy. Exec. Dir.',
    rankLevel: 6,
    cumulativePct: 90,
    individualPct: 5,
    nextPromotion: 'ED',
    requiredDirectCount: 2,
    defaultRoleTier: 'senior_management',
    color: '#0F4C81',
    badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    description: 'Requires 2 qualified direct DED reports plus approved performance targets for ED promotion.',
  },
  CGM: {
    code: 'CGM',
    fullTitle: 'Chief General Manager',
    shortTitle: 'Chief GM',
    rankLevel: 5,
    cumulativePct: 85,
    individualPct: 5,
    nextPromotion: 'DED',
    requiredDirectCount: 2,
    defaultRoleTier: 'senior_management',
    color: '#0369A1',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
    description: 'Requires 2 qualified direct CGM reports plus approved performance targets for DED promotion.',
  },
  GM: {
    code: 'GM',
    fullTitle: 'General Manager',
    shortTitle: 'Gen. Manager',
    rankLevel: 4,
    cumulativePct: 80,
    individualPct: 10,
    nextPromotion: 'CGM',
    requiredDirectCount: 2,
    defaultRoleTier: 'team_manager',
    color: '#0284C7',
    badgeClass: 'bg-cyan-100 text-cyan-900 border-cyan-300',
    description: 'Requires 2 qualified direct GM reports plus approved performance targets for CGM promotion.',
  },
  DGM: {
    code: 'DGM',
    fullTitle: 'Deputy General Manager',
    shortTitle: 'Dy. GM',
    rankLevel: 3,
    cumulativePct: 70,
    individualPct: 10,
    nextPromotion: 'GM',
    requiredDirectCount: 3,
    defaultRoleTier: 'team_manager',
    color: '#0F766E',
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-300',
    description: 'Requires 3 qualified direct DGM reports plus approved performance targets for GM promotion.',
  },
  SMM: {
    code: 'SMM',
    fullTitle: 'Senior Marketing Manager',
    shortTitle: 'Sr. Mktg. Mgr',
    rankLevel: 2,
    cumulativePct: 60,
    individualPct: 10,
    nextPromotion: 'DGM',
    requiredDirectCount: 3,
    defaultRoleTier: 'team_manager',
    color: '#047857',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    description: 'Requires 3 qualified direct SMM reports plus approved performance targets for DGM promotion.',
  },
  MM: {
    code: 'MM',
    fullTitle: 'Marketing Manager',
    shortTitle: 'Mktg. Manager',
    rankLevel: 1,
    cumulativePct: 50,
    individualPct: 50,
    nextPromotion: 'SMM',
    requiredDirectCount: 3,
    defaultRoleTier: 'employee',
    color: '#334155',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    description: 'Requires 3 qualified direct MM reports plus approved performance targets for SMM promotion.',
  },
};

export interface PromotionRule {
  id: string;
  from: DesignationCode;
  to: DesignationCode;
  requiredDirect: number;
  active: boolean;
}

export const DEFAULT_PROMOTION_RULES: PromotionRule[] = [
  { id: 'MM_TO_SMM', from: 'MM', to: 'SMM', requiredDirect: 3, active: true },
  { id: 'SMM_TO_DGM', from: 'SMM', to: 'DGM', requiredDirect: 3, active: true },
  { id: 'DGM_TO_GM', from: 'DGM', to: 'GM', requiredDirect: 3, active: true },
  { id: 'GM_TO_CGM', from: 'GM', to: 'CGM', requiredDirect: 2, active: true },
  { id: 'CGM_TO_DED', from: 'CGM', to: 'DED', requiredDirect: 2, active: true },
  { id: 'DED_TO_ED', from: 'DED', to: 'ED', requiredDirect: 2, active: true },
  { id: 'ED_TO_SED', from: 'ED', to: 'S&ED', requiredDirect: 2, active: true },
];

export const OFFICIAL_COMMISSION_BASES = [2000, 1800, 1500, 1200, 1000] as const;

export const COMMISSION_POLICY_CONFIG = {
  name: 'AJA Real Ventures Management Commission',
  version: '1.0',
  currency: 'INR',
  calculationMethod: 'incremental_cumulative_difference',
  payableCondition: 'completed_property_sale',
  paymentMethod: 'full_payment_after_approval',
  vacantSharePolicy: 'unallocated_commission_ledger',
  chairmanSeparateCommission: false,
  vacantShareAutoRedistribution: false,
  partialPayout: false,
  requireFinanceApproval: true,
  designations: COMMISSIONABLE_ORDER.map((code) => ({
    code,
    entitlement: DESIGNATIONS[code].cumulativePct!,
    payout: DESIGNATIONS[code].individualPct!,
  })),
};

export interface PerformanceTargetConfig {
  id: string; // same as designation code
  designation: DesignationCode;
  evaluationPeriod: string; // e.g., 'Quarterly', '6 Months' — empty until Admin configures
  minPersonalSalesCount: number | null;
  minPersonalSalesVolume: number | null;
  minTeamSalesVolume: number | null;
  minRevenueContribution: number | null;
  minBusinessDevCount: number | null;
  minPerformanceScore: number | null; // 0..100
  minCustomerSatisfaction: number | null; // 0..100
  requireComplianceClearance: boolean;
  configured: boolean;
}

export const DEFAULT_PERFORMANCE_TARGETS: PerformanceTargetConfig[] = DESIGNATION_ORDER_ASC.filter(
  (code) => code !== 'CC' && code !== 'S&ED'
).map((designation) => ({
  id: designation,
  designation,
  evaluationPeriod: '',
  minPersonalSalesCount: null,
  minPersonalSalesVolume: null,
  minTeamSalesVolume: null,
  minRevenueContribution: null,
  minBusinessDevCount: null,
  minPerformanceScore: null,
  minCustomerSatisfaction: null,
  requireComplianceClearance: true,
  configured: false,
}));

export interface EmployeeRecord {
  employeeId: string; // e.g. ARV-MM-001
  authUid?: string;
  username?: string;
  referralCodeUsed?: string;
  ownReferralCode?: string;
  email: string;
  emailVerified?: boolean;
  name: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  country?: string;
  designation: DesignationCode;
  reportingManagerId: string | null;
  reportingVerified: boolean;
  department: string;
  status: 'active' | 'inactive' | 'pending';
  joiningDate: string;
  personalSalesCount: number;
  personalSalesVolume: number; // INR property sale value
  revenueContribution: number; // INR revenue contribution
  businessDevCount: number;
  performanceScore: number; // 0..100
  customerSatisfactionScore: number; // 0..100
  complianceCleared: boolean;
  consistencyMet: boolean;
  salesRecordsVerified: boolean;
  isSampleData?: boolean;
}

export interface DirectReportEvaluation {
  employee: EmployeeRecord;
  eligible: boolean;
  reasons: string[];
}

export interface PerformanceCheckItem {
  key: string;
  label: string;
  actualLabel: string;
  targetLabel: string;
  passed: boolean | null; // null = target not configured yet
}

export interface PromotionEvaluation {
  currentDesignation: DesignationCode;
  nextDesignation: DesignationCode | null;
  requiredDirect: number;
  eligibleDirectCount: number;
  totalDirectReports: number;
  downstreamExcludedCount: number;
  directReports: DirectReportEvaluation[];
  teamConditionMet: boolean;
  performanceConfigured: boolean;
  performanceConditionMet: boolean;
  performanceChecks: PerformanceCheckItem[];
  teamProgressPct: number;
  overallProgressPct: number;
  status: PromotionStatus;
  missingConditions: string[];
  teamSalesVolume: number;
}

export const PROMOTION_STATUS_META: Record<
  PromotionStatus,
  { label: string; badgeClass: string; description: string }
> = {
  not_started: {
    label: 'Not Started',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    description: 'Promotion progress has not started yet.',
  },
  in_progress: {
    label: 'In Progress',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    description: 'Actively building the required direct-report team.',
  },
  team_completed: {
    label: 'Team Completed',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    description: 'Required eligible direct managers achieved.',
  },
  performance_pending: {
    label: 'Performance Pending',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    description: 'Team completed, awaiting approved performance targets/verification.',
  },
  eligible: {
    label: 'Eligible',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    description: 'Both team and performance conditions satisfied. Ready to apply.',
  },
  under_review: {
    label: 'Under Review',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    description: 'Submitted application is being reviewed by management.',
  },
  approved: {
    label: 'Approved',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    description: 'Promotion approved, awaiting activation.',
  },
  rejected: {
    label: 'Rejected',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    description: 'Application rejected by management with reason.',
  },
  promoted: {
    label: 'Promoted',
    badgeClass: 'bg-[#0B2545] text-white border-[#0B2545]',
    description: 'New designation officially activated.',
  },
};

export const SALE_STAGE_META: Record<
  SaleStage,
  { label: string; commissionStatus: CommissionTxStatus; payable: boolean; badgeClass: string }
> = {
  enquiry: {
    label: 'Property Enquiry',
    commissionStatus: 'not_generated',
    payable: false,
    badgeClass: 'bg-slate-100 text-slate-600',
  },
  registered: {
    label: 'Customer Registration',
    commissionStatus: 'not_generated',
    payable: false,
    badgeClass: 'bg-slate-100 text-slate-700',
  },
  booked: {
    label: 'Property Booking',
    commissionStatus: 'not_payable',
    payable: false,
    badgeClass: 'bg-amber-50 text-amber-700',
  },
  advance_paid: {
    label: 'Advance Payment',
    commissionStatus: 'not_payable',
    payable: false,
    badgeClass: 'bg-amber-50 text-amber-800',
  },
  agreement: {
    label: 'Agreement Process',
    commissionStatus: 'pending',
    payable: false,
    badgeClass: 'bg-sky-50 text-sky-800',
  },
  verification: {
    label: 'Sale Completion Verification',
    commissionStatus: 'under_review',
    payable: false,
    badgeClass: 'bg-indigo-50 text-indigo-800',
  },
  completed: {
    label: 'Final Verification Completed',
    commissionStatus: 'calculated',
    payable: true,
    badgeClass: 'bg-emerald-50 text-emerald-800',
  },
  cancelled: {
    label: 'Cancelled / Refunded',
    commissionStatus: 'reversed',
    payable: false,
    badgeClass: 'bg-rose-50 text-rose-800',
  },
};

export interface PropertySaleRecord {
  id: string;
  referenceNo: string;
  propertyTitle: string;
  propertyCategory: string;
  plotAreaLabel: string;
  salePrice: number;
  commissionBase: number;
  sellerEmployeeId: string;
  sellerName: string;
  stage: SaleStage;
  saleDate: string;
  verifiedBy?: string;
  commissionGenerated: boolean;
  isSampleData?: boolean;
}

export interface ChainSnapshotSlot {
  designation: CommissionableDesignation;
  employeeId: string | null; // null = vacant
  employeeName: string | null;
  status: 'active' | 'vacant' | 'inactive';
}

export interface CommissionAllocationRow {
  id: string; // `${saleId}_${designation}`
  saleId: string;
  saleReference: string;
  designation: CommissionableDesignation;
  cumulativePct: number;
  individualPct: number;
  amount: number;
  employeeId: string | null;
  employeeName: string | null;
  isVacant: boolean;
  status: 'pending' | 'approved' | 'paid' | 'unallocated' | 'reversed';
  paymentRef?: string;
  paidAt?: string;
}

export interface PromotionApplicationRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  fromDesignation: DesignationCode;
  toDesignation: DesignationCode;
  reportingManagerId: string | null;
  directEligibleCount: number;
  requiredDirectCount: number;
  performanceScore: number;
  status: 'under_review' | 'manager_verified' | 'approved' | 'rejected' | 'promoted';
  submittedAt: string;
  reviewedBy?: string;
  decisionNote?: string;
  certificateNo?: string;
  decidedAt?: string;
}

export interface CommissionRowCalculation {
  designation: CommissionableDesignation;
  fullTitle: string;
  cumulativePct: number;
  individualPct: number;
  cumulativeAmount: number;
  individualAmount: number;
}

export function formatINR(value: number): string {
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export function calculateCommissionTable(baseAmount: number): CommissionRowCalculation[] {
  const safeBase = Number.isFinite(baseAmount) && baseAmount > 0 ? baseAmount : 0;
  let prevPct = 0;
  return COMMISSIONABLE_ORDER.map((code) => {
    const meta = DESIGNATIONS[code];
    const cumPct = meta.cumulativePct!;
    const indPct = cumPct - prevPct;
    prevPct = cumPct;
    return {
      designation: code,
      fullTitle: meta.fullTitle,
      cumulativePct: cumPct,
      individualPct: indPct,
      cumulativeAmount: Math.round((safeBase * cumPct) / 100),
      individualAmount: Math.round((safeBase * indPct) / 100),
    };
  });
}

function countDownstream(
  rootId: string,
  allEmployees: EmployeeRecord[]
): number {
  const directChildren = allEmployees.filter((e) => e.reportingManagerId === rootId);
  const directIds = new Set(directChildren.map((e) => e.employeeId));
  const visited = new Set<string>([rootId, ...directIds]);
  const queue = [...directChildren.map((e) => e.employeeId)];
  let downstream = 0;

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const emp of allEmployees) {
      if (emp.reportingManagerId === current && !visited.has(emp.employeeId)) {
        visited.add(emp.employeeId);
        downstream += 1;
        queue.push(emp.employeeId);
      }
    }
  }
  return downstream;
}

/**
 * Strictly enforces direct-report-only counting:
 * - Only immediate reports (`reportingManagerId === candidate.employeeId`)
 * - Active employment (`status === 'active'`)
 * - Exact matching designation (`emp.designation === candidate.designation`)
 * - Verified reporting relationship (`reportingVerified === true`)
 * - Verified sales records (`salesRecordsVerified === true`)
 * - Deduplicated by unique `employeeId`
 */
export function evaluateDirectTeamPromotion(
  candidate: EmployeeRecord,
  allEmployees: EmployeeRecord[],
  rules: PromotionRule[],
  target?: PerformanceTargetConfig | null,
  activeApplicationStatus?: PromotionApplicationRecord['status'] | null
): PromotionEvaluation {
  const rule = rules.find((r) => r.from === candidate.designation && r.active);
  const nextDesignation = rule?.to ?? null;
  const requiredDirect = rule?.requiredDirect ?? 0;

  // Deduplicate immediate reports by employeeId
  const seen = new Set<string>();
  const immediateReports: EmployeeRecord[] = [];
  for (const emp of allEmployees) {
    if (
      emp.employeeId !== candidate.employeeId &&
      emp.reportingManagerId === candidate.employeeId &&
      !seen.has(emp.employeeId)
    ) {
      seen.add(emp.employeeId);
      immediateReports.push(emp);
    }
  }

  const directEvaluations: DirectReportEvaluation[] = immediateReports.map((emp) => {
    const reasons: string[] = [];
    if (emp.status !== 'active') reasons.push(`Account is ${emp.status} (must be active)`);
    if (emp.designation !== candidate.designation) {
      reasons.push(`Holds ${emp.designation} (must hold ${candidate.designation})`);
    }
    if (!emp.reportingVerified) reasons.push('Reporting relationship pending verification');
    if (!emp.salesRecordsVerified) reasons.push('Sales & employment records pending verification');
    return {
      employee: emp,
      eligible: reasons.length === 0,
      reasons,
    };
  });

  const eligibleDirectCount = directEvaluations.filter((d) => d.eligible).length;
  const downstreamExcludedCount = countDownstream(candidate.employeeId, allEmployees);
  const teamSalesVolume = immediateReports.reduce(
    (sum, emp) => sum + (emp.status === 'active' ? emp.personalSalesVolume : 0),
    0
  );

  const teamConditionMet =
    Boolean(nextDesignation) && requiredDirect > 0 && eligibleDirectCount >= requiredDirect;
  const teamProgressPct =
    requiredDirect > 0
      ? Math.min(100, Math.round((eligibleDirectCount / requiredDirect) * 100))
      : nextDesignation === null
        ? 100
        : 0;

  const isTargetConfigured = Boolean(
    target &&
      target.configured &&
      (target.minPersonalSalesCount !== null ||
        target.minPersonalSalesVolume !== null ||
        target.minTeamSalesVolume !== null ||
        target.minRevenueContribution !== null ||
        target.minBusinessDevCount !== null ||
        target.minPerformanceScore !== null ||
        target.minCustomerSatisfaction !== null)
  );

  const checks: PerformanceCheckItem[] = [
    {
      key: 'personalSales',
      label: 'Personal Sales Count',
      actualLabel: `${candidate.personalSalesCount} verified`,
      targetLabel:
        target?.minPersonalSalesCount != null ? `≥ ${target.minPersonalSalesCount}` : 'Pending config',
      passed:
        target?.minPersonalSalesCount != null
          ? candidate.personalSalesCount >= target.minPersonalSalesCount
          : null,
    },
    {
      key: 'personalVolume',
      label: 'Personal Sales Volume',
      actualLabel: formatINR(candidate.personalSalesVolume),
      targetLabel:
        target?.minPersonalSalesVolume != null
          ? `≥ ${formatINR(target.minPersonalSalesVolume)}`
          : 'Pending config',
      passed:
        target?.minPersonalSalesVolume != null
          ? candidate.personalSalesVolume >= target.minPersonalSalesVolume
          : null,
    },
    {
      key: 'teamSales',
      label: 'Direct Team Sales',
      actualLabel: formatINR(teamSalesVolume),
      targetLabel:
        target?.minTeamSalesVolume != null
          ? `≥ ${formatINR(target.minTeamSalesVolume)}`
          : 'Pending config',
      passed:
        target?.minTeamSalesVolume != null ? teamSalesVolume >= target.minTeamSalesVolume : null,
    },
    {
      key: 'revenue',
      label: 'Revenue Generation',
      actualLabel: formatINR(candidate.revenueContribution),
      targetLabel:
        target?.minRevenueContribution != null
          ? `≥ ${formatINR(target.minRevenueContribution)}`
          : 'Pending config',
      passed:
        target?.minRevenueContribution != null
          ? candidate.revenueContribution >= target.minRevenueContribution
          : null,
    },
    {
      key: 'businessDev',
      label: 'Business Development',
      actualLabel: `${candidate.businessDevCount} leads/clients`,
      targetLabel:
        target?.minBusinessDevCount != null ? `≥ ${target.minBusinessDevCount}` : 'Pending config',
      passed:
        target?.minBusinessDevCount != null
          ? candidate.businessDevCount >= target.minBusinessDevCount
          : null,
    },
    {
      key: 'score',
      label: 'Performance & Team Mgmt Score',
      actualLabel: `${candidate.performanceScore}%`,
      targetLabel:
        target?.minPerformanceScore != null ? `≥ ${target.minPerformanceScore}%` : 'Pending config',
      passed:
        target?.minPerformanceScore != null
          ? candidate.performanceScore >= target.minPerformanceScore
          : null,
    },
    {
      key: 'satisfaction',
      label: 'Customer Satisfaction',
      actualLabel: `${candidate.customerSatisfactionScore}%`,
      targetLabel:
        target?.minCustomerSatisfaction != null
          ? `≥ ${target.minCustomerSatisfaction}%`
          : 'Pending config',
      passed:
        target?.minCustomerSatisfaction != null
          ? candidate.customerSatisfactionScore >= target.minCustomerSatisfaction
          : null,
    },
    {
      key: 'compliance',
      label: 'Policy Compliance',
      actualLabel: candidate.complianceCleared ? 'Cleared' : 'Pending',
      targetLabel: target?.requireComplianceClearance !== false ? 'Required' : 'Optional',
      passed:
        target?.requireComplianceClearance !== false ? candidate.complianceCleared : true,
    },
    {
      key: 'consistency',
      label: 'Consistency',
      actualLabel: candidate.consistencyMet ? 'Verified' : 'Pending',
      targetLabel: target?.evaluationPeriod ? target.evaluationPeriod : 'Period pending config',
      passed: isTargetConfigured ? candidate.consistencyMet : null,
    },
  ];

  const configuredChecks = checks.filter((c) => c.passed !== null);
  const passedChecks = configuredChecks.filter((c) => c.passed === true).length;
  const performanceConditionMet =
    isTargetConfigured &&
    configuredChecks.length > 0 &&
    passedChecks === configuredChecks.length &&
    candidate.salesRecordsVerified;

  const perfProgressPct = isTargetConfigured
    ? Math.round((passedChecks / Math.max(1, configuredChecks.length)) * 100)
    : 0;

  const overallProgressPct = nextDesignation
    ? Math.round((teamProgressPct + (isTargetConfigured ? perfProgressPct : 0)) / 2)
    : 100;

  const missingConditions: string[] = [];
  if (nextDesignation) {
    if (!teamConditionMet) {
      missingConditions.push(
        `${requiredDirect - eligibleDirectCount} more verified direct ${candidate.designation} report(s) needed`
      );
    }
    if (!candidate.salesRecordsVerified) {
      missingConditions.push('Candidate sales & employment records not verified yet');
    }
    if (!isTargetConfigured) {
      missingConditions.push(`Admin has not yet configured numerical targets for ${candidate.designation}`);
    } else {
      for (const c of configuredChecks) {
        if (c.passed === false) missingConditions.push(`${c.label}: ${c.actualLabel} (needs ${c.targetLabel})`);
      }
    }
  }

  let status: PromotionStatus = 'not_started';
  if (activeApplicationStatus === 'promoted') status = 'promoted';
  else if (activeApplicationStatus === 'approved') status = 'approved';
  else if (activeApplicationStatus === 'rejected') status = 'rejected';
  else if (activeApplicationStatus === 'under_review' || activeApplicationStatus === 'manager_verified') {
    status = 'under_review';
  } else if (!nextDesignation) {
    status = 'promoted';
  } else if (teamConditionMet && performanceConditionMet) {
    status = 'eligible';
  } else if (teamConditionMet && !performanceConditionMet) {
    status = 'performance_pending';
  } else if (eligibleDirectCount > 0 || immediateReports.length > 0) {
    status = 'in_progress';
  }

  return {
    currentDesignation: candidate.designation,
    nextDesignation,
    requiredDirect,
    eligibleDirectCount,
    totalDirectReports: immediateReports.length,
    downstreamExcludedCount,
    directReports: directEvaluations,
    teamConditionMet,
    performanceConfigured: isTargetConfigured,
    performanceConditionMet,
    performanceChecks: checks,
    teamProgressPct,
    overallProgressPct,
    status,
    missingConditions,
    teamSalesVolume,
  };
}

/**
 * Walks the immediate reporting chain upward from the seller at transaction time.
 * Any missing/vacant/inactive designation level is explicitly recorded as `vacant`.
 */
export function resolveReportingChainSnapshot(
  seller: EmployeeRecord,
  allEmployees: EmployeeRecord[]
): ChainSnapshotSlot[] {
  const byId: Record<string, EmployeeRecord> = {};
  for (const emp of allEmployees) byId[emp.employeeId] = emp;

  const foundByDesig: Partial<Record<CommissionableDesignation, EmployeeRecord>> = {};
  const visited = new Set<string>();
  let cursor: EmployeeRecord | undefined = seller;

  while (cursor && !visited.has(cursor.employeeId)) {
    visited.add(cursor.employeeId);
    if (cursor.designation !== 'CC' && cursor.status === 'active') {
      const code = cursor.designation as CommissionableDesignation;
      if (!foundByDesig[code]) {
        foundByDesig[code] = cursor;
      }
    }
    cursor = cursor.reportingManagerId ? byId[cursor.reportingManagerId] : undefined;
  }

  return COMMISSIONABLE_ORDER.map((designation) => {
    const match = foundByDesig[designation];
    if (!match) {
      return {
        designation,
        employeeId: null,
        employeeName: null,
        status: 'vacant',
      };
    }
    return {
      designation,
      employeeId: match.employeeId,
      employeeName: match.name,
      status: match.status === 'active' ? 'active' : 'inactive',
    };
  });
}

export function calculateTransactionAllocations(
  sale: PropertySaleRecord,
  chain: ChainSnapshotSlot[]
): {
  allocations: CommissionAllocationRow[];
  totalPool: number;
  allocatedToManagers: number;
  vacantUnallocated: number;
  reconciled: boolean;
} {
  const rows = calculateCommissionTable(sale.commissionBase);
  const chainMap: Record<string, ChainSnapshotSlot> = {};
  for (const slot of chain) chainMap[slot.designation] = slot;

  const allocations: CommissionAllocationRow[] = rows.map((row) => {
    const slot = chainMap[row.designation];
    const isVacant = !slot || slot.status !== 'active' || !slot.employeeId;
    return {
      id: `${sale.id}_${row.designation}`,
      saleId: sale.id,
      saleReference: sale.referenceNo,
      designation: row.designation,
      cumulativePct: row.cumulativePct,
      individualPct: row.individualPct,
      amount: row.individualAmount,
      employeeId: isVacant ? null : slot.employeeId,
      employeeName: isVacant ? null : slot.employeeName,
      isVacant,
      status: sale.stage === 'cancelled' ? 'reversed' : isVacant ? 'unallocated' : 'pending',
    };
  });

  const allocatedToManagers = allocations
    .filter((a) => !a.isVacant)
    .reduce((sum, a) => sum + a.amount, 0);
  const vacantUnallocated = allocations
    .filter((a) => a.isVacant)
    .reduce((sum, a) => sum + a.amount, 0);
  const totalPool = Math.round(sale.commissionBase);
  const reconciled = allocatedToManagers + vacantUnallocated === totalPool;

  return {
    allocations,
    totalPool,
    allocatedToManagers,
    vacantUnallocated,
    reconciled,
  };
}

/**
 * Generates an explicitly marked sample organizational hierarchy rooted at CC
 * demonstrating every rank (CC -> S&ED -> ED -> DED -> CGM -> GM -> DGM -> SMM -> MM),
 * direct-only counting (with downstream employees excluded), and a vacant CGM branch.
 */
export function generateSampleOrganization(): {
  employees: EmployeeRecord[];
  sales: PropertySaleRecord[];
} {
  const today = '2027-01-01';
  const base = (
    employeeId: string,
    name: string,
    designation: DesignationCode,
    reportingManagerId: string | null,
    email: string,
    salesCount = 3,
    salesVolume = 4500000,
    perfScore = 88
  ): EmployeeRecord => ({
    employeeId,
    name,
    designation,
    reportingManagerId,
    reportingVerified: true,
    email,
    department: designation === 'CC' ? 'Executive Leadership' : 'Sales & Marketing',
    status: 'active',
    joiningDate: '2026-04-01',
    personalSalesCount: salesCount,
    personalSalesVolume: salesVolume,
    revenueContribution: Math.round(salesVolume * 0.04),
    businessDevCount: salesCount * 4,
    performanceScore: perfScore,
    customerSatisfactionScore: 92,
    complianceCleared: true,
    consistencyMet: true,
    salesRecordsVerified: true,
    isSampleData: true,
  });

  const employees: EmployeeRecord[] = [
    base('ARV-CC-001', 'Chairman Club Office', 'CC', null, 'chairman@aparealventures.example', 0, 0, 100),
    base('ARV-SED-001', 'Raghavendra Rao (S&ED)', 'S&ED', 'ARV-CC-001', 'sed1@aparealventures.example', 6, 18000000, 96),
    base('ARV-ED-001', 'Suresh Babu (ED)', 'ED', 'ARV-SED-001', 'ed1@aparealventures.example', 5, 14500000, 93),
    base('ARV-ED-002', 'Lakshmi Narayana (ED)', 'ED', 'ARV-SED-001', 'ed2@aparealventures.example', 5, 13200000, 91),
    base('ARV-DED-001', 'Venkata Reddy (DED)', 'DED', 'ARV-ED-001', 'ded1@aparealventures.example', 4, 11000000, 90),
    base('ARV-DED-002', 'Padma Priya (DED)', 'DED', 'ARV-ED-001', 'ded2@aparealventures.example', 4, 9800000, 89),
    base('ARV-CGM-001', 'Narasimha Murthy (CGM)', 'CGM', 'ARV-DED-001', 'cgm1@aparealventures.example', 4, 8600000, 88),
    base('ARV-CGM-002', 'Kiran Kumar (CGM)', 'CGM', 'ARV-DED-001', 'cgm2@aparealventures.example', 3, 7400000, 87),
    // Branch A: Complete management chain
    base('ARV-GM-001', 'Anil Sharma (GM)', 'GM', 'ARV-CGM-001', 'gm1@aparealventures.example', 4, 7200000, 90),
    base('ARV-GM-002', 'Swathi Devi (GM)', 'GM', 'ARV-CGM-001', 'gm2@aparealventures.example', 3, 6400000, 88),
    base('ARV-DGM-001', 'Prasad Raju (DGM)', 'DGM', 'ARV-GM-001', 'dgm1@aparealventures.example', 4, 5800000, 87),
    base('ARV-DGM-002', 'Haritha Reddy (DGM)', 'DGM', 'ARV-GM-001', 'dgm2@aparealventures.example', 3, 5200000, 85),
    base('ARV-DGM-003', 'Ramesh Naik (DGM)', 'DGM', 'ARV-GM-001', 'dgm3@aparealventures.example', 3, 4900000, 84),
    base('ARV-SMM-001', 'Mahesh Babu (SMM)', 'SMM', 'ARV-DGM-001', 'smm1@aparealventures.example', 3, 4200000, 89),
    base('ARV-SMM-002', 'Kavitha Rao (SMM)', 'SMM', 'ARV-DGM-001', 'smm2@aparealventures.example', 3, 3900000, 86),
    base('ARV-SMM-003', 'Sai Krishna (SMM)', 'SMM', 'ARV-DGM-001', 'smm3@aparealventures.example', 2, 3100000, 84),
    // MM candidate with 3 direct MMs (and downstream MMs excluded from direct count!)
    base('ARV-MM-001', 'Ravi Teja (MM Candidate)', 'MM', 'ARV-SMM-001', 'mm1@aparealventures.example', 4, 6000000, 91),
    base('ARV-MM-002', 'Divya Sri (MM)', 'MM', 'ARV-MM-001', 'mm2@aparealventures.example', 2, 3200000, 86),
    base('ARV-MM-003', 'Arjun Reddy (MM)', 'MM', 'ARV-MM-001', 'mm3@aparealventures.example', 2, 2800000, 84),
    base('ARV-MM-004', 'Bhavana G (MM)', 'MM', 'ARV-MM-001', 'mm4@aparealventures.example', 3, 3600000, 88),
    // Downstream reports under ARV-MM-002 (must NOT count toward ARV-MM-001's direct count!)
    base('ARV-MM-005', 'Kishore V (Downstream MM)', 'MM', 'ARV-MM-002', 'mm5@aparealventures.example', 1, 1800000, 80),
    base('ARV-MM-006', 'Neha K (Downstream MM)', 'MM', 'ARV-MM-002', 'mm6@aparealventures.example', 1, 1600000, 79),
    // Branch B: Deliberately skips CGM (reports GM directly to DED) to demonstrate Vacant CGM Unallocated Ledger
    base('ARV-GM-003', 'Vijay Varma (GM - No CGM)', 'GM', 'ARV-DED-002', 'gm3@aparealventures.example', 3, 5500000, 85),
    base('ARV-DGM-004', 'Srinivas P (DGM)', 'DGM', 'ARV-GM-003', 'dgm4@aparealventures.example', 2, 4100000, 83),
    base('ARV-SMM-004', 'Meena Kumari (SMM)', 'SMM', 'ARV-DGM-004', 'smm4@aparealventures.example', 2, 3200000, 82),
    base('ARV-MM-007', 'Pavan Kumar (MM)', 'MM', 'ARV-SMM-004', 'mm7@aparealventures.example', 2, 2600000, 81),
  ];

  const sales: PropertySaleRecord[] = [
    {
      id: 'SALE-SAMPLE-2000',
      referenceNo: 'ARV-TXN-2027-001',
      propertyTitle: 'Open Plot — CRDA Belt (Sample)',
      propertyCategory: 'Open Plots',
      plotAreaLabel: '100 sq.yds (100 Gaj)',
      salePrice: 2000000,
      commissionBase: 2000,
      sellerEmployeeId: 'ARV-MM-001',
      sellerName: 'Ravi Teja (MM Candidate)',
      stage: 'completed',
      saleDate: today,
      verifiedBy: 'Finance Desk',
      commissionGenerated: false,
      isSampleData: true,
    },
    {
      id: 'SALE-SAMPLE-VACANT-CGM',
      referenceNo: 'ARV-TXN-2027-002',
      propertyTitle: 'Open Plot — Vacant CGM Branch (Sample)',
      propertyCategory: 'Open Plots',
      plotAreaLabel: '100 sq.yds (100 Gaj)',
      salePrice: 1800000,
      commissionBase: 2000,
      sellerEmployeeId: 'ARV-MM-007',
      sellerName: 'Pavan Kumar (MM)',
      stage: 'completed',
      saleDate: today,
      verifiedBy: 'Finance Desk',
      commissionGenerated: false,
      isSampleData: true,
    },
  ];

  return { employees, sales };
}

export interface PolicyTestResult {
  id: string;
  name: string;
  passed: boolean;
  detail: string;
}

export function runCommissionPromotionSelfTests(): PolicyTestResult[] {
  const { employees, sales } = generateSampleOrganization();
  const byId = Object.fromEntries(employees.map((e) => [e.employeeId, e]));
  const fullSale = sales[0];
  const vacantCgmSale = sales[1];

  const results: PolicyTestResult[] = [];

  // 1. Direct team counting excludes downstream employees
  const mmCandidate = byId['ARV-MM-001'];
  const evalMm = evaluateDirectTeamPromotion(mmCandidate, employees, DEFAULT_PROMOTION_RULES);
  results.push({
    id: 'direct-only',
    name: 'Direct-Only Counting (excludes downstream)',
    passed: evalMm.eligibleDirectCount === 3 && evalMm.downstreamExcludedCount === 2,
    detail: `Direct=${evalMm.eligibleDirectCount}, Downstream excluded=${evalMm.downstreamExcludedCount}`,
  });

  // 2. Full chain ₹2,000 payout reconciliation
  const fullChain = resolveReportingChainSnapshot(byId[fullSale.sellerEmployeeId], employees);
  const fullCalc = calculateTransactionAllocations(fullSale, fullChain);
  results.push({
    id: 'full-chain-2000',
    name: 'Full 8-Rank Chain (₹2,000 base)',
    passed: fullCalc.reconciled && fullCalc.allocatedToManagers === 2000 && fullCalc.vacantUnallocated === 0,
    detail: `Allocated=${formatINR(fullCalc.allocatedToManagers)}, Vacant=${formatINR(fullCalc.vacantUnallocated)}`,
  });

  // 3. Vacant CGM share goes strictly to Unallocated Ledger (₹100)
  const vacantChain = resolveReportingChainSnapshot(byId[vacantCgmSale.sellerEmployeeId], employees);
  const vacantCalc = calculateTransactionAllocations(vacantCgmSale, vacantChain);
  const cgmRow = vacantCalc.allocations.find((a) => a.designation === 'CGM');
  results.push({
    id: 'vacant-cgm',
    name: 'Vacant CGM → Unallocated Ledger (₹100)',
    passed:
      vacantCalc.reconciled &&
      vacantCalc.allocatedToManagers === 1900 &&
      vacantCalc.vacantUnallocated === 100 &&
      cgmRow?.status === 'unallocated',
    detail: `Allocated=${formatINR(vacantCalc.allocatedToManagers)}, CGM Unallocated=${formatINR(cgmRow?.amount ?? 0)}`,
  });

  // 4. All 5 official bases reconcile to 100%
  const allBasesOk = OFFICIAL_COMMISSION_BASES.every((baseAmt) => {
    const table = calculateCommissionTable(baseAmt);
    const sum = table.reduce((acc, r) => acc + r.individualAmount, 0);
    return sum === baseAmt && table[table.length - 1].cumulativeAmount === baseAmt;
  });
  results.push({
    id: 'five-bases',
    name: 'All 5 Official Bases (₹2000/1800/1500/1200/1000)',
    passed: allBasesOk,
    detail: allBasesOk ? '100% exact reconciliation across all 5 tables' : 'Rounding mismatch',
  });

  // 5. Cancelled transaction excluded / reversed
  const cancelledSale: PropertySaleRecord = { ...fullSale, id: 'CANCELLED', stage: 'cancelled' };
  const cancelledCalc = calculateTransactionAllocations(cancelledSale, fullChain);
  results.push({
    id: 'cancelled-reversal',
    name: 'Cancelled Transaction Reversed',
    passed: cancelledCalc.allocations.every((a) => a.status === 'reversed'),
    detail: 'All 8 tier rows marked reversed on cancellation',
  });

  // 6. Promotion does not retroactively change earlier snapshot
  const oldSnapshot = resolveReportingChainSnapshot(mmCandidate, employees);
  const mutated = employees.map((e) =>
    e.employeeId === 'ARV-MM-001' ? { ...e, designation: 'SMM' as DesignationCode } : e
  );
  const newChainMmSlot = resolveReportingChainSnapshot(
    mutated.find((e) => e.employeeId === 'ARV-MM-001')!,
    mutated
  );
  results.push({
    id: 'snapshot-immutable',
    name: 'Historical Snapshot Preserved After Promotion',
    passed: oldSnapshot[0].employeeId === 'ARV-MM-001' && newChainMmSlot[0].employeeId === null,
    detail: `Sale-time MM=${oldSnapshot[0].employeeId}, Post-promo MM slot=${newChainMmSlot[0].status}`,
  });

  // 7. Duplicate employee ID never counted twice
  const dupEmployees = [...employees, { ...byId['ARV-MM-002'] }];
  const dupEval = evaluateDirectTeamPromotion(mmCandidate, dupEmployees, DEFAULT_PROMOTION_RULES);
  results.push({
    id: 'dedup-reports',
    name: 'Duplicate Employee ID Guard',
    passed: dupEval.eligibleDirectCount === 3,
    detail: `Deduped direct count=${dupEval.eligibleDirectCount}`,
  });

  return results;
}
