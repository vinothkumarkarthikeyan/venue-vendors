import { SEED_APPLICATIONS } from '../data/applications.seed';
import { SEED_USERS } from '../data/users.seed';
import { SEED_VENUES } from '../data/venues.seed';
import { setApplications, setUsers, setVenues } from './localStorage';

const SEED_KEY = 'vv_seeded';

/**
 * Populates localStorage with mock data on first load.
 * Idempotent — the guard prevents overwriting live data on subsequent renders.
 */
export function seedDatabase(): void {
  if (localStorage.getItem(SEED_KEY) === 'true') return;

  setUsers(SEED_USERS);
  setVenues(SEED_VENUES);
  setApplications(SEED_APPLICATIONS);

  localStorage.setItem(SEED_KEY, 'true');
}

/**
 * Clears all app data and re-seeds from scratch.
 * Useful for development/testing — not exposed in the production UI.
 */
export function resetDatabase(): void {
  localStorage.removeItem(SEED_KEY);
  seedDatabase();
}
