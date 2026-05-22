import React, { createContext, useContext, useState, useEffect } from 'react';

interface AdminAuthContextType {
  adminToken: string | null;
  isAuthenticated: boolean;
  adminLogin: (token: string) => void;
  adminLogout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | null>(null);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [adminToken, setAdminToken] = useState<string | null>(
    localStorage.getItem('vv_admin_token')
  );

  const adminLogin = (token: string) => {
    localStorage.setItem('vv_admin_token', token);
    setAdminToken(token);
  };

  const adminLogout = () => {
    localStorage.removeItem('vv_admin_token');
    setAdminToken(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{ adminToken, isAuthenticated: !!adminToken, adminLogin, adminLogout }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
};
