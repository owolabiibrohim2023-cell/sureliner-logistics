import type { User } from '@/types';
import { DEMO_ADMIN, DEMO_CUSTOMER } from './mockData';
import { loadFromStorage, saveToStorage, removeFromStorage } from './storage';
import { isFirebaseConfigured, getFirebaseAuth } from '@/firebase/auth';
import { getDb } from '@/firebase/firestore';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

const SESSION_KEY = 'session';
const USERS_KEY = 'users';
const RESET_TOKENS_KEY = 'reset_tokens';

interface StoredUser extends User {
  password: string;
  emailVerified: boolean;
}

interface Session {
  userId: string;
}

interface ResetToken {
  email: string;
  token: string;
  createdAt: string;
}

function nowIso() {
  return new Date().toISOString();
}

function getStoredUsers(): StoredUser[] {
  const users = loadFromStorage<StoredUser[] | null>(USERS_KEY, null);
  if (users && Array.isArray(users)) return users;
  const seed: StoredUser[] = [
    { ...DEMO_CUSTOMER, password: 'demo1234', emailVerified: true },
    { ...DEMO_ADMIN, password: 'admin1234', emailVerified: true },
  ];
  saveToStorage(USERS_KEY, seed);
  return seed;
}

function saveUsers(users: StoredUser[]) {
  saveToStorage(USERS_KEY, users);
}

function toPublicUser(u: StoredUser): User {
  const { password: _p, emailVerified: _v, ...rest } = u;
  return rest;
}

export interface AuthResult {
  user: User;
  emailVerified: boolean;
}

export async function registerUser(input: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}): Promise<AuthResult> {
  // Firebase mode
  if (isFirebaseConfigured) {
    const auth = getFirebaseAuth();
    const db = getDb();
    if (!auth || !db) throw new Error('Firebase is not properly initialized.');
    const cred = await createUserWithEmailAndPassword(auth, input.email, input.password);
    await updateProfile(cred.user, { displayName: input.fullName });
    await sendEmailVerification(cred.user);
    const user: User = {
      uid: cred.user.uid,
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      role: 'customer',
      createdAt: nowIso(),
    };
    await setDoc(doc(db, 'users', cred.user.uid), {
      ...user,
      createdAt: serverTimestamp(),
    });
    saveToStorage(SESSION_KEY, { userId: user.uid } satisfies Session);
    // Cache the profile locally for quick access
    const cache = loadFromStorage<Record<string, User>>('profile_cache', {});
    cache[user.uid] = user;
    saveToStorage('profile_cache', cache);
    return { user, emailVerified: cred.user.emailVerified };
  }

  // Demo mode
  await delay(600);
  const users = getStoredUsers();
  const exists = users.find((u) => u.email.toLowerCase() === input.email.toLowerCase());
  if (exists) throw new Error('An account with this email already exists.');
  const newUser: StoredUser = {
    uid: `usr-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    fullName: input.fullName,
    email: input.email.trim(),
    phone: input.phone.trim(),
    role: 'customer',
    createdAt: nowIso(),
    password: input.password,
    emailVerified: false,
  };
  users.push(newUser);
  saveUsers(users);
  saveToStorage(SESSION_KEY, { userId: newUser.uid } satisfies Session);
  return { user: toPublicUser(newUser), emailVerified: false };
}

export async function loginUser(email: string, password: string): Promise<AuthResult> {
  if (isFirebaseConfigured) {
    const auth = getFirebaseAuth();
    const db = getDb();
    if (!auth || !db) throw new Error('Firebase is not properly initialized.');
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const snap = await getDoc(doc(db, 'users', cred.user.uid));
    let user: User;
    if (snap.exists()) {
      const data = snap.data() as User;
      user = { ...data, uid: cred.user.uid };
    } else {
      user = {
        uid: cred.user.uid,
        fullName: cred.user.displayName || email.split('@')[0],
        email: cred.user.email || email,
        phone: '',
        role: 'customer',
        createdAt: nowIso(),
      };
    }
    saveToStorage(SESSION_KEY, { userId: user.uid } satisfies Session);
    const cache = loadFromStorage<Record<string, User>>('profile_cache', {});
    cache[user.uid] = user;
    saveToStorage('profile_cache', cache);
    return { user, emailVerified: cred.user.emailVerified };
  }

  await delay(500);
  const users = getStoredUsers();
  const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!found || found.password !== password) {
    throw new Error('Invalid email or password.');
  }
  saveToStorage(SESSION_KEY, { userId: found.uid } satisfies Session);
  return { user: toPublicUser(found), emailVerified: found.emailVerified };
}

export async function logoutUser(): Promise<void> {
  if (isFirebaseConfigured) {
    const auth = getFirebaseAuth();
    if (auth) await signOut(auth);
  }
  removeFromStorage(SESSION_KEY);
}

export async function getCurrentUser(): Promise<AuthResult | null> {
  if (isFirebaseConfigured) {
    const auth = getFirebaseAuth();
    const db = getDb();
    if (!auth || !db) return null;
    const fbUser = auth.currentUser;
    if (!fbUser) {
      // try session cache
      const session = loadFromStorage<Session | null>(SESSION_KEY, null);
      if (!session) return null;
      const cache = loadFromStorage<Record<string, User>>('profile_cache', {});
      const cached = cache[session.userId];
      if (cached) return { user: cached, emailVerified: false };
      return null;
    }
    const snap = await getDoc(doc(db, 'users', fbUser.uid));
    if (snap.exists()) {
      return { user: { ...(snap.data() as User), uid: fbUser.uid }, emailVerified: fbUser.emailVerified };
    }
    return null;
  }

  const session = loadFromStorage<Session | null>(SESSION_KEY, null);
  if (!session) return null;
  const users = getStoredUsers();
  const found = users.find((u) => u.uid === session.userId);
  if (!found) return null;
  return { user: toPublicUser(found), emailVerified: found.emailVerified };
}

export async function requestPasswordReset(email: string): Promise<{ demoToken?: string }> {
  if (isFirebaseConfigured) {
    const auth = getFirebaseAuth();
    if (!auth) throw new Error('Firebase is not properly initialized.');
    await sendPasswordResetEmail(auth, email);
    return {};
  }

  await delay(500);
  const users = getStoredUsers();
  const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  // Always return success to avoid leaking account existence
  if (!found) return {};
  const token = `demo-reset-${Math.random().toString(36).slice(2, 10)}`;
  const tokens = loadFromStorage<ResetToken[]>(RESET_TOKENS_KEY, []);
  tokens.push({ email: found.email, token, createdAt: nowIso() });
  saveToStorage(RESET_TOKENS_KEY, tokens);
  return { demoToken: token };
}

export async function resetPasswordWithToken(token: string, newPassword: string): Promise<void> {
  if (isFirebaseConfigured) {
    // In Firebase mode, password reset is handled via the email link (oobCode).
    // This demo token flow is only for demo mode.
    throw new Error('Password reset in Firebase mode is handled via the email link sent to you.');
  }
  await delay(500);
  const tokens = loadFromStorage<ResetToken[]>(RESET_TOKENS_KEY, []);
  const record = tokens.find((t) => t.token === token);
  if (!record) throw new Error('This reset link is invalid or has expired.');
  const users = getStoredUsers();
  const idx = users.findIndex((u) => u.email.toLowerCase() === record.email.toLowerCase());
  if (idx === -1) throw new Error('Account not found.');
  users[idx] = { ...users[idx], password: newPassword };
  saveUsers(users);
  saveToStorage(
    RESET_TOKENS_KEY,
    tokens.filter((t) => t.token !== token),
  );
}

export async function markEmailVerified(userId: string): Promise<void> {
  if (isFirebaseConfigured) {
    // Firebase handles this via the verification link; client refreshes the token.
    return;
  }
  const users = getStoredUsers();
  const idx = users.findIndex((u) => u.uid === userId);
  if (idx === -1) return;
  users[idx] = { ...users[idx], emailVerified: true };
  saveUsers(users);
}

export async function resendVerificationEmail(): Promise<void> {
  if (isFirebaseConfigured) {
    const auth = getFirebaseAuth();
    if (auth?.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
    return;
  }
  await delay(400);
  // demo: no-op
}

export async function updateUserProfile(userId: string, patch: Partial<Pick<User, 'fullName' | 'phone'>>): Promise<User> {
  if (isFirebaseConfigured) {
    const db = getDb();
    if (!db) throw new Error('Firebase is not properly initialized.');
    const { doc: docFn, updateDoc } = await import('firebase/firestore');
    await updateDoc(docFn(db, 'users', userId), { ...patch });
    const cache = loadFromStorage<Record<string, User>>('profile_cache', {});
    const current = cache[userId];
    const updated = { ...current, ...patch } as User;
    cache[userId] = updated;
    saveToStorage('profile_cache', cache);
    return updated;
  }
  await delay(400);
  const users = getStoredUsers();
  const idx = users.findIndex((u) => u.uid === userId);
  if (idx === -1) throw new Error('User not found.');
  users[idx] = { ...users[idx], ...patch };
  saveUsers(users);
  return toPublicUser(users[idx]);
}

export function getDemoCredentials() {
  return {
    customer: { email: DEMO_CUSTOMER.email, password: 'demo1234' },
    admin: { email: DEMO_ADMIN.email, password: 'admin1234' },
  };
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
