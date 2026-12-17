import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import api, { TOKEN_KEY, USER_KEY } from './api';
import type { User } from './types';

interface AuthState {
  user: User | null;
  token: string | null;
  signIn: (token: string, user: User) => void;
  signOut: () => void;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthState | null>(null);

const readUser = (): User | null => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null');
  } catch {
    return null;
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUserState] = useState<User | null>(readUser);

  const setUser = useCallback((u: User) => {
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUserState(u);
  }, []);

  const signIn = useCallback(
    (t: string, u: User) => {
      localStorage.setItem(TOKEN_KEY, t);
      setToken(t);
      setUser(u);
    },
    [setUser],
  );

  const signOut = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUserState(null);
  }, []);

  // Tokens from before this version have no stored user: fetch it once.
  useEffect(() => {
    if (token && !user) {
      api.get<User>('/auth/me').then((r) => setUser(r.data)).catch(() => {});
    }
  }, [token, user, setUser]);

  const value = useMemo(() => ({ user, token, signIn, signOut, setUser }), [user, token, signIn, signOut, setUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

/** "Deepika" from the name, else from the email address. */
// eslint-disable-next-line react-refresh/only-export-components
export function firstName(user: User | null): string {
  if (!user) return '';
  if (user.name?.trim()) return user.name.trim().split(/\s+/)[0];
  const local = user.email.split('@')[0].split(/[._-]/)[0];
  return local.charAt(0).toUpperCase() + local.slice(1);
}

// eslint-disable-next-line react-refresh/only-export-components
export function initials(user: User | null): string {
  if (!user) return '';
  const parts = (user.name?.trim() || user.email.split('@')[0]).split(/[\s._-]+/).filter(Boolean);
  return (parts[0]?.[0] ?? '').toUpperCase() + (parts[1]?.[0] ?? '').toUpperCase();
}
