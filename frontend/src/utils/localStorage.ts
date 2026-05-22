import { Application, User, Venue } from '../types';

// ---------------------------------------------------------------------------
// Generic helpers — all components use these; no raw JSON.parse in UI code
// ---------------------------------------------------------------------------

export function getItem<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function setItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function removeItem(key: string): void {
  localStorage.removeItem(key);
}

// ---------------------------------------------------------------------------
// localStorage key constants
// ---------------------------------------------------------------------------

const KEYS = {
  SEEDED: 'vv_seeded',
  USERS: 'vv_users',
  VENUES: 'vv_venues',
  APPLICATIONS: 'vv_applications',
  SESSION: 'vv_session',
} as const;

// ---------------------------------------------------------------------------
// Domain-typed accessors
// ---------------------------------------------------------------------------

export function getUsers(): User[] {
  return getItem<User[]>(KEYS.USERS) ?? [];
}

export function setUsers(users: User[]): void {
  setItem(KEYS.USERS, users);
}

export function getVenues(): Venue[] {
  return getItem<Venue[]>(KEYS.VENUES) ?? [];
}

export function setVenues(venues: Venue[]): void {
  setItem(KEYS.VENUES, venues);
}

export function getApplications(): Application[] {
  return getItem<Application[]>(KEYS.APPLICATIONS) ?? [];
}

export function setApplications(applications: Application[]): void {
  setItem(KEYS.APPLICATIONS, applications);
}

export function getSession(): User | null {
  return getItem<User>(KEYS.SESSION);
}

export function setSession(user: User): void {
  setItem(KEYS.SESSION, user);
}

export function clearSession(): void {
  removeItem(KEYS.SESSION);
}

export function getShortlist(hirerId: string): string[] {
  return getItem<string[]>(`vv_shortlist_${hirerId}`) ?? [];
}

export function setShortlist(hirerId: string, venueIds: string[]): void {
  setItem(`vv_shortlist_${hirerId}`, venueIds);
}

export { KEYS };
