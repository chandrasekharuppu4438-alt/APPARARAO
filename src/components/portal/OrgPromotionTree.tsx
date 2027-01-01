import { ArrowDown, Crown, GitBranch, ShieldAlert, UserCheck, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  DESIGNATION_ORDER_DESC,
  DESIGNATIONS,
  evaluateDirectTeamPromotion,
  formatINR,
  type DesignationCode,
  type EmployeeRecord,
  type PerformanceTargetConfig,
  type PromotionRule,
} from '../../data/promotionCommissionPolicy';

interface OrgPromotionTreeProps {
  employees: EmployeeRecord[];
  rules: PromotionRule[];
  targets: PerformanceTargetConfig[];
}

export function OrgPromotionTree({ employees, rules, targets }: OrgPromotionTreeProps) {
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(
    employees.find((e) => e.employeeId === 'ARV-MM-001')?.employeeId ??
      employees[0]?.employeeId ??
      null
  );
  const [selectedRank, setSelectedRank] = useState<DesignationCode | 'ALL'>('ALL');

  const countByRank = useMemo(() => {
    const map: Record<string, number> = {};
    for (const emp of employees) {
      if (emp.status === 'active') {
        map[emp.designation] = (map[emp.designation] || 0) + 1;
      }
    }
    return map;
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const list =
      selectedRank === 'ALL'
        ? employees
        : employees.filter((e) => e.designation === selectedRank);
    return [...list].sort(
      (a, b) =>
        DESIGNATIONS[b.designation].rankLevel - DESIGNATIONS[a.designation].rankLevel ||
        a.employeeId.localeCompare(b.employeeId)
    );
  }, [employees, selectedRank]);

  const selectedEmp =
    employees.find((e) => e.employeeId === selectedEmpId) ?? filteredEmployees[0] ?? null;

  const selectedEval = useMemo(() => {
    if (!selectedEmp) return null;
    const t = targets.find((tg) => tg.designation === selectedEmp.designation) ?? null;
    return evaluateDirectTeamPromotion(selectedEmp, employees, rules, t);
  }, [selectedEmp, employees, rules, targets]);

  const managerOfSelected = selectedEmp?.reportingManagerId
    ? employees.find((e) => e.employeeId === selectedEmp.reportingManagerId) ?? null
    : null;

  return (
    <div className="space-y-6">
      {/* Visual 9-Rank Hierarchy Triangle / Pyramid */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg text-[#0B2545] flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-500" />
              Official Management Pyramid (Chairman Club → MM)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any level to filter employees. Promotion counts strictly evaluate immediate direct reports only.
            </p>
          </div>
          {selectedRank !== 'ALL' && (
            <button
              type="button"
              onClick={() => setSelectedRank('ALL')}
              className="text-xs font-semibold text-[#0284C7] hover:underline"
            >
              Show All 9 Levels
            </button>
          )}
        </div>

        <div className="flex flex-col items-center gap-1.5 py-2">
          {DESIGNATION_ORDER_DESC.map((code, idx) => {
            const meta = DESIGNATIONS[code];
            const widthPct = Math.min(100, 34 + idx * 8.2);
            const activeCount = countByRank[code] || 0;
            const ruleForRank = rules.find((r) => r.from === code);
            const isSelected = selectedRank === code;
            const nextArrow =
              code === 'CC'
                ? '1 S&ED reports directly'
                : ruleForRank
                  ? `${ruleForRank.requiredDirect} direct ${code} → ${ruleForRank.to}`
                  : 'Top Executive Rank';

            return (
              <div key={code} className="w-full flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setSelectedRank((prev) => (prev === code ? 'ALL' : code))}
                  className={`rounded-xl px-4 py-2.5 text-white transition-all flex items-center justify-between gap-3 shadow-sm hover:scale-[1.01] ${
                    isSelected ? 'ring-2 ring-amber-400 ring-offset-2' : ''
                  }`}
                  style={{
                    width: `${widthPct}%`,
                    minWidth: '250px',
                    backgroundColor: meta.color,
                  }}
                >
                  <div className="text-left min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-white/20 px-1.5 py-0.5 rounded">
                        {code}
                      </span>
                      <span className="font-display font-bold text-xs sm:text-sm truncate">
                        {meta.fullTitle}
                      </span>
                    </div>
                    <p className="text-[10px] text-white/85 mt-0.5">{nextArrow}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono text-xs font-bold block tabular-nums">
                      {activeCount} active
                    </span>
                    <span className="text-[10px] text-white/80 tabular-nums">
                      {meta.individualPct !== null
                        ? `${meta.individualPct}% share`
                        : 'Oversight'}
                    </span>
                  </div>
                </button>
                {idx < DESIGNATION_ORDER_DESC.length - 1 && (
                  <ArrowDown className="w-3.5 h-3.5 text-slate-300 my-0.5" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Direct-Report Tree Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-display font-bold text-sm text-[#0B2545] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0284C7]" />
              Directory ({filteredEmployees.length})
            </h4>
            <span className="text-[11px] font-mono text-slate-500">
              {selectedRank === 'ALL' ? 'All Ranks' : selectedRank}
            </span>
          </div>

          {filteredEmployees.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No employees found at this rank yet.
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
              {filteredEmployees.map((emp) => {
                const isSelected = selectedEmp?.employeeId === emp.employeeId;
                const directCnt = employees.filter(
                  (e) => e.reportingManagerId === emp.employeeId && e.status === 'active'
                ).length;
                return (
                  <button
                    key={emp.employeeId}
                    type="button"
                    onClick={() => setSelectedEmpId(emp.employeeId)}
                    className={`w-full text-left p-3 rounded-xl border transition-colors ${
                      isSelected
                        ? 'bg-sky-50 border-[#0284C7]'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-sm text-[#0B2545] truncate">{emp.name}</p>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${DESIGNATIONS[emp.designation].badgeClass}`}
                      >
                        {emp.designation}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                      <span className="font-mono">{emp.employeeId}</span>
                      <span className="tabular-nums">Direct: {directCnt}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          {!selectedEmp || !selectedEval ? (
            <div className="py-16 text-center text-sm text-slate-500">
              Select an employee from the hierarchy directory to inspect direct reports and eligibility.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${DESIGNATIONS[selectedEmp.designation].badgeClass}`}
                    >
                      {selectedEmp.designation}
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      {selectedEmp.employeeId}
                    </span>
                    {selectedEmp.isSampleData && (
                      <span className="text-[10px] font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                        Sample
                      </span>
                    )}
                  </div>
                  <h4 className="font-display text-xl font-bold text-[#0B2545] mt-1">
                    {selectedEmp.name}
                  </h4>
                  <p className="text-xs text-slate-600">
                    Reports to:{' '}
                    {managerOfSelected ? (
                      <span className="font-semibold text-[#0B2545]">
                        {managerOfSelected.name} ({managerOfSelected.designation} ·{' '}
                        {managerOfSelected.employeeId})
                      </span>
                    ) : (
                      <span className="text-slate-500">Top-level / Unassigned</span>
                    )}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                    Personal Sales
                  </p>
                  <p className="font-display font-bold text-lg text-[#0B2545] tabular-nums">
                    {formatINR(selectedEmp.personalSalesVolume)}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {selectedEmp.personalSalesCount} verified sales
                  </p>
                </div>
              </div>

              {/* Direct vs Downstream Rule Demonstration */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5">
                  <p className="text-[11px] font-semibold text-emerald-800 uppercase">
                    Eligible Direct Reports
                  </p>
                  <p className="font-display text-2xl font-bold text-emerald-950 tabular-nums mt-0.5">
                    {selectedEval.eligibleDirectCount}
                    {selectedEval.requiredDirect > 0 ? ` / ${selectedEval.requiredDirect}` : ''}
                  </p>
                  <p className="text-[11px] text-emerald-700">Counted toward promotion</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                  <p className="text-[11px] font-semibold text-slate-600 uppercase">
                    Total Direct Links
                  </p>
                  <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                    {selectedEval.totalDirectReports}
                  </p>
                  <p className="text-[11px] text-slate-500">Immediate reportingManagerId</p>
                </div>
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5">
                  <p className="text-[11px] font-semibold text-amber-800 uppercase">
                    Downstream Excluded
                  </p>
                  <p className="font-display text-2xl font-bold text-amber-950 tabular-nums mt-0.5">
                    {selectedEval.downstreamExcludedCount}
                  </p>
                  <p className="text-[11px] text-amber-800">Not counted (indirect)</p>
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-[#0284C7]" />
                  Immediate Direct Reports
                </h5>
                {selectedEval.directReports.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-4 border border-dashed border-slate-200">
                    No immediate direct reports assigned yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {selectedEval.directReports.map(({ employee, eligible, reasons }) => (
                      <div
                        key={employee.employeeId}
                        className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${
                          eligible
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : 'bg-rose-50/40 border-rose-200'
                        }`}
                      >
                        <div>
                          <p className="font-semibold text-sm text-[#0B2545] flex items-center gap-1.5">
                            {eligible ? (
                              <UserCheck className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <ShieldAlert className="w-4 h-4 text-rose-600" />
                            )}
                            {employee.name}
                          </p>
                          <p className="text-[11px] font-mono text-slate-500">
                            {employee.employeeId} · {employee.designation} · {employee.status}
                          </p>
                          {!eligible && (
                            <p className="text-[11px] text-rose-700 mt-1">{reasons.join(' · ')}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedEmpId(employee.employeeId)}
                          className="text-xs font-semibold text-[#0284C7] hover:underline"
                        >
                          Inspect Team →
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
