import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ChakraProvider } from '@chakra-ui/react';
import { ApolloProvider } from '@apollo/client';
import { apolloClient } from './api/apolloClient';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminVenuesPage from './pages/AdminVenuesPage';
import AdminReportsPage from './pages/AdminReportsPage';
import { system } from './theme';
import { Toaster } from './components/ui/Toaster';

// Guard: redirect to login if not authenticated as admin
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAdminAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/admin/login" replace />;
};

const App: React.FC = () => {
  return (
    <ApolloProvider client={apolloClient}>
      <ChakraProvider value={system}>
        <AdminAuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
              <Route path="/admin/venues"  element={<AdminRoute><AdminVenuesPage /></AdminRoute>} />
              <Route path="/admin/reports" element={<AdminRoute><AdminReportsPage /></AdminRoute>} />
              <Route path="*" element={<Navigate to="/admin/login" replace />} />
            </Routes>
          </BrowserRouter>
        </AdminAuthProvider>
        <Toaster />
      </ChakraProvider>
    </ApolloProvider>
  );
};

export default App;

