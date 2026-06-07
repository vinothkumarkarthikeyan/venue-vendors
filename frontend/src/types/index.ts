export type UserRole = 'hirer' | 'vendor';
export type BookingStatus = 'pending' | 'accepted' | 'rejected';

export interface User {
  id: number;
  email: string;
  username: string;
  role: UserRole;
  avatarUrl: string | null;
  createdAt: string;
  hirerProfile?: HirerProfile;
}

export interface Venue {
  id: number;
  name: string;
  description: string;
  address: string;
  capacity: number;
  imageUrl: string | null;
  isFeatured: boolean;
  keywords: string[];
  vendorId: number;
  discountPercent: number;
}

export interface Timeslot {
  id: number;
  venueId: number;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  isBlocked: boolean;
  isBooked?: boolean;
}

export interface Booking {
  id: number;
  hirerId: number;
  venueId: number;
  timeslotId: number;
  status: BookingStatus;
  createdAt: string;
  venue?: Venue;
  timeslot?: Timeslot;
  hirer?: User;
}

export interface HirerProfile {
  id: number;
  hirerId: number;
  starsReceived: number;
  complianceScore: number;
}
