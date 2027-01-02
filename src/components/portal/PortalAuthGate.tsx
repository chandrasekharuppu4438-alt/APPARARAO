import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  DESIGNATION_ORDER_DESC,
  DESIGNATIONS,
  type DesignationCode,
} from '../../data/promotionCommissionPolicy';
import {
  normalizeReferralCode,
  ROOT_SPONSOR_CODE,
  type ReferralCodeDoc,
} from '../../lib/portalService';
import type {
  ReferralRegistrationInput,
  RegistrationSummary,
} from '../FirebaseProvider';

interface PortalAuthGateProps {
  signInError: string | null;
  onClearError: () => void;
  onGoogleSignIn: () => Promise<void>;
  onCredentialSignIn: (identifier: string, password: string) => Promise<void>;
  onVerifyReferral: (code: string) => Promise<ReferralCodeDoc>;
  onRegisterWithReferral: (input: ReferralRegistrationInput) => Promise<RegistrationSummary>;
  onNavigateHome?: () => void;
}

export function PortalAuthGate({
  signInError,
  onClearError,
  onGoogleSignIn,
  onCredentialSignIn,
  onVerifyReferral,
  onRegisterWithReferral,
  onNavigateHome,
}: PortalAuthGateProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [selectedRole, setSelectedRole] = useState<DesignationCode>('MM');
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [showPass, setShowPass] = useState(false);

  // Sign-In state
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Referral registration state
  const [refCodeInput, setRefCodeInput] = useState('');
  const [verifiedRef, setVerifiedRef] = useState<ReferralCodeDoc | null>(null);
  const [verifyingRef, setVerifyingRef] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [country, setCountry] = useState('India');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  // Auto-read ?ref=CODE from invite URL
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get('ref');
    if (refParam) {
      const normalized = normalizeReferralCode(refParam);
      setRefCodeInput(normalized);
      setMode('register');
      setVerifyingRef(true);
      onVerifyReferral(normalized)
        .then((doc) => {
          setVerifiedRef(doc);
          setSelectedRole(doc.designation);
        })
        .catch((err) => {
          setLocalError(err instanceof Error ? err.message : 'Invalid referral code.');
        })
        .finally(() => setVerifyingRef(false));
    }
    // Run once on mount for query param pre-fill
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const displayError = localError || signInError;
  const activeMeta = DESIGNATIONS[verifiedRef?.designation ?? selectedRole];

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setLocalError(null);
    onClearError();
  };

  const handleCredentialSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError();
    if (!loginId.trim() || !loginPassword) {
      setLocalError('Please enter your username (or email) and password.');
      return;
    }
    setBusy(true);
    try {
      await onCredentialSignIn(loginId, loginPassword);
    } catch {
      // Error surfaced via signInError
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLocalError(null);
    setBusy(true);
    try {
      await onGoogleSignIn();
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyCode = async (overrideCode?: string) => {
    const target = overrideCode ?? refCodeInput;
    setLocalError(null);
    onClearError();
    setVerifiedRef(null);
    if (!target.trim()) {
      setLocalError('Enter a sponsor referral code (e.g. APA_CC_0001).');
      return;
    }
    setVerifyingRef(true);
    try {
      const doc = await onVerifyReferral(target);
      setVerifiedRef(doc);
      setSelectedRole(doc.designation);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not verify referral code.');
    } finally {
      setVerifyingRef(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError();
    if (!fullName.trim() || fullName.trim().length < 2) {
      setLocalError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setLocalError('Please enter a valid email address for verification.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 7) {
      setLocalError('Please enter a valid phone number.');
      return;
    }
    if (!address.trim() || !city.trim() || !stateName.trim() || !pinCode.trim()) {
      setLocalError('Please fill in your address, city, state, and PIN code.');
      return;
    }
    if (regPassword.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    if (regPassword !== regConfirm) {
      setLocalError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await onRegisterWithReferral({
        referralCode: verifiedRef?.code || refCodeInput.trim() || undefined,
        fullName,
        phone,
        address,
        city,
        state: stateName,
        pinCode,
        country: country.trim() || 'India',
        username: username.trim() || undefined,
        email,
        password: regPassword,
      });
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FA] flex flex-col">
      {/* Standalone Staff Header (separate from main public website) */}
      <header className="bg-[#0B1628] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center h-10 px-2 py-1 rounded-lg bg-[#040C20] ring-1 ring-amber-400/80 shrink-0">
              <img
                src="/assets/aistudio/image_9fcc2bbb.png"
                alt="AJA Real Ventures"
                className="h-full w-auto object-contain"
              />
            </span>
            <div className="min-w-0">
              <p className="font-display font-bold text-sm sm:text-base truncate">
                AJA Staff &amp; Management Portal
              </p>
              <p className="text-[11px] text-sky-300 font-mono truncate">
                aparealventures.com/STAFF-LOGIN
              </p>
            </div>
          </div>

          {onNavigateHome && (
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Website
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
            <Crown className="w-3.5 h-3.5" />
            Private Staff Portal · Firebase Backed
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2545]">
            {mode === 'login' ? 'Staff Member Sign In' : 'Create Your Staff Account'}
          </h1>
          <p className="text-sm text-slate-600">
            {mode === 'login'
              ? 'Sign in with your registered username & password. Your session stays active across the portal and main website.'
              : 'Register directly as a Marketing Manager (MM) without waiting for Admin approval — or enter an optional referral code if you were given one.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Primary Auth Card */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 space-y-5 shadow-sm">
            {/* Tabs: Sign In vs Join / Register */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  mode === 'login'
                    ? 'bg-[#0B2545] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LogIn className="w-4 h-4" />
                Staff Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  mode === 'register'
                    ? 'bg-[#0284C7] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                Join / Register
              </button>
            </div>

            {displayError && (
              <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
                {displayError}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleCredentialSubmit} className="space-y-4">
                <label className="block space-y-1.5 text-xs">
                  <span className="font-semibold text-slate-700">Username or Email</span>
                  <input
                    type="text"
                    autoComplete="username"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder="e.g. ravi.mm or email@example.com"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]/40 focus:border-[#0284C7]"
                  />
                </label>

                <label className="block space-y-1.5 text-xs">
                  <span className="font-semibold text-slate-700">Password</span>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-3.5 py-2.5 pr-10 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]/40 focus:border-[#0284C7]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 px-4 rounded-xl bg-[#0B2545] hover:bg-[#0284C7] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  <LogIn className="w-4 h-4" />
                  {busy ? 'Signing in…' : 'Sign In to Staff Portal'}
                </button>

                <div className="relative py-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200" />
                  </div>
                  <div className="relative flex justify-center text-[11px] uppercase">
                    <span className="bg-white px-2.5 text-slate-400 font-semibold">
                      Or Admin Google Login
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={handleGoogleLogin}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-300 hover:border-[#0B2545] bg-white hover:bg-slate-50 text-slate-800 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  <ShieldCheck className="w-4 h-4 text-[#0284C7]" />
                  Admin Sign In with Google
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                {/* Step 1: Optional Sponsor Referral Code */}
                <div className="space-y-1.5 text-xs">
                  <label className="font-semibold text-slate-700 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-[#0284C7]" />
                    Sponsor Referral ID / Code{' '}
                    <span className="text-slate-400 font-normal">
                      (optional — places you directly under that sponsor)
                    </span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={refCodeInput}
                      onChange={(e) => {
                        const val = e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
                        setRefCodeInput(val);
                        if (verifiedRef && verifiedRef.code !== val) setVerifiedRef(null);
                        if (val === ROOT_SPONSOR_CODE) {
                          void handleVerifyCode(val);
                        }
                      }}
                      onBlur={() => {
                        const clean = normalizeReferralCode(refCodeInput);
                        if (clean.length >= 8 && (!verifiedRef || verifiedRef.code !== clean)) {
                          void handleVerifyCode(clean);
                        }
                      }}
                      placeholder="e.g. APA_CC_0001"
                      className="flex-1 px-3.5 py-2.5 border border-slate-300 rounded-xl font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#0284C7]/40 focus:border-[#0284C7]"
                    />
                    <button
                      type="button"
                      disabled={verifyingRef || !refCodeInput.trim()}
                      onClick={() => void handleVerifyCode()}
                      className="px-4 py-2.5 rounded-xl bg-[#0B2545] hover:bg-[#0284C7] text-white text-xs font-semibold shrink-0 disabled:opacity-50"
                    >
                      {verifyingRef ? 'Checking…' : 'Verify'}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Type sponsor ID <span className="font-mono font-semibold text-[#0B2545]">{ROOT_SPONSOR_CODE}</span> to auto-display sponsor details and join directly inside their team tree. New members receive codes starting from <span className="font-mono font-semibold text-[#0284C7]">APA_CC_2103</span>.
                  </p>
                </div>

                {verifiedRef && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-3.5 flex items-start gap-2.5 text-xs text-emerald-950">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="font-bold text-emerald-900">
                        Sponsor Verified: {verifiedRef.reportingManagerName || verifiedRef.code}
                      </p>
                      <p>
                        Sponsor Referral ID:{' '}
                        <strong className="font-mono">{verifiedRef.code}</strong>
                        {verifiedRef.reportingManagerId && (
                          <span> · Tree Root ID: <strong className="font-mono">{verifiedRef.reportingManagerId}</strong></span>
                        )}
                      </p>
                      <p>
                        Your Joining Rank:{' '}
                        <strong>
                          {verifiedRef.designation} — {DESIGNATIONS[verifiedRef.designation].fullTitle}
                        </strong>
                      </p>
                    </div>
                  </div>
                )}

                {/* Step 2: Member Profile Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1 sm:col-span-2">
                    <span className="font-semibold text-slate-700">Full Name *</span>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </label>
                  <label className="space-y-1 sm:col-span-2">
                    <span className="font-semibold text-slate-700">
                      Email ID *{' '}
                      <span className="text-slate-400 font-normal">
                        (verification link sent automatically after sign-up)
                      </span>
                    </span>
                    <input
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700">Phone Number *</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 9XXXXXXXXX"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700">
                      Username{' '}
                      <span className="text-slate-400 font-normal">(optional — auto if blank)</span>
                    </span>
                    <input
                      type="text"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                      placeholder="Leave blank to auto-generate"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-mono"
                    />
                  </label>
                  <label className="space-y-1 sm:col-span-2">
                    <span className="font-semibold text-slate-700">Address *</span>
                    <input
                      type="text"
                      autoComplete="street-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Door No., Street, Area / Landmark"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700">City *</span>
                    <input
                      type="text"
                      autoComplete="address-level2"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Vijayawada"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700">State *</span>
                    <input
                      type="text"
                      autoComplete="address-level1"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="e.g. Andhra Pradesh"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700">PIN Code *</span>
                    <input
                      type="text"
                      autoComplete="postal-code"
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value.replace(/[^0-9A-Za-z -]/g, '').slice(0, 12))}
                      placeholder="e.g. 520008"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-mono"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700">Country *</span>
                    <input
                      type="text"
                      autoComplete="country-name"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="India"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700">Password * (min 6 chars)</span>
                    <input
                      type={showPass ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Create password"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700">Confirm Password *</span>
                    <input
                      type={showPass ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={regConfirm}
                      onChange={(e) => setRegConfirm(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </label>
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={showPass}
                    onChange={(e) => setShowPass(e.target.checked)}
                  />
                  Show passwords
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <UserPlus className="w-4 h-4" />
                  {busy
                    ? 'Creating Member ID & Referral Code…'
                    : verifiedRef
                      ? `Register Under ${verifiedRef.reportingManagerName || verifiedRef.code}`
                      : 'Register as MM & Generate My ID'}
                </button>
              </form>
            )}

            <div className="pt-3 border-t border-slate-100 space-y-2 text-[11px] text-slate-500">
              <p className="flex items-start gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                Passwords are protected by Firebase Authentication (never stored in plain text). Every new member automatically gets a unique Member ID and personal sponsor referral code, plus an email verification link.
              </p>
            </div>
          </div>

          {/* Right: 9-Rank Hierarchy Reference */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-[#0B2545]">
                Official 9-Rank Hierarchy (Chairman Club → MM)
              </h2>
              <span className="text-[11px] font-mono text-slate-500">Direct Team Tree</span>
            </div>

            <div className="flex flex-col items-center gap-1.5">
              {DESIGNATION_ORDER_DESC.map((code, idx) => {
                const meta = DESIGNATIONS[code];
                const isSelected = activeMeta.code === code;
                const widthPct = Math.min(100, 42 + idx * 7.2);
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedRole(code)}
                    className={`rounded-lg px-3.5 py-2 text-white flex items-center justify-between gap-2 transition-all ${
                      isSelected
                        ? 'ring-2 ring-amber-400 ring-offset-2 scale-[1.01]'
                        : 'opacity-90 hover:opacity-100'
                    }`}
                    style={{
                      width: `${widthPct}%`,
                      minWidth: '230px',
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

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#0B2545]">
                  {activeMeta.code} · {activeMeta.fullTitle}
                </span>
                <span className="font-mono text-[#0284C7] font-semibold">
                  Rank #{activeMeta.rankLevel}
                </span>
              </div>
              <p className="text-slate-600 leading-relaxed">{activeMeta.description}</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
