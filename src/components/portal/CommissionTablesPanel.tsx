import { Calculator, CheckCircle2, Info, Landmark, Layers } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  calculateCommissionTable,
  COMMISSIONABLE_ORDER,
  DESIGNATIONS,
  formatINR,
  OFFICIAL_COMMISSION_BASES,
} from '../../data/promotionCommissionPolicy';

export function CommissionTablesPanel() {
  const [customBase, setCustomBase] = useState<number>(2000);
  const [vacantCgmDemo, setVacantCgmDemo] = useState<boolean>(false);

  const customRows = useMemo(() => calculateCommissionTable(customBase), [customBase]);
  const totalIndividual = customRows.reduce((s, r) => s + r.individualAmount, 0);
  const vacantCgmShare = vacantCgmDemo
    ? customRows.find((r) => r.designation === 'CGM')?.individualAmount ?? 0
    : 0;

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#0B2545] text-white p-5 space-y-1">
          <p className="text-xs uppercase tracking-wider text-sky-300 font-semibold">
            Commission Pool Rule
          </p>
          <p className="font-display text-2xl font-bold tabular-nums">100% Allocated</p>
          <p className="text-xs text-slate-300">
            Incremental difference between consecutive management ranks (MM → S&amp;ED).
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-1">
          <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Confirmed Release Policy
          </p>
          <p className="font-display text-lg font-bold text-[#0B2545]">
            Full Payout After Completion
          </p>
          <p className="text-xs text-slate-600">
            Payable only after verified sale completion and finance approval. No partial auto-payouts.
          </p>
        </div>
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-5 space-y-1">
          <p className="text-xs uppercase tracking-wider text-amber-800 font-semibold flex items-center gap-1.5">
            <Landmark className="w-3.5 h-3.5 text-amber-700" />
            Vacant Position Rule
          </p>
          <p className="font-display text-lg font-bold text-amber-950">
            Unallocated Ledger
          </p>
          <p className="text-xs text-amber-900">
            Missing-rank shares remain locked in the company ledger—never auto-redistributed.
          </p>
        </div>
      </div>

      {/* Visual 100% Allocation Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-lg text-[#0B2545] flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#0284C7]" />
              Visual Individual Commission Split (100% Total)
            </h3>
            <p className="text-xs text-slate-500">
              Chairman Club (CC) has no separate commission slice (`chairmanSeparateCommission: false`).
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            Verified Sum: 100%
          </span>
        </div>

        <div className="w-full h-11 rounded-xl overflow-hidden flex border border-slate-200">
          {COMMISSIONABLE_ORDER.map((code) => {
            const meta = DESIGNATIONS[code];
            return (
              <div
                key={code}
                title={`${code}: ${meta.individualPct}% individual (${meta.cumulativePct}% cumulative)`}
                className="flex flex-col items-center justify-center text-white text-[10px] sm:text-xs font-bold border-r border-white/30 last:border-r-0 transition-opacity hover:opacity-90"
                style={{
                  width: `${meta.individualPct}%`,
                  backgroundColor: meta.color,
                }}
              >
                <span className="leading-none">{code}</span>
                <span className="text-[9px] font-mono opacity-90">{meta.individualPct}%</span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {COMMISSIONABLE_ORDER.map((code) => {
            const meta = DESIGNATIONS[code];
            return (
              <div key={code} className="rounded-lg border border-slate-200 p-2.5 text-center">
                <p className="text-xs font-bold text-[#0B2545]">{code}</p>
                <p className="text-sm font-mono font-bold text-[#0284C7] tabular-nums">
                  {meta.individualPct}%
                </p>
                <p className="text-[10px] text-slate-500 tabular-nums">
                  Cum: {meta.cumulativePct}%
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Custom Commission Base Calculator */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-lg text-[#0B2545] flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#0284C7]" />
              Commission Pool Calculator
            </h3>
            <p className="text-xs text-slate-500">
              Distinguishes approved commission base from property sale price (e.g., 100 Gaj plot example = ₹2,000 base).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-semibold text-slate-700" htmlFor="commission-base-input">
              Approved Base (₹):
            </label>
            <input
              id="commission-base-input"
              type="number"
              min={0}
              step={100}
              value={customBase}
              onChange={(e) => setCustomBase(Math.max(0, Number(e.target.value) || 0))}
              className="w-28 px-3 py-1.5 text-sm font-mono font-semibold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
            <button
              type="button"
              onClick={() => setVacantCgmDemo((v) => !v)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                vacantCgmDemo
                  ? 'bg-amber-600 text-white border-amber-700'
                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-amber-500'
              }`}
            >
              {vacantCgmDemo ? 'Showing Vacant CGM' : 'Simulate Vacant CGM'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-y border-slate-200 text-xs uppercase tracking-wider text-slate-600">
                <th className="py-2.5 px-3">Designation</th>
                <th className="py-2.5 px-3 text-right">Cumulative %</th>
                <th className="py-2.5 px-3 text-right">Individual %</th>
                <th className="py-2.5 px-3 text-right">Cumulative (₹)</th>
                <th className="py-2.5 px-3 text-right">Actual Payout (₹)</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customRows.map((row) => {
                const isVacant = vacantCgmDemo && row.designation === 'CGM';
                return (
                  <tr key={row.designation} className={isVacant ? 'bg-amber-50/70' : 'hover:bg-slate-50'}>
                    <td className="py-2.5 px-3">
                      <span className="font-bold text-[#0B2545]">{row.designation}</span>
                      <span className="text-xs text-slate-500 ml-2">{row.fullTitle}</span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {row.cumulativePct}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#0284C7] tabular-nums">
                      {row.individualPct}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-600 tabular-nums">
                      {formatINR(row.cumulativeAmount)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-[#0B2545] tabular-nums">
                      {formatINR(row.individualAmount)}
                    </td>
                    <td className="py-2.5 px-3 text-xs">
                      {isVacant ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold">
                          Unallocated Ledger
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                          Manager Payable
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-[#0B2545] text-white font-semibold text-sm">
                <td className="py-2.5 px-3" colSpan={3}>
                  Reconciliation Summary
                </td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                  {formatINR(customBase)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                  {formatINR(totalIndividual - vacantCgmShare)}
                  {vacantCgmDemo && (
                    <span className="block text-[10px] font-normal text-amber-300">
                      + {formatINR(vacantCgmShare)} Ledger
                    </span>
                  )}
                </td>
                <td className="py-2.5 px-3 text-xs text-emerald-300">100% Accounted</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Official Table 2.3 & 2.4 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h4 className="font-display font-bold text-base text-[#0B2545]">
            2.3 Official Cumulative Entitlement Table (₹)
          </h4>
          <p className="text-xs text-slate-500 flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0284C7]" />
            Cumulative percentages only—never paid independently as 8 full percentages.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                  <th className="py-2 px-2 text-left">Designation</th>
                  {OFFICIAL_COMMISSION_BASES.map((b) => (
                    <th key={b} className="py-2 px-2 text-right font-mono tabular-nums">
                      ₹{b.toLocaleString('en-IN')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COMMISSIONABLE_ORDER.map((code) => {
                  const pct = DESIGNATIONS[code].cumulativePct!;
                  return (
                    <tr key={code}>
                      <td className="py-2 px-2 font-semibold text-[#0B2545]">
                        {code} – {pct}%
                      </td>
                      {OFFICIAL_COMMISSION_BASES.map((b) => (
                        <td key={b} className="py-2 px-2 text-right font-mono tabular-nums">
                          {Math.round((b * pct) / 100).toLocaleString('en-IN')}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <h4 className="font-display font-bold text-base text-[#0B2545]">
            2.4 Actual Individual Payout Table (₹)
          </h4>
          <p className="text-xs text-slate-500 flex items-start gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600" />
            Used by the financial settlement engine: sums strictly to 100% of commission pool.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                  <th className="py-2 px-2 text-left">Designation</th>
                  {OFFICIAL_COMMISSION_BASES.map((b) => (
                    <th key={b} className="py-2 px-2 text-right font-mono tabular-nums">
                      ₹{b.toLocaleString('en-IN')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {COMMISSIONABLE_ORDER.map((code) => {
                  const pct = DESIGNATIONS[code].individualPct!;
                  return (
                    <tr key={code}>
                      <td className="py-2 px-2 font-semibold text-[#0B2545]">
                        {code} – {pct}%
                      </td>
                      {OFFICIAL_COMMISSION_BASES.map((b) => (
                        <td
                          key={b}
                          className="py-2 px-2 text-right font-mono font-semibold text-[#0284C7] tabular-nums"
                        >
                          ₹{Math.round((b * pct) / 100).toLocaleString('en-IN')}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-emerald-50 border-t-2 border-emerald-200 font-bold text-emerald-900">
                  <td className="py-2 px-2">Total (100%)</td>
                  {OFFICIAL_COMMISSION_BASES.map((b) => (
                    <td key={b} className="py-2 px-2 text-right font-mono tabular-nums">
                      ₹{b.toLocaleString('en-IN')}
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
