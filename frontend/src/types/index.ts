export type UserRole = 'hirer' | 'vendor';

export interface FieldState {
  value: string;
  error: string;
  touched: boolean;
}

export const EMPTY_FIELD: FieldState = { value: '', error: '', touched: false };
export type ApplicationStatus = 'pending' | 'accepted' | 'rejected';

export interface MaintenancePeriod {
  id: string;
  start: string;   // "YYYY-MM-DD"
  end: string;     // "YYYY-MM-DD"
  reason: string;
}

export interface User {
  id: string;
  email: string;
  // NOTE: Stored as plaintext — prototype constraint, no backend available
  password: string;
  role: UserRole;
  name: string;
  phone: string;
  // Hirer-specific fields (optional to keep the vv_users array homogeneous)
  credibilityScore?: number;  // 0–5 stars, computed from uploaded documents
  licenseDoc?: string;        // Base64-encoded JPG (driver's license)
  insuranceDoc?: string;      // Base64-encoded PDF (public liability insurance)
  businessRegDoc?: string;    // Base64-encoded PDF (business registration)
  hasABN?: boolean;
  vendorComment?: string;     // Vendor-written feedback note (Phase 3 — B8)
}

export interface Venue {
  id: string;
  vendorId: string;
  name: string;
  location: string;
  capacity: number;
  pricePerHour: number;
  description: string;
  imageUrl: string;
  suitability: string[];        // e.g. ['wedding', 'corporate', 'party']
  isAvailable: boolean;
  maintenancePeriods: MaintenancePeriod[];
}

export interface Application {
  id: string;
  hirerId: string;
  venueId: string;
  eventName: string;
  guestCount: number;
  date: string;       // "YYYY-MM-DD"
  time: string;       // "HH:MM" 24-hour
  duration: number;   // hours
  status: ApplicationStatus;
  preference: number; // hirer's preference rank: 1 = first choice
  rating?: number;    // 0–5 star rating, populated on accepted applications
}
