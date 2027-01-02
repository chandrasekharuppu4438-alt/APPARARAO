import {
  Ban,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  FileCheck2,
  FileSpreadsheet,
  IndianRupee,
  KeyRound,
  Landmark,
  Link2,
  Play,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  DESIGNATION_ORDER_ASC,
  DESIGNATIONS,
  formatINR,
  runCommissionPromotionSelfTests,
  SALE_STAGE_META,
  type DesignationCode,
  type EmployeeRecord,
  type PerformanceTargetConfig,
  type PolicyTestResult,
  type PromotionApplicationRecord,
  type PromotionRule,
  type PropertySaleRecord,
  type SaleStage,
} from '../../data/promotionCommissionPolicy';
import type {
  CommissionTransactionDoc,
  PortalDataset,
  ReferralCodeDoc,
} from '../../lib/portalService';

interface AdminManagementTabProps {
  dataset: PortalDataset;
  actorEmail: string;
  onSaveEmployee: (emp: EmployeeRecord, prevManagerId?: string | null) => Promise<void>;
  onExportExcel: () => void;
  onSaveRules: (rules: PromotionRule[]) => Promise<void>;
  onSaveTarget: (target: PerformanceTargetConfig) => Promise<void>;
  onCreateSale: (sale: PropertySaleRecord) => Promise<void>;
  onUpdateSaleStage: (saleId: string, stage: SaleStage) => Promise<void>;
  onGenerateCommission: (sale: PropertySaleRecord) => Promise<void>;
  onApproveOrPay: (
    allocId: string,
    tx: CommissionTransactionDoc,
    action: 'approve' | 'pay_full',
    paymentRef: string
  ) => Promise<void>;
  onDecideApplication: (
    app: PromotionApplicationRecord,
    decision: 'manager_verified' | 'approve_and_promote' | 'reject',
    note: string
  ) => Promise<void>;
  onCreateReferralCode: (payload: {
    customCode?: string;
    designation: DesignationCode;
    reportingManagerId: string | null;
    reportingManagerName: string | null;
    maxUses: number;
    note: string;
  }) => Promise<ReferralCodeDoc>;
  onToggleReferralCode: (code: string, active: boolean) => Promise<void>;
  onDeleteReferralCode: (code: string) => Promise<void>;
}

type AdminSubTab = 'employees' | 'referrals' | 'approvals' | 'finance' | 'rules';

export function AdminManagementTab({
  dataset,
  onSaveEmployee,
  onExportExcel,
  onSaveRules,
  onSaveTarget,
  onCreateSale,
  onUpdateSaleStage,
  onGenerateCommission,
  onApproveOrPay,
  onDecideApplication,
  onCreateReferralCode,
  onToggleReferralCode,
  onDeleteReferralCode,
}: AdminManagementTabProps) {
  const [subTab, setSubTab] = useState<AdminSubTab>('employees');
  const [busyMsg, setBusyMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<PolicyTestResult[] | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Referral code generator form state
  const [refForm, setRefForm] = useState<{
    customCode: string;
    designation: DesignationCode;
    reportingManagerId: string;
    maxUses: number;
    note: string;
  }>({
    customCode: '',
    designation: 'MM',
    reportingManagerId: '',
    maxUses: 1,
    note: '',
  });

  // Employee form state
  const [empForm, setEmpForm] = useState<EmployeeRecord>({
    employeeId: 'APA_MM_2103',
    email: '',
    name: '',
    phone: '',
    designation: 'MM',
    reportingManagerId: null,
    reportingVerified: true,
    department: 'Sales & Marketing',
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
  });

  // Sale form state
  const [saleForm, setSaleForm] = useState({
    propertyTitle: '',
    propertyCategory: 'Open Plots',
    plotAreaLabel: '100 sq.yds (100 Gaj)',
    salePrice: 2000000,
    commissionBase: 2000,
    sellerEmployeeId: dataset.employees[0]?.employeeId || '',
    stage: 'completed' as SaleStage,
  });

  // Rules & target edit state
  const [editableRules, setEditableRules] = useState<PromotionRule[]>(dataset.rules);
  const [targetDesig, setTargetDesig] = useState<DesignationCode>('MM');
  const existingTarget = useMemo(
    () =>
      dataset.targets.find((t) => t.designation === targetDesig) ?? {
        id: targetDesig,
        designation: targetDesig,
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
      },
    [dataset.targets, targetDesig]
  );
  const [targetDraft, setTargetDraft] = useState<PerformanceTargetConfig>(existingTarget);
  const [paymentRefs, setPaymentRefs] = useState<Record<string, string>>({});
  const [decisionNotes, setDecisionNotes] = useState<Record<string, string>>({});

  const wrap = async (label: string, fn: () => Promise<void>) => {
    setErrMsg(null);
    setBusyMsg(label);
    try {
      await fn();
      setBusyMsg(`${label} — done.`);
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : String(err));
      setBusyMsg(null);
    }
  };

  const totalPool = dataset.transactions.reduce((s, t) => s + t.totalPool, 0);
  const totalPaid = dataset.transactions.reduce((s, t) => s + t.paidTotal, 0);
  const totalApproved = dataset.transactions.reduce((s, t) => s + t.approvedUnpaidTotal, 0);
  const totalPending = dataset.transactions.reduce((s, t) => s + t.pendingTotal, 0);
  const totalUnallocated = dataset.unallocatedLedger.reduce((s, l) => s + l.amount, 0);

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['employees', 'Employees & Hierarchy', Users],
              ['referrals', `Referral Codes (${dataset.referralCodes.length})`, KeyRound],
              ['approvals', `Promotions (${dataset.applications.filter((a) => a.status === 'under_review' || a.status === 'manager_verified').length})`, FileCheck2],
              ['finance', 'Sales & Commission Ledger', IndianRupee],
              ['rules', 'Rules, Targets & Audit', Settings],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                subTab === id
                  ? 'bg-[#0B2545] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onExportExcel}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          Export Excel (.xlsx)
        </button>
      </div>

      {busyMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          {busyMsg}
        </div>
      )}
      {errMsg && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-800">
          {errMsg}
        </div>
      )}

      {/* Sub-Tab 1: Employees */}
      {subTab === 'employees' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!empForm.employeeId.trim() || !empForm.name.trim() || !empForm.email.trim()) {
                setErrMsg('Employee ID, Name, and Email are required.');
                return;
              }
              const existing = dataset.employees.find((x) => x.employeeId === empForm.employeeId);
              void wrap(`Saving ${empForm.employeeId}`, () =>
                onSaveEmployee(empForm, existing?.reportingManagerId)
              );
            }}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
          >
            <h3 className="font-display font-bold text-base text-[#0B2545] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#0284C7]" />
              Add / Edit Employee Profile
            </h3>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-slate-600">Employee ID</span>
                <input
                  value={empForm.employeeId}
                  onChange={(e) => setEmpForm({ ...empForm, employeeId: e.target.value })}
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-600">Designation</span>
                <select
                  value={empForm.designation}
                  onChange={(e) =>
                    setEmpForm({ ...empForm, designation: e.target.value as DesignationCode })
                  }
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg"
                >
                  {DESIGNATION_ORDER_ASC.map((code) => (
                    <option key={code} value={code}>
                      {code} — {DESIGNATIONS[code].fullTitle}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 col-span-2">
                <span className="font-semibold text-slate-600">Full Name</span>
                <input
                  value={empForm.name}
                  onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg"
                />
              </label>
              <label className="space-y-1 col-span-2">
                <span className="font-semibold text-slate-600">Verified Google Email</span>
                <input
                  type="email"
                  value={empForm.email}
                  onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-600">Reporting Manager ID</span>
                <select
                  value={empForm.reportingManagerId ?? ''}
                  onChange={(e) =>
                    setEmpForm({ ...empForm, reportingManagerId: e.target.value || null })
                  }
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="">None / Top-level</option>
                  {dataset.employees
                    .filter((m) => m.employeeId !== empForm.employeeId)
                    .map((m) => (
                      <option key={m.employeeId} value={m.employeeId}>
                        {m.employeeId} · {m.designation} ({m.name})
                      </option>
                    ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-600">Account Status</span>
                <select
                  value={empForm.status}
                  onChange={(e) =>
                    setEmpForm({
                      ...empForm,
                      status: e.target.value as EmployeeRecord['status'],
                    })
                  }
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="inactive">Inactive</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-600">Verified Sales Count</span>
                <input
                  type="number"
                  min={0}
                  value={empForm.personalSalesCount}
                  onChange={(e) =>
                    setEmpForm({ ...empForm, personalSalesCount: Number(e.target.value) || 0 })
                  }
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-600">Sales Volume (₹)</span>
                <input
                  type="number"
                  min={0}
                  value={empForm.personalSalesVolume}
                  onChange={(e) =>
                    setEmpForm({ ...empForm, personalSalesVolume: Number(e.target.value) || 0 })
                  }
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-600">Perf. Score (0–100)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={empForm.performanceScore}
                  onChange={(e) =>
                    setEmpForm({ ...empForm, performanceScore: Number(e.target.value) || 0 })
                  }
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-600">Revenue Contrib (₹)</span>
                <input
                  type="number"
                  min={0}
                  value={empForm.revenueContribution}
                  onChange={(e) =>
                    setEmpForm({ ...empForm, revenueContribution: Number(e.target.value) || 0 })
                  }
                  className="w-full px-2.5 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-3 text-xs pt-1">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={empForm.reportingVerified}
                  onChange={(e) => setEmpForm({ ...empForm, reportingVerified: e.target.checked })}
                />
                Reporting Verified
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={empForm.salesRecordsVerified}
                  onChange={(e) => setEmpForm({ ...empForm, salesRecordsVerified: e.target.checked })}
                />
                Sales Verified
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={empForm.complianceCleared}
                  onChange={(e) => setEmpForm({ ...empForm, complianceCleared: e.target.checked })}
                />
                Compliance Cleared
              </label>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold"
            >
              Save Employee Profile
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-[#0B2545]">
              Registered Employees ({dataset.employees.length})
            </h3>
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <table className="w-full text-xs border-collapse">
                <thead className="sticky top-0 bg-slate-50 border-y border-slate-200 text-slate-600 uppercase">
                  <tr>
                    <th className="py-2 px-2 text-left">ID / Name</th>
                    <th className="py-2 px-2 text-left">Rank</th>
                    <th className="py-2 px-2 text-left">Reports To</th>
                    <th className="py-2 px-2 text-left">Status</th>
                    <th className="py-2 px-2 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dataset.employees.map((emp) => (
                    <tr key={emp.employeeId} className="hover:bg-slate-50">
                      <td className="py-2 px-2">
                        <p className="font-semibold text-[#0B2545]">{emp.name}</p>
                        <p className="font-mono text-[10px] text-slate-500">
                          {emp.employeeId}
                          {emp.username ? ` · @${emp.username}` : ''} · {emp.email}
                        </p>
                      </td>
                      <td className="py-2 px-2 font-bold">{emp.designation}</td>
                      <td className="py-2 px-2 font-mono text-slate-500">
                        {emp.reportingManagerId || '—'}
                      </td>
                      <td className="py-2 px-2 capitalize">{emp.status}</td>
                      <td className="py-2 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => setEmpForm(emp)}
                          className="text-[#0284C7] font-semibold hover:underline"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                  {dataset.employees.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-500">
                        No registered employees yet. Add one on the left or register at /STAFF-LOGIN.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab: Admin Referral Codes */}
      {subTab === 'referrals' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const mgr = dataset.employees.find(
                (m) => m.employeeId === refForm.reportingManagerId
              );
              void wrap('Generating referral code', async () => {
                await onCreateReferralCode({
                  customCode: refForm.customCode,
                  designation: refForm.designation,
                  reportingManagerId: mgr?.employeeId ?? null,
                  reportingManagerName: mgr?.name ?? null,
                  maxUses: refForm.maxUses,
                  note: refForm.note,
                });
                setRefForm({
                  customCode: '',
                  designation: refForm.designation,
                  reportingManagerId: refForm.reportingManagerId,
                  maxUses: 1,
                  note: '',
                });
              });
            }}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
          >
            <h3 className="font-display font-bold text-base text-[#0B2545] flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#0284C7]" />
              Generate Referral Code
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Share this code or link with a new team member. They register at{' '}
              <span className="font-mono text-[#0284C7]">/STAFF-LOGIN</span> with their own
              username &amp; password, and receive the exact designation and reporting manager below.
            </p>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Assigned Designation</span>
                <select
                  value={refForm.designation}
                  onChange={(e) =>
                    setRefForm({ ...refForm, designation: e.target.value as DesignationCode })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  {DESIGNATION_ORDER_ASC.map((code) => (
                    <option key={code} value={code}>
                      {code} — {DESIGNATIONS[code].fullTitle}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Reporting Manager (Optional)</span>
                <select
                  value={refForm.reportingManagerId}
                  onChange={(e) =>
                    setRefForm({ ...refForm, reportingManagerId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="">None / Assign later</option>
                  {dataset.employees.map((m) => (
                    <option key={m.employeeId} value={m.employeeId}>
                      {m.employeeId} · {m.designation} ({m.name})
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700">Custom Code (Optional)</span>
                  <input
                    value={refForm.customCode}
                    onChange={(e) =>
                      setRefForm({ ...refForm, customCode: e.target.value.toUpperCase() })
                    }
                    placeholder="Auto (APA_CC_2103)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono uppercase"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold text-slate-700">Max Uses</span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={refForm.maxUses}
                    onChange={(e) =>
                      setRefForm({
                        ...refForm,
                        maxUses: Math.max(1, Math.min(500, Number(e.target.value) || 1)),
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Note (Internal)</span>
                <input
                  value={refForm.note}
                  onChange={(e) => setRefForm({ ...refForm, note: e.target.value })}
                  placeholder="e.g. Vijayawada North batch"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </label>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold"
            >
              Generate Referral Code
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-[#0B2545]">
              Issued Referral Codes ({dataset.referralCodes.length})
            </h3>
            {dataset.referralCodes.length === 0 ? (
              <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-8 border border-dashed border-slate-200 text-center">
                No referral codes yet. Create one on the left to invite new staff members.
              </p>
            ) : (
              <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
                <table className="w-full text-xs border-collapse">
                  <thead className="sticky top-0 bg-slate-50 border-y border-slate-200 text-slate-600 uppercase">
                    <tr>
                      <th className="py-2 px-2 text-left">Code</th>
                      <th className="py-2 px-2 text-left">Rank / Manager</th>
                      <th className="py-2 px-2 text-left">Uses</th>
                      <th className="py-2 px-2 text-left">Status</th>
                      <th className="py-2 px-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dataset.referralCodes.map((rc) => {
                      const exhausted = rc.usedCount >= rc.maxUses;
                      const inviteUrl = `https://aparealventures.com/STAFF-LOGIN?ref=${encodeURIComponent(rc.code)}`;
                      return (
                        <tr key={rc.code} className="hover:bg-slate-50">
                          <td className="py-2.5 px-2">
                            <p className="font-mono font-bold text-[#0B2545]">{rc.code}</p>
                            {rc.note && (
                              <p className="text-[10px] text-slate-500 truncate max-w-[160px]">
                                {rc.note}
                              </p>
                            )}
                          </td>
                          <td className="py-2.5 px-2">
                            <p className="font-bold text-slate-800">{rc.designation}</p>
                            <p className="text-[10px] text-slate-500">
                              {rc.reportingManagerId || 'No manager'}
                            </p>
                          </td>
                          <td className="py-2.5 px-2 font-mono tabular-nums">
                            {rc.usedCount} / {rc.maxUses}
                            {rc.lastUsedBy && (
                              <p className="text-[10px] text-slate-400">@{rc.lastUsedBy}</p>
                            )}
                          </td>
                          <td className="py-2.5 px-2">
                            {!rc.active ? (
                              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                                Revoked
                              </span>
                            ) : exhausted ? (
                              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                                Used Up
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                                Active
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-2 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                title="Copy Code"
                                onClick={() => {
                                  void navigator.clipboard?.writeText(rc.code);
                                  setCopiedKey(`code:${rc.code}`);
                                  setTimeout(() => setCopiedKey(null), 1500);
                                }}
                                className="p-1.5 rounded hover:bg-slate-200 text-slate-600"
                              >
                                {copiedKey === `code:${rc.code}` ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                title="Copy Invite Link"
                                onClick={() => {
                                  void navigator.clipboard?.writeText(inviteUrl);
                                  setCopiedKey(`link:${rc.code}`);
                                  setTimeout(() => setCopiedKey(null), 1500);
                                }}
                                className="p-1.5 rounded hover:bg-sky-100 text-[#0284C7]"
                              >
                                {copiedKey === `link:${rc.code}` ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Link2 className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                title={rc.active ? 'Revoke Code' : 'Reactivate Code'}
                                onClick={() =>
                                  wrap(rc.active ? `Revoking ${rc.code}` : `Activating ${rc.code}`, () =>
                                    onToggleReferralCode(rc.code, !rc.active)
                                  )
                                }
                                className="p-1.5 rounded hover:bg-amber-100 text-amber-700"
                              >
                                <Ban className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Delete Code"
                                onClick={() =>
                                  wrap(`Deleting ${rc.code}`, () => onDeleteReferralCode(rc.code))
                                }
                                className="p-1.5 rounded hover:bg-rose-100 text-rose-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub-Tab 2: Promotion Approvals */}
      {subTab === 'approvals' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <h3 className="font-display font-bold text-base text-[#0B2545]">
            Promotion Approval Queue (Manager Verify → Final Approve &amp; Promote)
          </h3>
          {dataset.applications.length === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-6 border border-dashed border-slate-200 text-center">
              No promotion applications submitted yet.
            </p>
          ) : (
            <div className="space-y-3">
              {dataset.applications.map((app) => (
                <div key={app.id} className="p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-sm text-[#0B2545]">
                        {app.employeeName} ({app.employeeId}): {app.fromDesignation} → {app.toDesignation}
                      </p>
                      <p className="font-mono text-slate-500">
                        Direct Team: {app.directEligibleCount}/{app.requiredDirectCount} · Perf Score: {app.performanceScore}% · Status: {app.status}
                      </p>
                    </div>
                    {app.certificateNo && (
                      <span className="font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                        {app.certificateNo}
                      </span>
                    )}
                  </div>
                  {(app.status === 'under_review' || app.status === 'manager_verified') && (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        placeholder="Decision note / reason"
                        value={decisionNotes[app.id] || ''}
                        onChange={(e) =>
                          setDecisionNotes({ ...decisionNotes, [app.id]: e.target.value })
                        }
                        className="flex-1 min-w-[200px] px-3 py-1.5 border border-slate-300 rounded-lg"
                      />
                      {app.status === 'under_review' && (
                        <button
                          type="button"
                          onClick={() =>
                            wrap(`Verifying ${app.employeeId}`, () =>
                              onDecideApplication(app, 'manager_verified', decisionNotes[app.id] || '')
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-sky-600 text-white font-semibold"
                        >
                          1. Manager Verify
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          wrap(`Promoting ${app.employeeId}`, () =>
                            onDecideApplication(app, 'approve_and_promote', decisionNotes[app.id] || '')
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
                      >
                        2. Approve &amp; Promote
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          wrap(`Rejecting ${app.employeeId}`, () =>
                            onDecideApplication(app, 'reject', decisionNotes[app.id] || '')
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sub-Tab 3: Sales & Commission Finance Ledger */}
      {subTab === 'finance' && (
        <div className="space-y-6">
          {/* Reconciliation KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="rounded-xl bg-[#0B2545] text-white p-4">
              <p className="text-[11px] uppercase text-sky-300 font-semibold">Total Pool</p>
              <p className="font-display text-xl font-bold tabular-nums">{formatINR(totalPool)}</p>
            </div>
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
              <p className="text-[11px] uppercase text-emerald-700 font-semibold">Paid (Full)</p>
              <p className="font-display text-xl font-bold text-emerald-950 tabular-nums">{formatINR(totalPaid)}</p>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-4">
              <p className="text-[11px] uppercase text-sky-700 font-semibold">Approved Unpaid</p>
              <p className="font-display text-xl font-bold text-sky-950 tabular-nums">{formatINR(totalApproved)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-[11px] uppercase text-slate-600 font-semibold">Pending Review</p>
              <p className="font-display text-xl font-bold text-slate-900 tabular-nums">{formatINR(totalPending)}</p>
            </div>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
              <p className="text-[11px] uppercase text-amber-800 font-semibold">Vacant Ledger</p>
              <p className="font-display text-xl font-bold text-amber-950 tabular-nums">{formatINR(totalUnallocated)}</p>
            </div>
          </div>

          {/* Record New Property Sale */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const seller = dataset.employees.find((x) => x.employeeId === saleForm.sellerEmployeeId);
              if (!seller || !saleForm.propertyTitle.trim()) {
                setErrMsg('Select a seller employee and enter property title.');
                return;
              }
              const id = `SALE-${Date.now()}`;
              void wrap('Recording property sale', () =>
                onCreateSale({
                  id,
                  referenceNo: `ARV-TXN-${Math.floor(10000 + Math.random() * 90000)}`,
                  propertyTitle: saleForm.propertyTitle.trim(),
                  propertyCategory: saleForm.propertyCategory,
                  plotAreaLabel: saleForm.plotAreaLabel,
                  salePrice: saleForm.salePrice,
                  commissionBase: saleForm.commissionBase,
                  sellerEmployeeId: seller.employeeId,
                  sellerName: seller.name,
                  stage: saleForm.stage,
                  saleDate: new Date().toISOString().slice(0, 10),
                  commissionGenerated: false,
                })
              );
            }}
            className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-6 gap-3 text-xs items-end"
          >
            <label className="md:col-span-2 space-y-1">
              <span className="font-semibold text-slate-600">Property Title</span>
              <input
                value={saleForm.propertyTitle}
                onChange={(e) => setSaleForm({ ...saleForm, propertyTitle: e.target.value })}
                placeholder="e.g. Open Plot #42 — Rajahmundry"
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-600">Seller Employee</span>
              <select
                value={saleForm.sellerEmployeeId}
                onChange={(e) => setSaleForm({ ...saleForm, sellerEmployeeId: e.target.value })}
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg"
              >
                <option value="">Select…</option>
                {dataset.employees.map((e) => (
                  <option key={e.employeeId} value={e.employeeId}>
                    {e.employeeId} · {e.designation}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-600">Commission Base (₹)</span>
              <input
                type="number"
                min={0}
                value={saleForm.commissionBase}
                onChange={(e) => setSaleForm({ ...saleForm, commissionBase: Number(e.target.value) || 0 })}
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-600">Sale Stage</span>
              <select
                value={saleForm.stage}
                onChange={(e) => setSaleForm({ ...saleForm, stage: e.target.value as SaleStage })}
                className="w-full px-2.5 py-2 border border-slate-300 rounded-lg"
              >
                {(Object.keys(SALE_STAGE_META) as SaleStage[]).map((st) => (
                  <option key={st} value={st}>
                    {SALE_STAGE_META[st].label}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="py-2 px-3 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold"
            >
              Record Sale
            </button>
          </form>

          {/* Sales Table */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-[#0B2545]">
              Property Sales &amp; Commission Generation ({dataset.sales.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-600 uppercase">
                    <th className="py-2 px-2 text-left">Ref / Property</th>
                    <th className="py-2 px-2 text-left">Seller</th>
                    <th className="py-2 px-2 text-right">Base (₹)</th>
                    <th className="py-2 px-2 text-left">Stage</th>
                    <th className="py-2 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dataset.sales.map((sale) => {
                    const meta = SALE_STAGE_META[sale.stage];
                    return (
                      <tr key={sale.id}>
                        <td className="py-2 px-2">
                          <p className="font-semibold text-[#0B2545]">{sale.propertyTitle}</p>
                          <p className="font-mono text-[10px] text-slate-500">{sale.referenceNo} · {sale.plotAreaLabel}</p>
                        </td>
                        <td className="py-2 px-2">{sale.sellerName}</td>
                        <td className="py-2 px-2 text-right font-mono font-bold tabular-nums">{formatINR(sale.commissionBase)}</td>
                        <td className="py-2 px-2">
                          <select
                            value={sale.stage}
                            onChange={(e) =>
                              wrap(`Updating stage`, () => onUpdateSaleStage(sale.id, e.target.value as SaleStage))
                            }
                            className={`px-2 py-1 rounded text-[11px] font-semibold border border-slate-200 ${meta.badgeClass}`}
                          >
                            {(Object.keys(SALE_STAGE_META) as SaleStage[]).map((st) => (
                              <option key={st} value={st}>
                                {SALE_STAGE_META[st].label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2 px-2 text-right">
                          {sale.commissionGenerated ? (
                            <span className="text-emerald-700 font-semibold">Generated ✓</span>
                          ) : sale.stage === 'completed' ? (
                            <button
                              type="button"
                              onClick={() => wrap(`Generating ₹${sale.commissionBase} pool`, () => onGenerateCommission(sale))}
                              className="px-2.5 py-1 rounded-lg bg-[#0B2545] text-white font-semibold"
                            >
                              Generate Pool
                            </button>
                          ) : (
                            <span className="text-slate-400">Requires completion</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Commission Allocations Approval & Full Payout */}
          {dataset.allocations.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h3 className="font-display font-bold text-base text-[#0B2545]">
                Management Allocations &amp; Full Payout Desk
              </h3>
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-xs border-collapse">
                  <thead className="sticky top-0 bg-slate-50 border-y border-slate-200 text-slate-600 uppercase">
                    <tr>
                      <th className="py-2 px-2 text-left">Sale</th>
                      <th className="py-2 px-2 text-left">Rank</th>
                      <th className="py-2 px-2 text-left">Recipient</th>
                      <th className="py-2 px-2 text-right">Amount</th>
                      <th className="py-2 px-2 text-left">Status</th>
                      <th className="py-2 px-2 text-right">Finance Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {dataset.allocations.map((alloc) => {
                      const tx = dataset.transactions.find((t) => t.saleId === alloc.saleId);
                      return (
                        <tr key={alloc.id} className={alloc.isVacant ? 'bg-amber-50/60' : ''}>
                          <td className="py-2 px-2 font-mono">{alloc.saleReference}</td>
                          <td className="py-2 px-2 font-bold">{alloc.designation} ({alloc.individualPct}%)</td>
                          <td className="py-2 px-2">
                            {alloc.isVacant ? (
                              <span className="font-semibold text-amber-800 inline-flex items-center gap-1">
                                <Landmark className="w-3 h-3" /> VACANT (Unallocated)
                              </span>
                            ) : (
                              `${alloc.employeeName} (${alloc.employeeId})`
                            )}
                          </td>
                          <td className="py-2 px-2 text-right font-mono font-bold tabular-nums">{formatINR(alloc.amount)}</td>
                          <td className="py-2 px-2 capitalize font-semibold">{alloc.status}</td>
                          <td className="py-2 px-2 text-right">
                            {alloc.isVacant ? (
                              <span className="text-[11px] text-amber-800">Locked in ledger</span>
                            ) : alloc.status === 'paid' ? (
                              <span className="text-emerald-700 font-mono">{alloc.paymentRef || 'Paid'}</span>
                            ) : alloc.status === 'pending' && tx ? (
                              <button
                                type="button"
                                onClick={() => wrap(`Approving ${alloc.id}`, () => onApproveOrPay(alloc.id, tx, 'approve', ''))}
                                className="px-2.5 py-1 rounded bg-sky-600 text-white font-semibold"
                              >
                                Approve
                              </button>
                            ) : alloc.status === 'approved' && tx ? (
                              <div className="inline-flex items-center gap-1">
                                <input
                                  placeholder="UTR / Ref"
                                  value={paymentRefs[alloc.id] || ''}
                                  onChange={(e) => setPaymentRefs({ ...paymentRefs, [alloc.id]: e.target.value })}
                                  className="w-24 px-2 py-1 border border-slate-300 rounded text-[11px] font-mono"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    wrap(`Releasing full payout`, () =>
                                      onApproveOrPay(
                                        alloc.id,
                                        tx,
                                        'pay_full',
                                        paymentRefs[alloc.id] || `UTR-${Date.now().toString().slice(-6)}`
                                      )
                                    )
                                  }
                                  className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold"
                                >
                                  Pay Full
                                </button>
                              </div>
                            ) : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Vacant Unallocated Ledger */}
          <div className="bg-amber-50 rounded-2xl border border-amber-200 p-5 space-y-2">
            <h3 className="font-display font-bold text-base text-amber-950 flex items-center gap-2">
              <Landmark className="w-4 h-4 text-amber-700" />
              Unallocated Commission Ledger (Vacant Positions — {formatINR(totalUnallocated)})
            </h3>
            {dataset.unallocatedLedger.length === 0 ? (
              <p className="text-xs text-amber-800">
                No vacant-position shares recorded yet. Try generating the commission pool for the sample Vacant CGM sale above.
              </p>
            ) : (
              <div className="space-y-1.5 text-xs">
                {dataset.unallocatedLedger.map((entry) => (
                  <div key={entry.id} className="bg-white rounded-lg border border-amber-200 p-2.5 flex flex-wrap justify-between gap-2">
                    <span>
                      <strong className="font-mono">{entry.saleReference}</strong> · Vacant{' '}
                      <strong>{entry.designation}</strong> — {entry.note}
                    </span>
                    <span className="font-mono font-bold text-amber-900 tabular-nums">
                      {formatINR(entry.amount)} ({entry.status})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub-Tab 4: Rules, Targets, Self-Tests & Audit */}
      {subTab === 'rules' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Promotion Count Matrix */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h3 className="font-display font-bold text-base text-[#0B2545]">
                Configurable Direct-Team Promotion Rules
              </h3>
              <div className="space-y-2 text-xs">
                {editableRules.map((r, i) => (
                  <div key={r.id} className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="font-bold text-[#0B2545]">
                      {r.from} → {r.to}
                    </span>
                    <label className="flex items-center gap-2">
                      <span className="text-slate-500">Required Direct {r.from}:</span>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={r.requiredDirect}
                        onChange={(e) => {
                          const next = [...editableRules];
                          next[i] = { ...r, requiredDirect: Math.max(1, Number(e.target.value) || 1) };
                          setEditableRules(next);
                        }}
                        className="w-16 px-2 py-1 border border-slate-300 rounded font-mono text-center"
                      />
                    </label>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => wrap('Saving promotion rules', () => onSaveRules(editableRules))}
                className="w-full py-2 rounded-xl bg-[#0B2545] text-white text-xs font-semibold"
              >
                Save Promotion Rules
              </button>
            </div>

            {/* Per-Designation Performance Targets */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h3 className="font-display font-bold text-base text-[#0B2545]">
                Performance Targets (Admin-Configured, Not Hardcoded)
              </h3>
              <select
                value={targetDesig}
                onChange={(e) => {
                  const code = e.target.value as DesignationCode;
                  setTargetDesig(code);
                  const found = dataset.targets.find((t) => t.designation === code);
                  if (found) setTargetDraft(found);
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              >
                {(['MM', 'SMM', 'DGM', 'GM', 'CGM', 'DED', 'ED'] as DesignationCode[]).map((c) => (
                  <option key={c} value={c}>
                    {c} — {DESIGNATIONS[c].fullTitle}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <label className="space-y-1">
                  <span className="text-slate-600 font-semibold">Evaluation Period</span>
                  <input
                    placeholder="e.g. Quarterly"
                    value={targetDraft.evaluationPeriod}
                    onChange={(e) => setTargetDraft({ ...targetDraft, evaluationPeriod: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-600 font-semibold">Min Perf Score %</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={targetDraft.minPerformanceScore ?? ''}
                    onChange={(e) =>
                      setTargetDraft({
                        ...targetDraft,
                        minPerformanceScore: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-600 font-semibold">Min Personal Sales #</span>
                  <input
                    type="number"
                    min={0}
                    value={targetDraft.minPersonalSalesCount ?? ''}
                    onChange={(e) =>
                      setTargetDraft({
                        ...targetDraft,
                        minPersonalSalesCount: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-600 font-semibold">Min Sales Volume (₹)</span>
                  <input
                    type="number"
                    min={0}
                    value={targetDraft.minPersonalSalesVolume ?? ''}
                    onChange={(e) =>
                      setTargetDraft({
                        ...targetDraft,
                        minPersonalSalesVolume: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() =>
                  wrap(`Saving ${targetDesig} targets`, () =>
                    onSaveTarget({ ...targetDraft, designation: targetDesig, configured: true })
                  )
                }
                className="w-full py-2 rounded-xl bg-[#0284C7] text-white text-xs font-semibold"
              >
                Save Targets for {targetDesig}
              </button>
            </div>
          </div>

          {/* Live Scenario Verification Tests */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-bold text-base text-[#0B2545] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Policy Logic Verification Suite
              </h3>
              <button
                type="button"
                onClick={() => setTestResults(runCommissionPromotionSelfTests())}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2545] text-white text-xs font-semibold"
              >
                <Play className="w-3.5 h-3.5" />
                Run Policy Tests
              </button>
            </div>
            {testResults && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                {testResults.map((t) => (
                  <div
                    key={t.id}
                    className={`p-3 rounded-xl border flex items-start gap-2 ${
                      t.passed ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        t.passed ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    />
                    <div>
                      <p className="font-bold text-[#0B2545]">{t.name}</p>
                      <p className="text-slate-600 font-mono text-[11px]">{t.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Immutable Audit Log */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="font-display font-bold text-base text-[#0B2545] flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#0284C7]" />
              Audit History ({dataset.auditLogs.length})
            </h3>
            <div className="max-h-60 overflow-y-auto space-y-1.5 text-xs">
              {dataset.auditLogs.slice(0, 30).map((log) => (
                <div key={log.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex flex-wrap justify-between gap-2">
                  <span>
                    <strong className="uppercase text-[10px] text-[#0284C7] mr-2">
                      {log.category}
                    </strong>
                    {log.action}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {log.actorEmail} · {log.createdAt.slice(0, 16).replace('T', ' ')}
                  </span>
                </div>
              ))}
              {dataset.auditLogs.length === 0 && (
                <p className="text-slate-500 text-center py-4">No audit entries yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
