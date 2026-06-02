import { Router } from 'express';
import { getAll, getOne, getTimeslots, getSuitability } from '../controllers/venueController';

const router = Router();

router.get('/',                  getAll);
router.get('/:id',               getOne);
router.get('/:id/timeslots',     getTimeslots);
router.get('/:id/suitability',   getSuitability);

export default router;
