import { ReactElement, useEffect, useState } from 'react';
import { Layout } from './components/layout';
import { Toaster } from './components/ui/Toaster';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ApplyPage } from './pages/ApplyPage';
import { LandingPage } from './pages/LandingPage';
import { PreferencesPage } from './pages/PreferencesPage';
import { ProfilePage } from './pages/ProfilePage';
import { ReputationPage } from './pages/ReputationPage';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';
import { VenuesPage } from './pages/VenuesPage';
import { VendorDashboardPage } from './pages/VendorDashboardPage';
import { ManageVenuesPage } from './pages/ManageVenuesPage';
import { VendorAnalyticsPage } from './pages/VendorAnalyticsPage';

type View =
  | 'home'
  | 'sign-in'
  | 'sign-up'
  | 'venues'
  | 'preferences'
  | 'apply'
  | 'profile'
  | 'reputation'
  | 'vendor-dashboard'
  | 'manage-venues'
  | 'vendor-analytics';

function getView(): View {
  const hash = window.location.hash.split('?')[0];
  if (hash === '#sign-in')     return 'sign-in';
  if (hash === '#sign-up')     return 'sign-up';
  if (hash === '#venues')      return 'venues';
  if (hash === '#preferences') return 'preferences';
  if (hash === '#apply')           return 'apply';
  if (hash === '#profile')         return 'profile';
  if (hash === '#reputation')      return 'reputation';
  if (hash === '#vendor-dashboard')return 'vendor-dashboard';
  if (hash === '#manage-venues')   return 'manage-venues';
  if (hash === '#vendor-analytics')return 'vendor-analytics';
  return 'home';
}

function getVenueIdParam(): string {
  const q = window.location.hash.indexOf('?');
  if (q === -1) return '';
  return new URLSearchParams(window.location.hash.slice(q + 1)).get('venueId') ?? '';
}

const HIRER_ONLY: View[] = ['venues', 'preferences', 'apply', 'profile', 'reputation'];
const VENDOR_ONLY: View[] = ['vendor-dashboard', 'manage-venues', 'vendor-analytics'];

function AppRoutes() {
  const [view, setView] = useState<View>(getView);
  const { user } = useAuth();

  useEffect(() => {
    const onHashChange = () => setView(getView());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (user && (view === 'sign-in' || view === 'sign-up')) {
      window.location.hash = '';
    }
    if ((!user || user.role !== 'hirer') && HIRER_ONLY.includes(view)) {
      window.location.hash = '';
    }
    if ((!user || user.role !== 'vendor') && VENDOR_ONLY.includes(view)) {
      window.location.hash = '';
    }
  }, [user, view]);

  let page: ReactElement;
  if (view === 'sign-in')          page = <SignInPage />;
  else if (view === 'sign-up')     page = <SignUpPage />;
  else if (view === 'venues')      page = <VenuesPage />;
  else if (view === 'preferences') page = <PreferencesPage />;
  else if (view === 'apply')       page = <ApplyPage venueId={getVenueIdParam()} />;
  else if (view === 'profile')         page = <ProfilePage />;
  else if (view === 'reputation')      page = <ReputationPage />;
  else if (view === 'vendor-dashboard')page = <VendorDashboardPage />;
  else if (view === 'manage-venues')   page = <ManageVenuesPage />;
  else if (view === 'vendor-analytics')page = <VendorAnalyticsPage />;
  else                                 page = <LandingPage />;

  return <Layout>{page}</Layout>;
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <Toaster />
    </AuthProvider>
  );
}

export default App;
