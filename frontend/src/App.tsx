import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/layout/Layout';
import { Toaster } from './components/ui/Toaster';
import { PrivateRoute } from './components/common/PrivateRoute';

import { LandingPage } from './pages/LandingPage';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';
import { ProfilePage } from './pages/ProfilePage';
import { VenuesPage } from './pages/VenuesPage';
import { VenueDetailPage } from './pages/VenueDetailPage';
import { BookingPage } from './pages/BookingPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { VendorDashboardPage } from './pages/VendorDashboardPage';
import { ManageVenuesPage } from './pages/ManageVenuesPage';
import { VendorTimeslotsPage } from './pages/VendorTimeslotsPage';
import { VendorBookingsPage } from './pages/VendorBookingsPage';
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

            {/* Hirer only */}
            <Route path="/venues" element={<PrivateRoute role="hirer"><VenuesPage /></PrivateRoute>} />
            <Route path="/venues/:id" element={<PrivateRoute role="hirer"><VenueDetailPage /></PrivateRoute>} />
            <Route path="/book/:venueId/:timeslotId" element={<PrivateRoute role="hirer"><BookingPage /></PrivateRoute>} />
            <Route path="/my-bookings" element={<PrivateRoute role="hirer"><MyBookingsPage /></PrivateRoute>} />

            {/* Vendor only */}
            <Route path="/vendor/dashboard" element={<PrivateRoute role="vendor"><VendorDashboardPage /></PrivateRoute>} />
            <Route path="/vendor/venues" element={<PrivateRoute role="vendor"><ManageVenuesPage /></PrivateRoute>} />
            <Route path="/vendor/venues/:id/timeslots" element={<PrivateRoute role="vendor"><VendorTimeslotsPage /></PrivateRoute>} />
            <Route path="/vendor/bookings" element={<PrivateRoute role="vendor"><VendorBookingsPage /></PrivateRoute>} />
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
