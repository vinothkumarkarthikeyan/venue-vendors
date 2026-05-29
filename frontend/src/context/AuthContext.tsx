import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { User, UserRole } from '../types';
import { authApi } from '../api/authApi';
import { getToken, setToken, clearToken } from '../utils/localStorage';

export interface SignUpData {
  email: string;
  username: string;
  role: UserRole;
  password: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signUp: (data: SignUpData) => Promise<User>;
  signOut: () => void;
  updateUser: (patch: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Rehydrate on mount — if token exists, fetch the user from DB
  useEffect(() => {
    const token = getToken();
    if (token) {
      authApi.getMe()
        .then((res) => setUser(res.data))
        .catch((err) => {
          if (err.response?.status === 401) clearToken();
          // Network errors (backend down) keep the token — don't log the user out
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const signIn = async (email: string, password: string): Promise<User> => {
    const res = await authApi.login({ email, password });
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const signUp = async (data: SignUpData): Promise<User> => {
    const res = await authApi.register(data);
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const signOut = () => {
    clearToken();
    setUser(null);
  };

  const updateUser = (patch: Partial<User>) => {
    if (!user) return;
    setUser({ ...user, ...patch });
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
