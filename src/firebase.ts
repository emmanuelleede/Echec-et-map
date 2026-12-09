import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDocFromServer, initializeFirestore } from 'firebase/firestore';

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
  issue?: 'offline' | 'permission' | 'unknown';
}> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return { ok: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('the client is offline') || msg.includes('unavailable')) {
      return { ok: false, issue: 'offline' };
    }
    if (msg.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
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

export function formatFirebaseHelpError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('auth/configuration-not-found') || raw.includes('auth/operation-not-allowed')) {
    return 'Authentication Google n’est pas encore activée dans votre projet Firebase (echec-et-map). Ouvrez Authentication → Sign-in method → activez Google.';
  }
  if (raw.includes('auth/unauthorized-domain')) {
    return `Domaine non autorisé dans Firebase Auth (${window.location.hostname}). Ajoutez ce domaine dans Authentication → Paramètres → Domaines autorisés.`;
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Fenêtre de connexion fermée avant la fin.';
  }
  if (raw.includes('permission-denied') || raw.includes('Missing or insufficient permissions')) {
    return 'Accès Firestore refusé par les règles de sécurité. Cliquez sur « Config Firebase » pour copier et publier les règles dans Firestore Database → Règles.';
  }
  if (
    raw.includes('not-found') ||
    raw.includes('database (default) does not exist') ||
    raw.includes('the client is offline') ||
    raw.includes('unavailable')
  ) {
    return 'Firestore Database ne répond pas sur echec-et-map. Vérifiez dans votre console Firebase que la base Firestore (par défaut) est bien créée et publiée.';
  }
  return `Erreur Firebase : ${raw}`;
}
