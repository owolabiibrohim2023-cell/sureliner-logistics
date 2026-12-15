import { getAuth, type Auth } from 'firebase/auth';
import { getFirebaseApp, isFirebaseConfigured } from './config';

let auth: Auth | null = null;

export function getFirebaseAuth(): Auth | null {
  if (!isFirebaseConfigured) return null;
  if (!auth) {
    const app = getFirebaseApp();
    if (!app) return null;
    auth = getAuth(app);
  }
  return auth;
}

export { isFirebaseConfigured };
