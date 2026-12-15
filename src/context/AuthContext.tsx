import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { User } from '@/types';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
} from '@/services/authService';
import { isFirebaseConfigured } from '@/firebase/config';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  isDemoMode: boolean;
  emailVerified: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (input: { fullName: string; email: string; phone: string; password: string }) => Promise<{ user: User; emailVerified: boolean }>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<User, 'fullName' | 'phone'>>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const result = await getCurrentUser();
      if (result) {
        setUser(result.user);
        setEmailVerified(result.emailVerified);
      } else {
        setUser(null);
        setEmailVerified(false);
      }
    } catch {
      setUser(null);
      setEmailVerified(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const result = await getCurrentUser();
        if (!mounted) return;
        if (result) {
          setUser(result.user);
          setEmailVerified(result.emailVerified);
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginUser(email, password);
    setUser(result.user);
    setEmailVerified(result.emailVerified);
    return result.user;
  }, []);

  const register = useCallback(async (input: { fullName: string; email: string; phone: string; password: string }) => {
    const result = await registerUser(input);
    setUser(result.user);
    setEmailVerified(result.emailVerified);
    return result;
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
    setEmailVerified(false);
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<Pick<User, 'fullName' | 'phone'>>) => {
      if (!user) throw new Error('Not authenticated');
      const updated = await updateUserProfile(user.uid, patch);
      setUser(updated);
    },
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
      isLoading,
      isDemoMode: !isFirebaseConfigured,
      emailVerified,
      login,
      register,
      logout,
      refresh,
      updateProfile,
    }),
    [user, isLoading, emailVerified, login, register, logout, refresh, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
