import { AuthProvider } from './context/AuthContext';
import { Toaster } from './components/ui/Toaster';
import { LandingPage } from './pages/LandingPage';

// Phase 2: App.tsx will be rewritten with React Router v6
// Routes: / sign-in sign-up /profile /venues /venues/:id /book/:venueId/:timeslotId
//         /my-bookings /vendor/dashboard /vendor/venues /vendor/venues/:id/timeslots
//         /vendor/bookings /vendor/analytics

function App() {
  return (
    <AuthProvider>
      <LandingPage />
      <Toaster />
    </AuthProvider>
  );
}

export default App;
