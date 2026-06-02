import { Router } from 'express';
import { getMyVenues, getVendorBookings } from '../controllers/vendorController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/requireRole';

const router = Router();

router.get('/venues', authenticate, requireRole('vendor'), getMyVenues);
router.get('/bookings', authenticate, requireRole('vendor'), getVendorBookings);

export default router;
