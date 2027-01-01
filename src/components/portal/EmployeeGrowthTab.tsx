import {
  AlertTriangle,
  Award,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  Printer,
  Send,
  ShieldAlert,
  TrendingUp,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  DESIGNATIONS,
  evaluateDirectTeamPromotion,
  formatINR,
  PROMOTION_STATUS_META,
  type CommissionAllocationRow,
  type EmployeeRecord,
  type PerformanceTargetConfig,
  type PromotionApplicationRecord,
  type PromotionRule,
} from '../../data/promotionCommissionPolicy';
import type { PortalNotificationDoc } from '../../lib/portalService';

interface EmployeeGrowthTabProps {
  employee: EmployeeRecord;
  allEmployees: EmployeeRecord[];
  rules: PromotionRule[];
  targets: PerformanceTargetConfig[];
  applications: PromotionApplicationRecord[];
  allocations: CommissionAllocationRow[];
  notifications: PortalNotificationDoc[];
  canSubmitApplication: boolean;
  onSubmitApplication: (nextDesig: NonNullable<ReturnType<typeof evaluateDirectTeamPromotion>['nextDesignation']>, eligibleCount: number, requiredCount: number) => Promise<void>;
}

export function EmployeeGrowthTab({
  employee,
  allEmployees,
  rules,
  targets,
  applications,
  allocations,
  notifications,
  canSubmitApplication,
  onSubmitApplication,
}: EmployeeGrowthTabProps) {
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [certificateApp, setCertificateApp] = useState<PromotionApplicationRecord | null>(null);

  const target = useMemo(
    () => targets.find((t) => t.designation === employee.designation) ?? null,
    [targets, employee.designation]
  );

  const myApps = useMemo(
    () =>
      applications
        .filter((a) => a.employeeId === employee.employeeId)
        .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || '')),
    [applications, employee.employeeId]
  );

  const latestApp = myApps[0] ?? null;
  const evaluation = useMemo(
    () =>
      evaluateDirectTeamPromotion(
        employee,
        allEmployees,
        rules,
        target,
        latestApp && latestApp.fromDesignation === employee.designation ? latestApp.status : null
      ),
    [employee, allEmployees, rules, target, latestApp]
  );

  const myAllocations = useMemo(
    () => allocations.filter((a) => a.employeeId === employee.employeeId),
    [allocations, employee.employeeId]
  );
  const totalEarned = myAllocations.reduce((s, a) => s + a.amount, 0);
  const totalPaid = myAllocations.filter((a) => a.status === 'paid').reduce((s, a) => s + a.amount, 0);
  const totalApproved = myAllocations.filter((a) => a.status === 'approved').reduce((s, a) => s + a.amount, 0);
  const totalPending = myAllocations.filter((a) => a.status === 'pending').reduce((s, a) => s + a.amount, 0);

  const myNotifs = useMemo(
    () => notifications.filter((n) => n.employeeId === employee.employeeId).slice(0, 5),
    [notifications, employee.employeeId]
  );

  const reportingManager = employee.reportingManagerId
    ? allEmployees.find((e) => e.employeeId === employee.reportingManagerId) ?? null
    : null;

  const statusMeta = PROMOTION_STATUS_META[evaluation.status];
  const desigMeta = DESIGNATIONS[employee.designation];

  const handleApply = async () => {
    if (!evaluation.nextDesignation) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      await onSubmitApplication(
        evaluation.nextDesignation,
        evaluation.eligibleDirectCount,
        evaluation.requiredDirect
      );
      setFeedback(`Promotion application for ${evaluation.nextDesignation} submitted for review.`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Career Summary Card */}
      <div className="bg-[#0B2545] text-white rounded-2xl p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
              My Career Growth · {employee.employeeId}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              {employee.name}
            </h2>
            <p className="text-sm text-slate-200">
              Current Designation:{' '}
              <span className="font-bold text-amber-300">
                {desigMeta.code} – {desigMeta.fullTitle}
              </span>
              {evaluation.nextDesignation && (
                <span>
                  {' '}
                  · Next:{' '}
                  <strong className="text-white">
                    {evaluation.nextDesignation} ({DESIGNATIONS[evaluation.nextDesignation].fullTitle})
                  </strong>
                </span>
              )}
            </p>
            <p className="text-xs text-slate-300">
              Reporting Manager:{' '}
              {reportingManager
                ? `${reportingManager.name} (${reportingManager.designation} · ${reportingManager.employeeId})`
                : employee.designation === 'CC'
                  ? 'Top Leadership Office'
                  : 'Pending Assignment'}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusMeta.badgeClass}`}>
              {statusMeta.label}
            </span>
            <p className="text-[11px] text-slate-300 text-right max-w-[220px]">
              {statusMeta.description}
            </p>
          </div>
        </div>

        {/* 4 Progress Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          <div className="bg-white/10 rounded-xl p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-sky-200 font-semibold">
              Direct Team Progress
            </p>
            <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
              {evaluation.requiredDirect > 0
                ? `${evaluation.eligibleDirectCount} / ${evaluation.requiredDirect}`
                : evaluation.totalDirectReports}
            </p>
            <p className="text-[11px] text-slate-300">
              {evaluation.requiredDirect > 0
                ? `${Math.max(0, evaluation.requiredDirect - evaluation.eligibleDirectCount)} remaining`
                : 'Leadership oversight'}
            </p>
          </div>
          <div className="bg-white/10 rounded-xl p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-sky-200 font-semibold">
              Personal Sales
            </p>
            <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
              {formatINR(employee.personalSalesVolume)}
            </p>
            <p className="text-[11px] text-slate-300">
              {employee.personalSalesCount} verified transaction(s)
            </p>
          </div>
          <div className="bg-white/10 rounded-xl p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-sky-200 font-semibold">
              Direct Team Sales
            </p>
            <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
              {formatINR(evaluation.teamSalesVolume)}
            </p>
            <p className="text-[11px] text-slate-300">
              {evaluation.downstreamExcludedCount} downstream excluded
            </p>
          </div>
          <div className="bg-white/10 rounded-xl p-3.5">
            <p className="text-[11px] uppercase tracking-wider text-sky-200 font-semibold">
              Overall Readiness
            </p>
            <p className="font-display text-2xl font-bold tabular-nums mt-0.5">
              {evaluation.overallProgressPct}%
            </p>
            <div className="w-full h-1.5 bg-white/20 rounded-full mt-1.5 overflow-hidden">
              <div
                className="h-full bg-amber-400 rounded-full"
                style={{ width: `${evaluation.overallProgressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm text-sky-900">
          {feedback}
        </div>
      )}

      {/* Dual Condition Check: Team + Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Condition A: Direct Team */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-base text-[#0B2545]">
                Condition A: Qualified Direct Team
              </h3>
              <p className="text-xs text-slate-500">
                Only immediate active {employee.designation} reports with verified records count.
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                evaluation.teamConditionMet
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {evaluation.teamConditionMet ? 'Satisfied' : `${evaluation.teamProgressPct}%`}
            </span>
          </div>

          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                evaluation.teamConditionMet ? 'bg-emerald-500' : 'bg-[#0284C7]'
              }`}
              style={{ width: `${evaluation.teamProgressPct}%` }}
            />
          </div>

          {evaluation.directReports.length === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4">
              No direct reports assigned yet under {employee.employeeId}.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {evaluation.directReports.map(({ employee: rep, eligible, reasons }) => (
                <div
                  key={rep.employeeId}
                  className={`p-3 rounded-xl border text-xs ${
                    eligible
                      ? 'bg-emerald-50/50 border-emerald-200'
                      : 'bg-rose-50/40 border-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#0B2545] flex items-center gap-1.5">
                      {eligible ? (
                        <UserCheck className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <ShieldAlert className="w-4 h-4 text-rose-600" />
                      )}
                      {rep.name}
                    </span>
                    <span className="font-mono text-[11px] text-slate-600">
                      {rep.employeeId} · {rep.designation}
                    </span>
                  </div>
                  {!eligible && <p className="text-rose-700 mt-1">{reasons.join(' · ')}</p>}
                </div>
              ))}
            </div>
          )}

          {evaluation.downstreamExcludedCount > 0 && (
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                <strong>Direct-counting rule applied:</strong> {evaluation.downstreamExcludedCount}{' '}
                indirect downstream employee(s) below your direct reports are excluded from your promotion count.
              </span>
            </p>
          )}
        </div>

        {/* Condition B: Performance */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-base text-[#0B2545]">
                Condition B: Sales &amp; Performance Targets
              </h3>
              <p className="text-xs text-slate-500">
                Targets are configured by Admin per designation (never hardcoded).
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                evaluation.performanceConditionMet
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {evaluation.performanceConditionMet
                ? 'Satisfied'
                : evaluation.performanceConfigured
                  ? 'Pending'
                  : 'Config Pending'}
            </span>
          </div>

          <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
            {evaluation.performanceChecks.map((check) => (
              <div
                key={check.key}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-100 bg-slate-50/70 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {check.passed === true ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : check.passed === false ? (
                    <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                  ) : (
                    <ClipboardCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                  <span className="font-medium text-slate-800 truncate">{check.label}</span>
                </div>
                <div className="text-right shrink-0 font-mono tabular-nums">
                  <span className="font-semibold text-[#0B2545]">{check.actualLabel}</span>
                  <span className="text-slate-400 mx-1">/</span>
                  <span className="text-slate-500">{check.targetLabel}</span>
                </div>
              </div>
            ))}
          </div>

          {evaluation.missingConditions.length > 0 && evaluation.nextDesignation && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 space-y-1">
              <p className="font-bold">Missing Requirements for {evaluation.nextDesignation}:</p>
              <ul className="list-disc pl-4 space-y-0.5">
                {evaluation.missingConditions.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}

          {evaluation.nextDesignation && (
            <button
              type="button"
              disabled={!canSubmitApplication || !evaluation.teamConditionMet || !evaluation.performanceConditionMet || evaluation.status === 'under_review' || submitting}
              onClick={handleApply}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Send className="w-4 h-4" />
              {evaluation.status === 'under_review'
                ? 'Application Under Review'
                : submitting
                  ? 'Submitting…'
                  : `Apply for Promotion to ${evaluation.nextDesignation}`}
            </button>
          )}
        </div>
      </div>

      {/* My Commission Summary Statement */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-base text-[#0B2545] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#0284C7]" />
              My Commission Statement ({desigMeta.individualPct !== null ? `${desigMeta.individualPct}% share` : 'Leadership Oversight'})
            </h3>
            <p className="text-xs text-slate-500">
              Full payout released after completed property sale verification and finance approval.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs font-mono tabular-nums">
            <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-700">
              Earned: <strong>{formatINR(totalEarned)}</strong>
            </span>
            <span className="px-2.5 py-1 rounded bg-amber-50 text-amber-800">
              Pending: <strong>{formatINR(totalPending)}</strong>
            </span>
            <span className="px-2.5 py-1 rounded bg-sky-50 text-sky-800">
              Approved: <strong>{formatINR(totalApproved)}</strong>
            </span>
            <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800">
              Paid: <strong>{formatINR(totalPaid)}</strong>
            </span>
          </div>
        </div>

        {myAllocations.length === 0 ? (
          <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-4 border border-dashed border-slate-200">
            No completed commission allocations recorded for {employee.employeeId} yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200 text-slate-600 uppercase">
                  <th className="py-2 px-3 text-left">Sale Ref</th>
                  <th className="py-2 px-3 text-left">Tier</th>
                  <th className="py-2 px-3 text-right">Share %</th>
                  <th className="py-2 px-3 text-right">Amount</th>
                  <th className="py-2 px-3 text-left">Status</th>
                  <th className="py-2 px-3 text-left">Payment Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myAllocations.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2 px-3 font-mono font-semibold text-[#0B2545]">{a.saleReference}</td>
                    <td className="py-2 px-3">{a.designation}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">{a.individualPct}%</td>
                    <td className="py-2 px-3 text-right font-mono font-bold tabular-nums">{formatINR(a.amount)}</td>
                    <td className="py-2 px-3 capitalize font-semibold">{a.status}</td>
                    <td className="py-2 px-3 font-mono text-slate-500">{a.paymentRef || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Promotion History + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h3 className="font-display font-bold text-base text-[#0B2545] flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            Promotion Applications &amp; Certificates
          </h3>
          {myApps.length === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-4 border border-dashed border-slate-200">
              No promotion applications submitted yet.
            </p>
          ) : (
            <div className="space-y-2">
              {myApps.map((app) => (
                <div
                  key={app.id}
                  className="p-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#0B2545]">
                      {app.fromDesignation} → {app.toDesignation}
                    </p>
                    <p className="text-slate-500 font-mono">
                      Status: {app.status.replace('_', ' ')} · {app.submittedAt.slice(0, 10)}
                    </p>
                    {app.decisionNote && <p className="text-slate-600 mt-0.5">{app.decisionNote}</p>}
                  </div>
                  {app.certificateNo && (
                    <button
                      type="button"
                      onClick={() => setCertificateApp(app)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B2545] text-white font-semibold"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Certificate
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h3 className="font-display font-bold text-base text-[#0B2545] flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#0284C7]" />
            In-App Notifications
          </h3>
          {myNotifs.length === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-4 border border-dashed border-slate-200">
              No notifications yet.
            </p>
          ) : (
            <div className="space-y-2">
              {myNotifs.map((n) => (
                <div key={n.id} className="p-3 rounded-xl border border-sky-100 bg-sky-50/50 text-xs">
                  <p className="font-bold text-[#0B2545]">{n.title}</p>
                  <p className="text-slate-600 mt-0.5">{n.message}</p>
                  <p className="text-[10px] font-mono text-slate-400 mt-1">{n.createdAt.slice(0, 16).replace('T', ' ')}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Printable Promotion Certificate Modal */}
      {certificateApp && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white max-w-xl w-full rounded-2xl border-4 border-amber-400 p-8 text-center space-y-4 shadow-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
              AJA Real Ventures · Official Promotion Certificate
            </p>
            <h3 className="font-display text-3xl font-bold text-[#0B2545]">
              Certificate of Promotion
            </h3>
            <p className="text-sm text-slate-600">This certifies that</p>
            <p className="font-display text-2xl font-bold text-[#0284C7]">
              {certificateApp.employeeName} ({certificateApp.employeeId})
            </p>
            <p className="text-sm text-slate-700">
              has satisfied the official direct-team and performance requirements and is promoted from{' '}
              <strong>{certificateApp.fromDesignation}</strong> to{' '}
              <strong>
                {certificateApp.toDesignation} ({DESIGNATIONS[certificateApp.toDesignation].fullTitle})
              </strong>.
            </p>
            <p className="text-xs font-mono text-slate-500 pt-2">
              Certificate No: {certificateApp.certificateNo} · Authorized: {certificateApp.reviewedBy || 'Management'}
            </p>
            <div className="flex items-center justify-center gap-3 pt-4 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-[#0B2545] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                Print Certificate
              </button>
              <button
                type="button"
                onClick={() => setCertificateApp(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
