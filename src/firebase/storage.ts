import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getFirebaseApp, isFirebaseConfigured } from './config';

let storage: FirebaseStorage | null = null;

export function getFirebaseStorage(): FirebaseStorage | null {
  if (!isFirebaseConfigured) return null;
  if (!storage) {
    const app = getFirebaseApp();
    if (!app) return null;
    storage = getStorage(app);
  }
  return storage;
}

export { isFirebaseConfigured };
