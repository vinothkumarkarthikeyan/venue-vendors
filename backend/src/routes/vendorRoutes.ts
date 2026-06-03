import { Router } from 'express';
import {
  getMyVenues, createVenue, updateVenue, deleteVenue,
  getVendorBookings, updateBookingStatus,
} from '../controllers/vendorController';
import { createTimeslot, blockTimeslot, unblockTimeslot } from '../controllers/timeslotController';
import { hirerTallies, combinedTallies, utilization } from '../controllers/analyticsController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/requireRole';

const router = Router();
const guard = [authenticate, requireRole('vendor')] as const;

// Venue CRUD
router.get('/venues',              ...guard, getMyVenues);
router.post('/venues',             ...guard, createVenue);
router.patch('/venues/:id',        ...guard, updateVenue);
router.delete('/venues/:id',       ...guard, deleteVenue);

// Timeslot management
router.post('/venues/:id/timeslots',       ...guard, createTimeslot);
router.patch('/timeslots/:id/block',       ...guard, blockTimeslot);
router.patch('/timeslots/:id/unblock',     ...guard, unblockTimeslot);

// Bookings
router.get('/bookings',                    ...guard, getVendorBookings);
router.patch('/bookings/:id/status',       ...guard, updateBookingStatus);

// Analytics
router.get('/analytics/hirer-tallies',    ...guard, hirerTallies);
router.get('/analytics/combined-tallies', ...guard, combinedTallies);
router.get('/analytics/utilization',      ...guard, utilization);

export default router;
