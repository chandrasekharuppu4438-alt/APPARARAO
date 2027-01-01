import { Crown, Lock, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { useState } from 'react';
import {
  DESIGNATION_ORDER_DESC,
  DESIGNATIONS,
  type DesignationCode,
} from '../../data/promotionCommissionPolicy';

interface PortalAuthGateProps {
  signInError: string | null;
  onGoogleSignIn: () => Promise<void>;
  onOpenPublicTables: () => void;
}

export function PortalAuthGate({
  signInError,
  onGoogleSignIn,
  onOpenPublicTables,
}: PortalAuthGateProps) {
  const [selectedRole, setSelectedRole] = useState<DesignationCode>('MM');
  const [busy, setBusy] = useState(false);

  const selectedMeta = DESIGNATIONS[selectedRole];

  const handleLogin = async () => {
    setBusy(true);
    try {
      await onGoogleSignIn();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
          <Crown className="w-3.5 h-3.5" />
          AJA Real Ventures · Management &amp; Employee Portal
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2545]">
          Role-Based Career Growth &amp; Commission Portal
        </h1>
        <p className="text-sm text-slate-600">
          Select your designation lane below and sign in with your verified Google account.
          Actual permissions, designation, and reporting chain are strictly verified from the database.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 9-Rank Triangle Selector */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-[#0B2545]">
              Official 9-Rank Hierarchy (Chairman Club → MM)
            </h2>
            <span className="text-[11px] font-mono text-slate-500">9 Login Lanes</span>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            {DESIGNATION_ORDER_DESC.map((code, idx) => {
              const meta = DESIGNATIONS[code];
              const isSelected = selectedRole === code;
              const widthPct = Math.min(100, 38 + idx * 7.8);
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setSelectedRole(code)}
                  className={`rounded-lg px-3.5 py-2 text-white flex items-center justify-between gap-2 transition-all ${
                    isSelected
                      ? 'ring-2 ring-amber-400 ring-offset-2 scale-[1.02]'
                      : 'opacity-90 hover:opacity-100'
                  }`}
                  style={{
                    width: `${widthPct}%`,
                    minWidth: '240px',
                    backgroundColor: meta.color,
                  }}
                >
                  <span className="flex items-center gap-2 text-left min-w-0">
                    <span className="font-mono text-[11px] font-bold bg-white/20 px-1.5 py-0.5 rounded shrink-0">
                      {code}
                    </span>
                    <span className="text-xs font-semibold truncate">{meta.fullTitle}</span>
                  </span>
                  <span className="text-[10px] font-mono opacity-90 shrink-0 tabular-nums">
                    {meta.individualPct !== null ? `${meta.individualPct}%` : 'Top'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Sign-In Card */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-sm">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full border ${selectedMeta.badgeClass}`}
              >
                {selectedMeta.code} · Rank #{selectedMeta.rankLevel}
              </span>
              <Lock className="w-4 h-4 text-slate-400" />
            </div>
            <h3 className="font-display text-2xl font-bold text-[#0B2545]">
              {selectedMeta.fullTitle}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">{selectedMeta.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <p className="text-slate-500 font-medium">Commission Slice</p>
              <p className="font-mono font-bold text-base text-[#0B2545] mt-0.5 tabular-nums">
                {selectedMeta.individualPct !== null
                  ? `${selectedMeta.individualPct}%`
                  : 'Oversight'}
              </p>
              <p className="text-[10px] text-slate-500">
                {selectedMeta.cumulativePct !== null
                  ? `Cumulative: ${selectedMeta.cumulativePct}%`
                  : 'No separate share'}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
              <p className="text-slate-500 font-medium">Next Promotion</p>
              <p className="font-mono font-bold text-base text-[#0284C7] mt-0.5">
                {selectedMeta.nextPromotion ?? 'Leadership'}
              </p>
              <p className="text-[10px] text-slate-500">
                {selectedMeta.code === 'CC'
                  ? '1 S&ED reports'
                  : selectedMeta.requiredDirectCount
                    ? `${selectedMeta.requiredDirectCount} direct ${selectedMeta.code}`
                    : 'Chairman appoints'}
              </p>
            </div>
          </div>

          {signInError && (
            <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {signInError}
            </div>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={handleLogin}
            className="w-full py-3 px-4 rounded-xl bg-[#0B2545] hover:bg-[#0284C7] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <LogIn className="w-4 h-4" />
            {busy ? 'Signing in…' : `Sign In with Google (${selectedMeta.code})`}
          </button>

          <button
            type="button"
            onClick={onOpenPublicTables}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-300 hover:border-[#0284C7] text-slate-700 hover:text-[#0284C7] font-semibold text-xs transition-colors"
          >
            Preview Official Promotion Policy &amp; Commission Tables
          </button>

          <div className="pt-3 border-t border-slate-100 space-y-2 text-[11px] text-slate-500">
            <p className="flex items-start gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              Role verification is enforced on the backend—selecting a lane here cannot elevate permissions.
            </p>
            <p className="flex items-start gap-1.5">
              <UserPlus className="w-3.5 h-3.5 text-[#0284C7] shrink-0 mt-0.5" />
              New employees can submit an onboarding request after signing in (assigned pending MM review).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
