import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import { doc, getDocFromServer, initializeFirestore } from 'firebase/firestore';

interface FirebaseAppletConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  measurementId?: string;
}

const localConfigModules = import.meta.glob<{ default: FirebaseAppletConfig }>(
  '../../firebase-applet-config.json',
  { eager: true }
);
const localConfig = Object.values(localConfigModules)[0]?.default;

const env = import.meta.env as Record<string, string | undefined>;
const envApiKey = (env.VITE_FIREBASE_API_KEY || '').trim();
const envProjectId = (env.VITE_FIREBASE_PROJECT_ID || '').trim();
const envAppId = (env.VITE_FIREBASE_APP_ID || '').trim();
const envAuthDomain = (env.VITE_FIREBASE_AUTH_DOMAIN || '').trim();
const envSenderId = (env.VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim();
const envDatabaseId = (env.VITE_FIREBASE_DATABASE_ID || '').trim();

// Never mix fields from two different Firebase projects (e.g. external VITE_FIREBASE_PROJECT_ID
// with localConfig's AI Studio firestoreDatabaseId, which causes "client is offline").
const hasCompleteEnvConfig = Boolean(envApiKey && envProjectId && envAppId);
const isSameProjectAsLocal =
  Boolean(envProjectId) && Boolean(localConfig?.projectId) && envProjectId === localConfig?.projectId;

const firebaseConfig: FirebaseAppletConfig = hasCompleteEnvConfig
  ? {
      apiKey: envApiKey,
      authDomain: envAuthDomain || `${envProjectId}.firebaseapp.com`,
      projectId: envProjectId,
      appId: envAppId,
      messagingSenderId: envSenderId || (isSameProjectAsLocal ? localConfig?.messagingSenderId : undefined),
      // ajarealventures uses a named database literally called "default" (no parentheses), not "(default)"
      firestoreDatabaseId:
        (envDatabaseId && !(envProjectId === 'ajarealventures' && envDatabaseId === '(default)')
          ? envDatabaseId
          : undefined) ||
        (isSameProjectAsLocal
          ? localConfig?.firestoreDatabaseId
          : envProjectId === 'ajarealventures'
            ? 'default'
            : undefined),
    }
  : {
      apiKey: localConfig?.apiKey || '',
      authDomain: localConfig?.authDomain || '',
      projectId: localConfig?.projectId || '',
      appId: localConfig?.appId || '',
      messagingSenderId: localConfig?.messagingSenderId,
      firestoreDatabaseId: localConfig?.firestoreDatabaseId,
    };

const rawDatabaseId = (firebaseConfig.firestoreDatabaseId || '').trim();

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

const app = initializeApp(firebaseConfig);
export const db = initializeFirestore(
  app,
  { experimentalAutoDetectLongPolling: true },
  rawDatabaseId || undefined
);

let authInstance: Auth | null = null;
if (isFirebaseConfigured) {
  try {
    authInstance = getAuth(app);
  } catch (err) {
    console.warn('Firebase Auth initialization skipped:', err);
  }
}
export const auth: Auth | null = authInstance;
export const googleProvider = new GoogleAuthProvider();
export const activeFirebaseProjectId = firebaseConfig.projectId || '';
export const activeFirebaseDatabaseId = rawDatabaseId || '(default)';
export const BOOTSTRAP_ADMIN_EMAIL = 'chandrasekharuppu4438@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  if (!isFirebaseConfigured) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (isFirebaseConfigured) {
  void testConnection();
}
