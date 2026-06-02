import { Router } from 'express';
import { getAll, getOne, getTimeslots } from '../controllers/venueController';

const router = Router();

router.get('/', getAll);
router.get('/:id', getOne);
router.get('/:id/timeslots', getTimeslots);

export default router;
