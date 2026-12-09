import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  enableNetwork,
  getDocFromServer,
  initializeFirestore,
} from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyDMyAsW6hy3lS7nJuSVnyrLz563hm1366w',
  authDomain: 'echec-et-map.firebaseapp.com',
  projectId: 'echec-et-map',
  storageBucket: 'echec-et-map.firebasestorage.app',
  messagingSenderId: '453614005696',
  appId: '1:453614005696:web:7fc04cb93c47145d472c25',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});
export const googleProvider = new GoogleAuthProvider();

export type FirestoreDatabaseStatus = 'ready' | 'missing_database' | 'offline';

export async function checkFirestoreDatabaseStatus(): Promise<FirestoreDatabaseStatus> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/test/connection`,
      { method: 'GET', signal: controller.signal }
    );
    if (res.status === 404) {
      const bodyText = await res.text().catch(() => '');
      if (bodyText.includes('does not exist')) {
        return 'missing_database';
      }
      return 'ready';
    }
    return 'ready';
  } catch {
    return 'offline';
  } finally {
    window.clearTimeout(timer);
  }
}

export function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  timeoutMessage: string
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error(timeoutMessage));
    }, ms);
    promise.then(
      (val) => {
        window.clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        window.clearTimeout(timer);
        reject(err);
      }
    );
  });
}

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
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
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

export async function testFirestoreConnection(): Promise<{
  ok: boolean;
  issue?: 'missing_database' | 'offline' | 'permission' | 'unknown';
}> {
  const dbStatus = await checkFirestoreDatabaseStatus();
  if (dbStatus === 'missing_database') {
    return { ok: false, issue: 'missing_database' };
  }
  if (dbStatus === 'offline') {
    return { ok: false, issue: 'offline' };
  }
  try {
    await withTimeout(
      getDocFromServer(doc(db, 'test', 'connection')),
      5000,
      'timeout'
    );
    return { ok: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('the client is offline') || msg.includes('unavailable')) {
      return { ok: false, issue: 'offline' };
    }
    if (
      msg.includes('permission-denied') ||
      msg.includes('Missing or insufficient permissions')
    ) {
      return { ok: false, issue: 'permission' };
    }
    return { ok: false, issue: 'unknown' };
  }
}

export async function signInWithGooglePopup(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export async function ensureFirestoreOnline(): Promise<void> {
  try {
    await enableNetwork(db);
  } catch {
    // Ignore if already online or blocked
  }
}

export function formatFirebaseHelpError(error: unknown): string {
  const rawString = error instanceof Error ? error.message : String(error);
  let raw = rawString;

  if (rawString.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(rawString) as { error?: string };
      if (parsed?.error) {
        raw = parsed.error;
      }
    } catch {
      // Keep original string if not valid JSON
    }
  }

  if (
    raw.includes('auth/configuration-not-found') ||
    raw.includes('auth/operation-not-allowed')
  ) {
    return 'Authentication Google n’est pas encore activée dans votre projet Firebase (echec-et-map). Ouvrez Authentication → Sign-in method → activez Google.';
  }
  if (raw.includes('auth/unauthorized-domain')) {
    return `Domaine non autorisé dans Firebase Auth (${window.location.hostname}). Ajoutez ce domaine dans Authentication → Paramètres → Domaines autorisés.`;
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Fenêtre de connexion fermée avant la fin.';
  }
  if (
    raw.includes('permission-denied') ||
    raw.includes('Missing or insufficient permissions')
  ) {
    return 'Accès Firestore refusé par les règles de sécurité. Cliquez sur « Config Firebase » pour copier et publier les règles dans Firestore Database → Règles.';
  }
  if (
    raw.includes('not-found') ||
    raw.includes('database (default) does not exist') ||
    raw.includes('La base Firestore')
  ) {
    return 'La base Firestore n’est pas encore créée dans votre projet Firebase (echec-et-map). Ouvrez « Config Firebase » puis cliquez sur « Créer une base de données » dans Firestore.';
  }
  if (
    raw.includes('Failed to get document') ||
    raw.includes('the client is offline') ||
    raw.includes('unavailable') ||
    raw.includes('network') ||
    raw.includes('Délai dépassé') ||
    raw.includes('Impossible de joindre')
  ) {
    return raw.includes('Délai dépassé') || raw.includes('Impossible de joindre')
      ? raw
      : 'Impossible de joindre le serveur Firestore pour le moment. Vérifiez votre connexion Internet (ou réessayez dans quelques secondes).';
  }
  if (
    raw.startsWith('Aucun challenge') ||
    raw.startsWith('Ce challenge') ||
    raw.startsWith('Veuillez ')
  ) {
    return raw;
  }
  return `Erreur Firebase : ${raw}`;
}
