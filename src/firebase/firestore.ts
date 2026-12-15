import { getFirestore, type Firestore } from 'firebase/firestore';
import { getFirebaseApp, isFirebaseConfigured } from './config';

let db: Firestore | null = null;

export function getDb(): Firestore | null {
  if (!isFirebaseConfigured) return null;
  if (!db) {
    const app = getFirebaseApp();
    if (!app) return null;
    db = getFirestore(app);
  }
  return db;
}

export { isFirebaseConfigured };
