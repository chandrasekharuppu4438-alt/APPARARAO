import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  FileSpreadsheet,
  GitBranch,
  Globe,
  KeyRound,
  Link2,
  LogOut,
  MailCheck,
  MailWarning,
  RefreshCw,
  ShieldCheck,
  Table2,
  UserPlus,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_PERFORMANCE_TARGETS,
  DEFAULT_PROMOTION_RULES,
  DESIGNATION_ORDER_DESC,
  DESIGNATIONS,
  type DesignationCode,
  type EmployeeRecord,
} from '../data/promotionCommissionPolicy';
import {
  approveAndPayAllocation,
  createOrUpdateSaleRecord,
  createReferralCodeByAdmin,
  decidePromotionApplication,
  deleteReferralCodeByAdmin,
  generateCommissionForSale,
  loadAdminPortalDataset,
  loadMyEmployeeByEmail,
  markMyEmailVerified,
  registerRootChairmanCode,
  requestEmployeeRegistration,
  ROOT_SPONSOR_CODE,
  ROOT_SPONSOR_NAME,
  saveEmployeeByAdmin,
  savePerformanceTarget,
  savePromotionRules,
  submitPromotionApplication,
  toggleReferralCodeStatus,
  updateSaleStage,
  verifyReferralCode,
  type PortalDataset,
} from '../lib/portalService';
import { exportMyEmployeeExcel, exportPortalDatasetExcel } from '../utils/exportExcel';
import { useFirebase } from './FirebaseProvider';
import { AdminManagementTab } from './portal/AdminManagementTab';
import { CommissionTablesPanel } from './portal/CommissionTablesPanel';
import { EmployeeGrowthTab } from './portal/EmployeeGrowthTab';
import { OrgPromotionTree } from './portal/OrgPromotionTree';
import { PortalAuthGate } from './portal/PortalAuthGate';

type PortalTab = 'growth' | 'tree' | 'tables' | 'admin';

export function PortalWorkspaceView({
  onNavigateHome,
}: {
  onNavigateHome?: () => void;
}) {
  const {
    authReady,
    user,
    isAdmin,
    signInError,
    lastRegistration,
    clearLastRegistration,
    clearSignInError,
    signInWithGoogle,
    signInWithUsernameOrEmail,
    registerWithReferralCode,
    resendVerificationEmail,
    refreshEmailVerification,
    signOut,
  } = useFirebase();
  const [activeTab, setActiveTab] = useState<PortalTab>('growth');
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dataset, setDataset] = useState<PortalDataset>({
    employees: [],
    rules: DEFAULT_PROMOTION_RULES,
    targets: DEFAULT_PERFORMANCE_TARGETS,
    sales: [],
    applications: [],
    transactions: [],
    allocations: [],
    unallocatedLedger: [],
    auditLogs: [],
    notifications: [],
    referralCodes: [],
  });
  const [myEmployee, setMyEmployee] = useState<EmployeeRecord | null>(null);
  const [previewDesig, setPreviewDesig] = useState<DesignationCode | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const [verifyErr, setVerifyErr] = useState<string | null>(null);
  const [rootBusy, setRootBusy] = useState(false);
  const [rootMsg, setRootMsg] = useState<string | null>(null);

  // Onboarding fallback if a Google-authenticated user has no employee record yet
  const [reqName, setReqName] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqBusy, setReqBusy] = useState(false);
  const [reqMsg, setReqMsg] = useState<string | null>(null);

  const copyText = (text: string, key: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 2000);
    }
  };

  const makeInviteUrl = (code: string) =>
    `https://aparealventures.com/STAFF-LOGIN?ref=${encodeURIComponent(code)}`;

  const handleResendVerification = async () => {
    setVerifyBusy(true);
    setVerifyErr(null);
    setVerifyMsg(null);
    try {
      await resendVerificationEmail();
      setVerifyMsg(`Verification email sent to ${user?.email}. Open your inbox and click the link.`);
    } catch (err) {
      setVerifyErr(err instanceof Error ? err.message : 'Could not send verification email.');
    } finally {
      setVerifyBusy(false);
    }
  };

  const handleCheckVerification = async () => {
    setVerifyBusy(true);
    setVerifyErr(null);
    setVerifyMsg(null);
    try {
      const verified = await refreshEmailVerification();
      if (verified) {
        if (myEmployee && !myEmployee.emailVerified) {
          await markMyEmailVerified(myEmployee.employeeId);
          setMyEmployee((prev) => (prev ? { ...prev, emailVerified: true } : prev));
        }
        setVerifyMsg('Email verified successfully!');
      } else {
        setVerifyErr('Not verified yet. Open the link sent to your email inbox, then click Check Status again.');
      }
    } catch (err) {
      setVerifyErr(err instanceof Error ? err.message : 'Could not check verification status.');
    } finally {
      setVerifyBusy(false);
    }
  };

  const refreshData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setLoadError(null);
    try {
      if (isAdmin) {
        const data = await loadAdminPortalDataset();
        setDataset(data);
        const own = data.employees.find(
          (e) =>
            e.authUid === user.uid ||
            (user.email && e.email.toLowerCase() === user.email.toLowerCase())
        );
        setMyEmployee(own ?? null);
      } else {
        const emp = await loadMyEmployeeByEmail(
          (user.email || '').toLowerCase(),
          user.uid
        );
        setMyEmployee(emp);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load portal records.');
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    if (authReady && user) {
      setReqName(user.displayName || '');
      void refreshData();
    }
  }, [authReady, user, refreshData]);

  // Real Firestore records only (no sample/fake employees)
  const realEmployees = dataset.employees;
  const activeEmployee = useMemo<EmployeeRecord | null>(() => {
    if (previewDesig && isAdmin) {
      return realEmployees.find((e) => e.designation === previewDesig) ?? null;
    }
    if (myEmployee) return myEmployee;
    if (isAdmin && realEmployees.length > 0) {
      return (
        realEmployees.find((e) => e.designation === 'CC') ??
        realEmployees[0] ??
        null
      );
    }
    return null;
  }, [previewDesig, isAdmin, realEmployees, myEmployee]);

  if (!authReady) {
    return (
      <div className="py-24 text-center text-sm text-slate-500">
        Checking sign-in status…
      </div>
    );
  }

  if (!user) {
    return (
      <PortalAuthGate
        signInError={signInError}
        onClearError={clearSignInError}
        onGoogleSignIn={signInWithGoogle}
        onCredentialSignIn={signInWithUsernameOrEmail}
        onVerifyReferral={verifyReferralCode}
        onRegisterWithReferral={registerWithReferralCode}
        onNavigateHome={onNavigateHome}
      />
    );
  }

  const exportTarget = activeEmployee ?? myEmployee;
  const isEmailVerified = Boolean(user.emailVerified || myEmployee?.emailVerified);

  if (lastRegistration) {
    const regEmp = lastRegistration.employee;
    const refCode = regEmp.ownReferralCode || '';
    const inviteUrl = refCode ? makeInviteUrl(refCode) : '';
    return (
      <div className="bg-[#F4F7FA] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h1 className="font-display font-bold text-2xl text-[#0B2545]">
                Registration Complete!
              </h1>
              <p className="text-sm text-slate-600">
                Welcome, <strong>{regEmp.name}</strong>. Your Marketing Manager (MM) profile and personal sponsor referral code have been created in Firebase.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
              <span className="text-slate-500 font-semibold uppercase tracking-wide text-[10px]">
                Unique Member ID
              </span>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-sm text-[#0B2545]">
                  {regEmp.employeeId}
                </span>
                <button
                  type="button"
                  onClick={() => copyText(regEmp.employeeId, 'reg-id')}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 hover:border-[#0284C7]"
                >
                  {copiedKey === 'reg-id' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  {copiedKey === 'reg-id' ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
              <span className="text-slate-500 font-semibold uppercase tracking-wide text-[10px]">
                Login Username
              </span>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-sm text-[#0B2545]">
                  {regEmp.username}
                </span>
                {regEmp.username && (
                  <button
                    type="button"
                    onClick={() => copyText(regEmp.username!, 'reg-user')}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 hover:border-[#0284C7]"
                  >
                    {copiedKey === 'reg-user' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    {copiedKey === 'reg-user' ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
              <span className="text-slate-500 font-semibold uppercase tracking-wide text-[10px]">
                Registered Email
              </span>
              <p className="font-semibold text-slate-800 break-all">{regEmp.email}</p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
              <span className="text-slate-500 font-semibold uppercase tracking-wide text-[10px]">
                Sponsor / Reports To
              </span>
              <p className="font-semibold text-slate-800">
                {lastRegistration.sponsorId
                  ? `${lastRegistration.sponsorName || 'Sponsor'} (${lastRegistration.sponsorId})`
                  : 'Direct MM (No Sponsor)'}
              </p>
            </div>
          </div>

          {refCode && (
            <div className="rounded-xl bg-[#0B2545] text-white p-4 space-y-3">
              <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wide">
                <KeyRound className="w-4 h-4" />
                Your Auto-Generated Personal Sponsor Referral Code
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-2xl font-bold tracking-wider text-white">
                  {refCode}
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => copyText(refCode, 'reg-ref')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold"
                  >
                    {copiedKey === 'reg-ref' ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'reg-ref' ? 'Code Copied' : 'Copy Code'}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyText(inviteUrl, 'reg-link')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-xs font-semibold text-white"
                  >
                    {copiedKey === 'reg-link' ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                    {copiedKey === 'reg-link' ? 'Link Copied' : 'Copy Invite Link'}
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-sky-100">
                Share this code or invite link so new members automatically join directly under your ID ({regEmp.employeeId}).
              </p>
            </div>
          )}

          <div className={`rounded-xl border p-3.5 text-xs flex items-start gap-2.5 ${
            lastRegistration.verificationEmailSent
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}>
            <MailWarning className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <div className="space-y-1">
              <p className="font-bold">
                {lastRegistration.verificationEmailSent
                  ? 'Verification email sent to your inbox'
                  : 'Verify your email inside your dashboard'}
              </p>
              <p>
                Open <strong>{regEmp.email}</strong> and click the Firebase verification link to confirm your email address. (For security, your password is encrypted by Firebase Authentication and never stored in plain text or Excel.)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => exportMyEmployeeExcel(regEmp)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Download My Details (.xlsx)
            </button>
            <div className="flex flex-wrap items-center gap-2">
              {onNavigateHome && (
                <button
                  type="button"
                  onClick={() => {
                    setMyEmployee(regEmp);
                    clearLastRegistration();
                    onNavigateHome();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#1E3A5F] text-white text-xs sm:text-sm font-semibold"
                >
                  <Globe className="w-4 h-4" />
                  Open aparealventures.com
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMyEmployee(regEmp);
                  clearLastRegistration();
                  void refreshData();
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-semibold"
              >
                Check My Dashboard First
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F7FA] min-h-screen py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Signed-In Header Strip */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#0B2545] text-amber-400 flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display font-bold text-lg text-[#0B2545] truncate">
                  AJA Career &amp; Commission Portal
                </h1>
                {isAdmin && (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Super Admin &amp; Finance
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 truncate">
                Signed in as{' '}
                <strong className="text-slate-700">
                  {myEmployee?.username ? `@${myEmployee.username}` : user?.email}
                </strong>
                {myEmployee && (
                  <span>
                    {' '}
                    · {myEmployee.employeeId} ({DESIGNATIONS[myEmployee.designation].code} ·{' '}
                    {myEmployee.status})
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && realEmployees.length > 0 && (
              <label className="inline-flex items-center gap-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                <span className="text-slate-500 font-semibold">View Rank:</span>
                <select
                  value={previewDesig ?? ''}
                  onChange={(e) => {
                    const v = e.target.value as DesignationCode | '';
                    setPreviewDesig(v || null);
                    if (v) setActiveTab('growth');
                  }}
                  className="bg-transparent font-bold text-[#0B2545] focus:outline-none"
                >
                  <option value="">Default</option>
                  {DESIGNATION_ORDER_DESC.map((c) => (
                    <option key={c} value={c}>
                      {c} — {DESIGNATIONS[c].shortTitle}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {exportTarget && (
              <button
                type="button"
                onClick={() => exportMyEmployeeExcel(exportTarget)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                Download My Data (.xlsx)
              </button>
            )}
            <button
              type="button"
              onClick={() => void refreshData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            {onNavigateHome && (
              <button
                type="button"
                onClick={onNavigateHome}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0B2545] hover:bg-[#0284C7] text-xs font-semibold text-white transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                Open aparealventures.com
              </button>
            )}
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Admin One-Click Root Sponsor ID Activation Banner (APA_CC_0001) */}
        {isAdmin &&
          !loading &&
          !dataset.referralCodes.some((rc) => rc.code === ROOT_SPONSOR_CODE) && (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
              <div className="space-y-1 min-w-0">
                <p className="font-display font-bold text-sm text-[#0B2545] flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-amber-600" />
                  Activate Your Root Sponsor ID: <span className="font-mono">{ROOT_SPONSOR_CODE}</span>
                </p>
                <p className="text-xs text-amber-900">
                  Register <strong>{ROOT_SPONSOR_NAME}</strong> as Chairman Club (CC) with referral code{' '}
                  <span className="font-mono font-bold">{ROOT_SPONSOR_CODE}</span> so new members can enter it, see your name, and automatically join your tree.
                </p>
                {rootMsg && <p className="text-xs font-semibold text-emerald-700">{rootMsg}</p>}
              </div>
              <button
                type="button"
                disabled={rootBusy}
                onClick={async () => {
                  if (!user) return;
                  setRootBusy(true);
                  setRootMsg(null);
                  try {
                    await registerRootChairmanCode({
                      actorUid: user.uid,
                      actorEmail: user.email || '',
                      name: ROOT_SPONSOR_NAME,
                    });
                    setRootMsg(`Activated ${ROOT_SPONSOR_CODE} for ${ROOT_SPONSOR_NAME}!`);
                    await refreshData();
                  } catch (err) {
                    setLoadError(err instanceof Error ? err.message : 'Could not activate root code.');
                  } finally {
                    setRootBusy(false);
                  }
                }}
                className="px-4 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#0284C7] text-white text-xs font-semibold shrink-0 disabled:opacity-50"
              >
                {rootBusy ? 'Activating…' : `Activate ${ROOT_SPONSOR_CODE} Now`}
              </button>
            </div>
          )}

        {/* My Unique ID, Auto-Generated Sponsor Referral Code & Email Verification Card */}
        {myEmployee && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-4 min-w-0">
              <div className="space-y-0.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  My Unique Member ID
                </p>
                <p className="font-mono font-bold text-sm text-[#0B2545]">
                  {myEmployee.employeeId}
                </p>
              </div>
              {myEmployee.ownReferralCode && (
                <div className="space-y-0.5 sm:border-l sm:border-slate-200 sm:pl-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    My Sponsor Referral Code
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-sm text-[#0284C7]">
                      {myEmployee.ownReferralCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(myEmployee.ownReferralCode!, 'dash-ref')}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
                    >
                      {copiedKey === 'dash-ref' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      {copiedKey === 'dash-ref' ? 'Copied' : 'Copy Code'}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(makeInviteUrl(myEmployee.ownReferralCode!), 'dash-link')}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0B2545] hover:bg-[#0284C7] text-[11px] font-semibold text-white"
                    >
                      {copiedKey === 'dash-link' ? <Check className="w-3 h-3" /> : <Link2 className="w-3 h-3" />}
                      {copiedKey === 'dash-link' ? 'Link Copied' : 'Copy Join Link'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col items-start sm:items-end gap-1.5">
              {isEmailVerified ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  <MailCheck className="w-3.5 h-3.5" />
                  Email Verified
                </span>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                    <MailWarning className="w-3.5 h-3.5" />
                    Email Not Verified
                  </span>
                  <button
                    type="button"
                    disabled={verifyBusy}
                    onClick={() => void handleResendVerification()}
                    className="px-2.5 py-1 rounded-lg border border-amber-300 bg-white hover:bg-amber-50 text-[11px] font-semibold text-amber-900 disabled:opacity-50"
                  >
                    Send Verification Email
                  </button>
                  <button
                    type="button"
                    disabled={verifyBusy}
                    onClick={() => void handleCheckVerification()}
                    className="px-2.5 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-[11px] font-semibold text-white disabled:opacity-50"
                  >
                    I&apos;ve Verified — Check Status
                  </button>
                </div>
              )}
              {verifyMsg && <p className="text-[11px] text-emerald-700 font-medium">{verifyMsg}</p>}
              {verifyErr && <p className="text-[11px] text-rose-600 font-medium">{verifyErr}</p>}
            </div>
          </div>
        )}

        {/* Prominent Main Website Access Strip After Profile Check */}
        {myEmployee && onNavigateHome && (
          <div className="bg-[#0B2545] text-white rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-white/10 text-sky-300 flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm truncate">
                  Your profile is ready — continue to the main website
                </p>
                <p className="text-xs text-sky-200 truncate">
                  Review your Member ID, referral code, and dashboard above, then open{' '}
                  <span className="font-mono text-white">https://aparealventures.com</span> with your account signed in.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs sm:text-sm font-semibold shrink-0 transition-colors"
            >
              Open https://aparealventures.com
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'growth', label: 'My Career Growth', icon: Award, show: true },
              { id: 'tree', label: '9-Rank Pyramid & Tree', icon: GitBranch, show: true },
              { id: 'tables', label: 'Commission Tables', icon: Table2, show: true },
              { id: 'admin', label: 'Admin, Approvals & Finance', icon: ShieldCheck, show: isAdmin },
            ] as const
          )
            .filter((t) => t.show)
            .map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                    activeTab === t.id
                      ? 'bg-[#0284C7] text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-[#0284C7]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              );
            })}
        </div>

        {loadError && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900">
            <strong>Note:</strong> {loadError}
          </div>
        )}

        {/* Onboarding Request Card for Authenticated Non-Admin Without Employee Record */}
        {!isAdmin && !myEmployee && activeTab === 'growth' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-xl mx-auto space-y-4">
            <div className="flex items-center gap-2 text-[#0B2545]">
              <UserPlus className="w-5 h-5 text-[#0284C7]" />
              <h2 className="font-display font-bold text-xl">Complete Your Staff Profile</h2>
            </div>
            <p className="text-xs text-slate-600">
              Your account (<strong>{user?.email}</strong>) does not have a staff record yet.
              Save your details below directly to Firebase as a Marketing Manager (MM).
            </p>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Full Name</span>
                <input
                  value={reqName}
                  onChange={(e) => setReqName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Phone Number</span>
                <input
                  value={reqPhone}
                  onChange={(e) => setReqPhone(e.target.value)}
                  placeholder="+91 9XXXXXXXXX"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </label>
              {reqMsg && <p className="text-emerald-700 font-semibold">{reqMsg}</p>}
              <button
                type="button"
                disabled={reqBusy || !reqName.trim()}
                onClick={async () => {
                  if (!user) return;
                  setReqBusy(true);
                  try {
                    const created = await requestEmployeeRegistration({
                      authUid: user.uid,
                      email: user.email || '',
                      name: reqName,
                      phone: reqPhone,
                    });
                    setMyEmployee(created);
                    setReqMsg(`Profile saved (${created.employeeId}).`);
                  } catch (err) {
                    setReqMsg(err instanceof Error ? err.message : 'Submission failed.');
                  } finally {
                    setReqBusy(false);
                  }
                }}
                className="w-full py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#0284C7] text-white font-semibold"
              >
                {reqBusy ? 'Saving…' : 'Save My Staff Profile'}
              </button>
            </div>
          </div>
        )}

        {/* Active Tab Content — Real Firebase Records Only */}
        {activeTab === 'growth' && activeEmployee && (
          <EmployeeGrowthTab
            employee={activeEmployee}
            allEmployees={realEmployees.length > 0 ? realEmployees : [activeEmployee]}
            rules={dataset.rules}
            targets={dataset.targets}
            applications={dataset.applications}
            allocations={dataset.allocations}
            notifications={dataset.notifications}
            canSubmitApplication={Boolean(myEmployee || realEmployees.some((e) => e.employeeId === activeEmployee.employeeId))}
            onSubmitApplication={async (nextDesig, eligibleCount, requiredCount) => {
              await submitPromotionApplication(
                activeEmployee,
                nextDesig,
                eligibleCount,
                requiredCount
              );
              await refreshData();
            }}
          />
        )}

        {activeTab === 'growth' && isAdmin && !activeEmployee && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
            <h2 className="font-display font-bold text-lg text-[#0B2545]">
              No Registered Staff Records Yet
            </h2>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              All sample/fake records have been removed. Register a real member on{' '}
              <span className="font-mono text-[#0284C7]">/STAFF-LOGIN</span> or add employees inside
              the <strong>Admin, Approvals &amp; Finance</strong> tab.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className="px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold"
            >
              Open Admin &amp; Excel Export
            </button>
          </div>
        )}

        {activeTab === 'tree' && (
          realEmployees.length > 0 || myEmployee ? (
            <OrgPromotionTree
              employees={realEmployees.length > 0 ? realEmployees : myEmployee ? [myEmployee] : []}
              rules={dataset.rules}
              targets={dataset.targets}
            />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-600">
              No registered employees in Firebase yet. Your real organization tree will appear here as members join.
            </div>
          )
        )}

        {activeTab === 'tables' && <CommissionTablesPanel />}

        {activeTab === 'admin' && isAdmin && (
          <AdminManagementTab
            dataset={dataset}
            actorEmail={user?.email || 'admin'}
            onSaveEmployee={async (emp, prevMgr) => {
              await saveEmployeeByAdmin(emp, user?.email || 'admin', prevMgr);
              await refreshData();
            }}
            onExportExcel={() => exportPortalDatasetExcel(dataset)}
            onSaveRules={async (rules) => {
              await savePromotionRules(rules, user?.email || 'admin');
              await refreshData();
            }}
            onSaveTarget={async (target) => {
              await savePerformanceTarget(target, user?.email || 'admin');
              await refreshData();
            }}
            onCreateSale={async (sale) => {
              await createOrUpdateSaleRecord(sale, user?.email || 'admin');
              await refreshData();
            }}
            onUpdateSaleStage={async (saleId, stage) => {
              await updateSaleStage(saleId, stage, user?.email || 'admin');
              await refreshData();
            }}
            onGenerateCommission={async (sale) => {
              await generateCommissionForSale(sale, dataset.employees, user?.email || 'admin');
              await refreshData();
            }}
            onApproveOrPay={async (allocId, tx, action, paymentRef) => {
              const alloc = dataset.allocations.find((a) => a.id === allocId);
              if (!alloc) throw new Error('Allocation not found.');
              await approveAndPayAllocation(alloc, tx, action, paymentRef, user?.email || 'admin');
              await refreshData();
            }}
            onDecideApplication={async (app, decision, note) => {
              await decidePromotionApplication(app, decision, note, user?.email || 'admin');
              await refreshData();
            }}
            onCreateReferralCode={async (payload) => {
              const created = await createReferralCodeByAdmin({
                ...payload,
                actorEmail: user?.email || 'admin',
              });
              await refreshData();
              return created;
            }}
            onToggleReferralCode={async (code, active) => {
              await toggleReferralCodeStatus(code, active, user?.email || 'admin');
              await refreshData();
            }}
            onDeleteReferralCode={async (code) => {
              await deleteReferralCodeByAdmin(code, user?.email || 'admin');
              await refreshData();
            }}
          />
        )}
      </div>
    </div>
  );
}
