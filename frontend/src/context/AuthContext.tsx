import { createContext, ReactNode, useContext, useState } from 'react';
import { User, UserRole } from '../types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SignUpData {
  email: string;
  username: string;
  role: UserRole;
  password: string;
}

interface AuthContextValue {
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (data: SignUpData) => Promise<void>;
  signOut: () => void;
  updateUser: (patch: Partial<User>) => void;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const AuthContext = createContext<AuthContextValue | null>(null);

// ---------------------------------------------------------------------------
// Provider — Phase 2 will replace stubs with real API calls
// ---------------------------------------------------------------------------

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const signIn = async (_email: string, _password: string) => {
    // Phase 2: call authApi.login(), store token in localStorage('vv_token'), setUser()
  };

  const signUp = async (_data: SignUpData) => {
    // Phase 2: call authApi.register(), store token in localStorage('vv_token'), setUser()
  };

  const signOut = () => {
    localStorage.removeItem('vv_token');
    setUser(null);
  };

  const updateUser = (patch: Partial<User>) => {
    if (!user) return;
    setUser({ ...user, ...patch });
  };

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
