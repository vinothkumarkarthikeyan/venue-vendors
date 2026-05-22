/*
 * Unit tests for the VendorDashboardPage component.
 * These tests check that the dashboard displays correctly for a vendor and
 * that key interactions (sorting, accepting applications) work as expected.
 *
 * We mock localStorage utilities so tests don't depend on real browser storage.
 * A structuredClone polyfill is included because the test runner's Node version may not have it.
 */
import { render, screen, fireEvent } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { system } from '../theme';
import { VendorDashboardPage } from '../pages/VendorDashboardPage';
import { AuthProvider } from '../context/AuthContext';

// Mock the localStorage utilities so tests don't depend on real browser storage
jest.mock('../utils/localStorage', () => ({
  __esModule: true,
  getApplications: jest.fn(() => []),
  getUsers: jest.fn(() => []),
  getVenues: jest.fn(() => []),
  getSession: jest.fn(() => ({ id: 'v1', role: 'vendor', name: 'Vendor One' })),
  setApplications: jest.fn(),
  setUsers: jest.fn(),
  setSession: jest.fn(),
  clearSession: jest.fn(),
}));

// Pull the mocked functions so we can change their return values per test
const localStorage = require('../utils/localStorage');

describe('VendorDashboardPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset default mocks before every test so each test starts clean
    localStorage.getApplications.mockReturnValue([]);
    localStorage.getUsers.mockReturnValue([]);
    localStorage.getVenues.mockReturnValue([]);
    localStorage.getSession.mockReturnValue({ id: 'v1', role: 'vendor', name: 'Vendor One' });
  });

  /*
   * Test 1 — Empty state message
   * When the vendor has no applications yet, the dashboard should show a friendly
   * "No applications received yet" message instead of an empty or broken table.
   * This confirms the component handles the empty case gracefully.
   */
  test('1. Rendering: Displays empty state when no applications exist', () => {
    render(
      <ChakraProvider value={system}>
        <AuthProvider>
          <VendorDashboardPage />
        </AuthProvider>
      </ChakraProvider>
    );
    expect(screen.getByText(/Application Dashboard/i)).toBeInTheDocument();
    expect(screen.getByText(/No applications received yet/i)).toBeInTheDocument();
  });

  /*
   * Test 2 — Default sort order
   * The sort selector should start with "desc" (highest credibility first) by default.
   * This makes sure vendors see the most credible applicants at the top when
   * they first open the dashboard without changing any settings.
   */
  test('2. State: Sort Select defaults to desc order', () => {
    render(
      <ChakraProvider value={system}>
        <AuthProvider>
          <VendorDashboardPage />
        </AuthProvider>
      </ChakraProvider>
    );
    // The NativeSelect renders a <select> element inside the component
    const select = document.querySelector('select');
    expect(select).toBeTruthy();
    expect(select!.value).toBe('desc');
  });

  /*
   * Test 3 — Changing the sort order
   * When the vendor selects "Lowest First" from the dropdown, the select element
   * should update to reflect the new value ("asc"). This confirms that the
   * onChange handler works and React state updates correctly.
   */
  test('3. Interaction: Sort Select calls onChange and updates state', () => {
    render(
      <ChakraProvider value={system}>
        <AuthProvider>
          <VendorDashboardPage />
        </AuthProvider>
      </ChakraProvider>
    );
    const select = document.querySelector('select');
    expect(select).toBeTruthy();
    fireEvent.change(select!, { target: { value: 'asc' } });
    expect(select!.value).toBe('asc');
  });

  /*
   * Test 4 — Accepting an application updates localStorage
   * When a vendor clicks the "Accept" button on a pending application, the
   * setApplications function should be called with that application's status
   * changed to "accepted". This test checks that the accept action actually
   * persists the change, which is essential for the dashboard to work correctly.
   */
  test('4. Business Logic: Clicking Accept updates application status to accepted', () => {
    // Set up mock data: one venue owned by vendor "v1", one pending application
    localStorage.getVenues.mockReturnValue([
      { id: 'venue1', vendorId: 'v1', name: 'Test Venue', maintenancePeriods: [] },
    ]);
    localStorage.getApplications.mockReturnValue([
      {
        id: 'app1',
        hirerId: 'h1',
        venueId: 'venue1',
        eventName: 'Birthday Party',
        guestCount: 50,
        date: '2026-06-01',
        time: '18:00',
        duration: 3,
        status: 'pending',
        preference: 1,
      },
    ]);
    localStorage.getUsers.mockReturnValue([
      { id: 'h1', name: 'Test Hirer', email: 'hirer@test.com', role: 'hirer', credibilityScore: 3 },
    ]);

    render(
      <ChakraProvider value={system}>
        <AuthProvider>
          <VendorDashboardPage />
        </AuthProvider>
      </ChakraProvider>
    );

    // Find and click the Accept button
    const acceptButton = screen.getByText('Accept');
    fireEvent.click(acceptButton);

    // Check that setApplications was called and the app status is now "accepted"
    expect(localStorage.setApplications).toHaveBeenCalled();
    const savedApps = localStorage.setApplications.mock.calls[0][0];
    const updatedApp = savedApps.find((a: any) => a.id === 'app1');
    expect(updatedApp.status).toBe('accepted');
  });
});
