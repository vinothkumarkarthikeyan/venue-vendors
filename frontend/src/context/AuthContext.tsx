import { createContext, ReactNode, useCallback, useContext, useState } from 'react';
import { User, UserRole } from '../types';
import {
  clearSession,
  getSession,
  getUsers,
  setSession,
  setUsers,
} from '../utils/localStorage';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SignUpData {
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  password: string;
}

export type SignUpResult = 'ok' | 'email_taken';

interface AuthContextValue {
  user: User | null;
  /** Returns the matched User on success, null if credentials are wrong. */
  signIn: (email: string, password: string) => User | null;
  /** Returns 'ok' on success or 'email_taken' if the email is already registered. */
  signUp: (data: SignUpData) => SignUpResult;
  signOut: () => void;
  updateUser: (patch: Partial<User>) => void;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const AuthContext = createContext<AuthContextValue | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => getSession());

  const signIn = useCallback((email: string, password: string): User | null => {
    const users = getUsers();
    const match = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (match) {
      setSession(match);
      setUser(match);
    }
    return match ?? null;
  }, []);

  const signUp = useCallback((data: SignUpData): SignUpResult => {
    const users = getUsers();

    const emailTaken = users.some(
      (u) => u.email.toLowerCase() === data.email.trim().toLowerCase()
    );
    if (emailTaken) return 'email_taken';

    const newUser: User = {
      id: `${data.role}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone.trim(),
      role: data.role,
      password: data.password,
      ...(data.role === 'hirer' ? { credibilityScore: 0, hasABN: false } : {}),
    };

    setUsers([...users, newUser]);
    setSession(newUser);
    setUser(newUser);

    return 'ok';
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const updateUser = useCallback((patch: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...patch };
    setUsers(getUsers().map(u => (u.id === updated.id ? updated : u)));
    setSession(updated);
    setUser(updated);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, signIn, signUp, signOut, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
