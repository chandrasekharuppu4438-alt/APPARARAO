import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  increment,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Component,
  createContext,
  useContext,
  useEffect,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import type { EmployeeRecord } from '../data/promotionCommissionPolicy';
import {
  activeFirebaseProjectId,
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  isFirebaseConfigured,
} from '../lib/firebase';
import {
  generateUniqueEmployeeId,
  generateUniqueReferralCode,
  isValidUsernameFormat,
  normalizeReferralCode,
  normalizeUsername,
  usernameToAuthEmail,
  verifyReferralCode,
} from '../lib/portalService';

export interface ReferralRegistrationInput {
  referralCode?: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  country: string;
  username?: string;
  email: string;
  password: string;
}

export interface RegistrationSummary {
  employee: EmployeeRecord;
  sponsorName: string | null;
  sponsorId: string | null;
  verificationEmailSent: boolean;
}

interface FirebaseContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  signInError: string | null;
  lastRegistration: RegistrationSummary | null;
  clearLastRegistration: () => void;
  clearSignInError: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithUsernameOrEmail: (identifier: string, password: string) => Promise<void>;
  registerWithReferralCode: (input: ReferralRegistrationInput) => Promise<RegistrationSummary>;
  resendVerificationEmail: () => Promise<void>;
  refreshEmailVerification: () => Promise<boolean>;
  signOut: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  authReady: false,
  user: null,
  isAdmin: false,
  signInError: null,
  lastRegistration: null,
  clearLastRegistration: () => {},
  clearSignInError: () => {},
  signInWithGoogle: async () => {},
  signInWithUsernameOrEmail: async () => {},
  registerWithReferralCode: async () => {
    throw new Error('Auth not ready.');
  },
  resendVerificationEmail: async () => {},
  refreshEmailVerification: async () => false,
  signOut: async () => {},
});

export function useFirebase() {
  return useContext(FirebaseContext);
}

function formatAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  if (code === 'auth/unauthorized-domain') {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
    const proj = activeFirebaseProjectId || 'your Firebase project';
    return `Domain "${host}" is not authorized in Firebase project "${proj}". Add it under Firebase Console → Authentication → Settings → Authorized domains.`;
  }
  if (code === 'auth/popup-blocked') {
    return 'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid username/email or password. Please check your credentials and try again.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this username or email already exists. Please sign in instead.';
  }
  if (code === 'auth/weak-password') {
    return 'Password must be at least 6 characters long.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address or leave email blank to use username login.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many failed attempts. Please wait a few minutes and try again.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in is not enabled in Firebase Console → Authentication → Sign-in method.';
  }
  return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
}

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [lastRegistration, setLastRegistration] = useState<RegistrationSummary | null>(null);

  useEffect(() => {
    if (!auth) {
      setUser(null);
      setIsAdmin(false);
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      const isBootstrap =
        nextUser.emailVerified &&
        nextUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

      if (isBootstrap) {
        setIsAdmin(true);
      } else {
        try {
          const snap = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsAdmin(snap.exists());
        } catch {
          setIsAdmin(false);
        }
      }

      // Ensure agent profile document exists (best-effort, non-blocking)
      try {
        const profileRef = doc(db, 'users', nextUser.uid);
        const profileSnap = await getDoc(profileRef);
        if (!profileSnap.exists() && nextUser.emailVerified) {
          await setDoc(profileRef, {
            uid: nextUser.uid,
            displayName: (nextUser.displayName || 'AJA Advisor').slice(0, 100),
            email: (nextUser.email || '').slice(0, 160),
            role: 'agent',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.warn('Profile sync skipped:', err);
      }

      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const clearSignInError = () => setSignInError(null);
  const clearLastRegistration = () => setLastRegistration(null);

  const signInWithGoogle = async () => {
    setSignInError(null);
    if (!auth || !isFirebaseConfigured) {
      setSignInError(
        'Staff Login is not configured on this host yet. Add your VITE_FIREBASE_* environment variables in Render Environment settings and redeploy.'
      );
      return;
    }
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code ?? '')
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      setSignInError(formatAuthError(err));
      console.warn('Google sign-in failed:', code || err);
    }
  };

  const signInWithUsernameOrEmail = async (identifier: string, password: string) => {
    setSignInError(null);
    if (!auth || !isFirebaseConfigured) {
      const msg =
        'Staff Login is not configured on this host yet. Add your VITE_FIREBASE_* environment variables in Render Environment settings and redeploy.';
      setSignInError(msg);
      throw new Error(msg);
    }
    const trimmed = identifier.trim();
    if (!trimmed || !password) {
      const msg = 'Enter your username (or email) and password.';
      setSignInError(msg);
      throw new Error(msg);
    }

    let authEmail = trimmed.toLowerCase();
    if (!trimmed.includes('@')) {
      const username = normalizeUsername(trimmed);
      if (!isValidUsernameFormat(username)) {
        const msg = 'Enter a valid username (3–32 characters) or email address.';
        setSignInError(msg);
        throw new Error(msg);
      }
      try {
        const lookup = await getDoc(doc(db, 'usernames', username));
        if (lookup.exists()) {
          const data = lookup.data() as { authEmail?: string };
          authEmail = (data.authEmail || usernameToAuthEmail(username)).toLowerCase();
        } else {
          authEmail = usernameToAuthEmail(username);
        }
      } catch {
        authEmail = usernameToAuthEmail(username);
      }
    }

    try {
      await signInWithEmailAndPassword(auth, authEmail, password);
    } catch (err) {
      const msg = formatAuthError(err);
      setSignInError(msg);
      throw new Error(msg);
    }
  };

  const registerWithReferralCode = async (
    input: ReferralRegistrationInput
  ): Promise<RegistrationSummary> => {
    setSignInError(null);
    if (!auth || !isFirebaseConfigured) {
      const msg =
        'Staff registration is not configured on this host yet. Add your VITE_FIREBASE_* environment variables in Render Environment settings and redeploy.';
      setSignInError(msg);
      throw new Error(msg);
    }

    const rawRefCode = (input.referralCode || '').trim();
    const code = rawRefCode ? normalizeReferralCode(rawRefCode) : '';
    const fullName = input.fullName.trim().slice(0, 120);
    const phone = input.phone.trim().slice(0, 30);
    const address = input.address.trim().slice(0, 240);
    const city = input.city.trim().slice(0, 80);
    const state = input.state.trim().slice(0, 80);
    const pinCode = input.pinCode.trim().slice(0, 16);
    const country = (input.country.trim() || 'India').slice(0, 80);
    const cleanEmail = input.email.trim().toLowerCase();

    if (!fullName || fullName.length < 2) {
      const msg = 'Please enter your full name.';
      setSignInError(msg);
      throw new Error(msg);
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      const msg = 'Please enter a valid email address for verification.';
      setSignInError(msg);
      throw new Error(msg);
    }
    if (!phone || phone.replace(/\D/g, '').length < 7) {
      const msg = 'Please enter a valid phone number.';
      setSignInError(msg);
      throw new Error(msg);
    }
    if (!address || !city || !state || !pinCode) {
      const msg = 'Please fill in your complete address (address, city, state, and PIN code).';
      setSignInError(msg);
      throw new Error(msg);
    }
    if (input.password.length < 6) {
      const msg = 'Password must be at least 6 characters long.';
      setSignInError(msg);
      throw new Error(msg);
    }

    // Auto-generate a unique username from the user's name if they didn't specify one
    let username = normalizeUsername(input.username || '');
    if (!username) {
      const baseSlug = fullName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 12) || 'member';
      const numSuffix = Math.floor(1000 + Math.random() * 9000);
      username = `${baseSlug}${numSuffix}`;
    }
    if (!isValidUsernameFormat(username)) {
      const msg = 'Username must be 3–32 characters (letters, numbers, dot, underscore, or dash).';
      setSignInError(msg);
      throw new Error(msg);
    }

    // 1. Verify sponsor referral code if provided (new member is placed directly under that sponsor!)
    const refDoc = code ? await verifyReferralCode(code) : null;
    const assignedDesignation = refDoc ? refDoc.designation : 'MM';
    const assignedManagerId = refDoc ? refDoc.reportingManagerId || null : null;
    const sponsorName = refDoc ? refDoc.reportingManagerName || null : null;

    // 2. Ensure username uniqueness
    const existingUsername = await getDoc(doc(db, 'usernames', username));
    if (existingUsername.exists()) {
      const msg = `Username "${username}" is already taken. Please pick another username.`;
      setSignInError(msg);
      throw new Error(msg);
    }

    // 3. Auto-generate globally unique Member ID and unique personal Sponsor Referral Code
    const empId = await generateUniqueEmployeeId(assignedDesignation);
    const ownReferralCode = await generateUniqueReferralCode('AJA');

    let createdUser: User | null = null;
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, input.password);
      createdUser = cred.user;
      await updateProfile(createdUser, { displayName: fullName });

      const employeeRecord: EmployeeRecord = {
        employeeId: empId,
        authUid: createdUser.uid,
        username,
        ownReferralCode,
        ...(code ? { referralCodeUsed: code } : {}),
        email: cleanEmail,
        emailVerified: false,
        name: fullName,
        phone,
        address,
        city,
        state,
        pinCode,
        country,
        designation: assignedDesignation,
        reportingManagerId: assignedManagerId,
        reportingVerified: Boolean(assignedManagerId),
        department: assignedDesignation === 'CC' ? 'Executive Leadership' : 'Sales & Marketing',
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

      // Atomic commit: username + user profile + employee profile + personal sponsor referral code (+ sponsor code increment)
      const batch = writeBatch(db);
      batch.set(doc(db, 'usernames', username), {
        uid: createdUser.uid,
        username,
        authEmail: cleanEmail,
        createdAt: serverTimestamp(),
      });
      batch.set(doc(db, 'users', createdUser.uid), {
        uid: createdUser.uid,
        username,
        displayName: fullName,
        email: cleanEmail,
        role: 'agent',
        ...(code ? { referralCodeUsed: code } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'employees', empId), {
        ...employeeRecord,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'referral_codes', ownReferralCode), {
        code: ownReferralCode,
        designation: 'MM',
        reportingManagerId: empId,
        reportingManagerName: fullName,
        ownerEmployeeId: empId,
        createdByUid: createdUser.uid,
        maxUses: 100,
        usedCount: 0,
        active: true,
        note: `Personal sponsor code for ${fullName} (${empId})`,
        createdBy: cleanEmail,
        createdAt: new Date().toISOString(),
        createdAtTs: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (refDoc && code) {
        batch.update(doc(db, 'referral_codes', code), {
          usedCount: increment(1),
          lastUsedBy: username,
          lastUsedAt: serverTimestamp(),
        });
      }

      await batch.commit();

      // Send real Firebase email verification link
      let verificationEmailSent = false;
      try {
        await sendEmailVerification(createdUser);
        verificationEmailSent = true;
      } catch (verifyErr) {
        console.warn('Could not send verification email:', verifyErr);
      }

      const summary: RegistrationSummary = {
        employee: employeeRecord,
        sponsorName,
        sponsorId: assignedManagerId,
        verificationEmailSent,
      };
      setLastRegistration(summary);
      return summary;
    } catch (err) {
      if (createdUser) {
        try {
          await deleteUser(createdUser);
        } catch {
          // best effort rollback
        }
      }
      const msg = formatAuthError(err);
      setSignInError(msg);
      throw new Error(msg);
    }
  };

  const resendVerificationEmail = async () => {
    if (!auth?.currentUser) throw new Error('Please sign in first.');
    await sendEmailVerification(auth.currentUser);
  };

  const refreshEmailVerification = async (): Promise<boolean> => {
    if (!auth?.currentUser) return false;
    await auth.currentUser.reload();
    const verified = auth.currentUser.emailVerified;
    if (verified) {
      await auth.currentUser.getIdToken(true);
    }
    setUser(auth.currentUser);
    return verified;
  };

  const signOut = async () => {
    setSignInError(null);
    setLastRegistration(null);
    if (!auth) return;
    await fbSignOut(auth);
  };

  return (
    <FirebaseContext.Provider
      value={{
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
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

interface BoundaryState {
  hasError: boolean;
  message: string;
}

export class AppErrorBoundary extends Component<
  { children: ReactNode },
  BoundaryState
> {
  state: BoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F4F7FA] p-6">
          <div className="max-w-lg w-full bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 shadow-sm">
            <h1 className="font-display text-xl font-bold text-[#0B2545]">
              Something went wrong
            </h1>
            <p className="text-sm text-slate-600 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
