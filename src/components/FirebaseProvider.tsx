import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  Component,
  createContext,
  useContext,
  useEffect,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import {
  activeFirebaseProjectId,
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  isFirebaseConfigured,
} from '../lib/firebase';

interface FirebaseContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  signInError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  authReady: false,
  user: null,
  isAdmin: false,
  signInError: null,
  signInWithGoogle: async () => {},
  signOut: async () => {},
});

export function useFirebase() {
  return useContext(FirebaseContext);
}

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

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
        // Keep auth usable even if profile check hits a transient rule/network issue
        console.warn('Profile sync skipped:', err);
      }

      setAuthReady(true);
    });
    return () => unsub();
  }, []);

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
      if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        const proj = activeFirebaseProjectId || 'your Firebase project';
        setSignInError(
          `Domain "${host}" is not authorized for Google Sign-In in Firebase project "${proj}". Open Firebase Console → Authentication → Settings → Authorized domains and add "${host}".`
        );
        return;
      }
      if (code === 'auth/popup-blocked') {
        setSignInError('Sign-in popup was blocked by your browser. Please allow popups for this site and try again.');
        return;
      }
      const msg =
        err instanceof Error ? err.message : 'Unable to sign in with Google.';
      setSignInError(msg);
      console.warn('Google sign-in failed:', code || msg);
    }
  };

  const signOut = async () => {
    setSignInError(null);
    if (!auth) return;
    await fbSignOut(auth);
  };

  return (
    <FirebaseContext.Provider
      value={{ authReady, user, isAdmin, signInError, signInWithGoogle, signOut }}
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
