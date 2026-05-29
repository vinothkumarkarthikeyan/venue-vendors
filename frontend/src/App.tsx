import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/layout';
import { Toaster } from './components/ui/Toaster';
import { PrivateRoute } from './components/common/PrivateRoute';

import { LandingPage } from './pages/LandingPage';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';
import { ProfilePage } from './pages/ProfilePage';
import { VenuesPage } from './pages/VenuesPage';
import { VendorDashboardPage } from './pages/VendorDashboardPage';
import { ManageVenuesPage } from './pages/ManageVenuesPage';
import { VendorAnalyticsPage } from './pages/VendorAnalyticsPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout>
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/sign-in" element={<SignInPage />} />
            <Route path="/sign-up" element={<SignUpPage />} />

            {/* Any logged-in role */}
            <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />

            {/* Hirer only — pages built in Phases 3 & 5 */}
            <Route path="/venues" element={<PrivateRoute role="hirer"><VenuesPage /></PrivateRoute>} />

            {/* Vendor only — pages built in Phases 4 & 5 & 6 */}
            <Route path="/vendor/dashboard" element={<PrivateRoute role="vendor"><VendorDashboardPage /></PrivateRoute>} />
            <Route path="/vendor/venues" element={<PrivateRoute role="vendor"><ManageVenuesPage /></PrivateRoute>} />
            <Route path="/vendor/analytics" element={<PrivateRoute role="vendor"><VendorAnalyticsPage /></PrivateRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
