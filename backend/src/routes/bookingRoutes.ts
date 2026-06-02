import { Router } from 'express';
import { createBooking, getMyBookings } from '../controllers/bookingController';
import { authenticate } from '../middleware/authMiddleware';
import { requireRole } from '../middleware/requireRole';

const router = Router();

router.post('/', authenticate, requireRole('hirer'), createBooking);
router.get('/my', authenticate, requireRole('hirer'), getMyBookings);

export default router;
