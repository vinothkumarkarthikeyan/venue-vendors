import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { Timeslot } from '../entity/Timeslot';
import { Venue } from '../entity/Venue';
import { Booking } from '../entity/Booking';

const VALID_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

async function assertVenueOwner(
  venueId: number,
  vendorId: number,
  res: Response
): Promise<Venue | null> {
  const venueRepo = AppDataSource.getRepository(Venue);
  const venue = await venueRepo.findOne({ where: { id: venueId } });
  if (!venue) { res.status(404).json({ error: 'Venue not found' }); return null; }
  if (venue.vendorId !== vendorId) { res.status(403).json({ error: 'Access forbidden' }); return null; }
  return venue;
}

// ── POST /api/vendor/venues/:id/timeslots ────────────────────────────────────
export async function createTimeslot(req: Request, res: Response) {
  const venueId = parseInt(req.params.id as string);
  const venue = await assertVenueOwner(venueId, req.user!.id, res);
  if (!venue) return;

  const { dayOfWeek, startTime, endTime } = req.body;

  if (!dayOfWeek || !VALID_DAYS.includes(dayOfWeek)) {
    res.status(400).json({ error: `dayOfWeek must be one of: ${VALID_DAYS.join(', ')}` }); return;
  }
  if (!startTime || !TIME_RE.test(startTime)) {
    res.status(400).json({ error: 'startTime must be in HH:MM format (e.g. 09:00)' }); return;
  }
  if (!endTime || !TIME_RE.test(endTime)) {
    res.status(400).json({ error: 'endTime must be in HH:MM format (e.g. 11:00)' }); return;
  }
  if (endTime <= startTime) {
    res.status(400).json({ error: 'endTime must be after startTime' }); return;
  }

  const timeslotRepo = AppDataSource.getRepository(Timeslot);

  // Reject overlapping timeslots on the same day for this venue.
  // Two ranges overlap when newStart < existingEnd AND newEnd > existingStart.
  const sameDaySlots = await timeslotRepo.find({ where: { venueId, dayOfWeek } });
  const overlaps = sameDaySlots.some(
    (s) => startTime < s.endTime && endTime > s.startTime
  );
  if (overlaps) {
    res.status(400).json({ error: 'This timeslot overlaps an existing timeslot on the same day' });
    return;
  }

  const timeslot = timeslotRepo.create({ venueId, dayOfWeek, startTime, endTime, isBlocked: false });
  await timeslotRepo.save(timeslot);
  res.status(201).json(timeslot);
}

// ── PATCH /api/vendor/timeslots/:id/block ────────────────────────────────────
export async function blockTimeslot(req: Request, res: Response) {
  await setBlocked(req, res, true);
}

// ── PATCH /api/vendor/timeslots/:id/unblock ──────────────────────────────────
export async function unblockTimeslot(req: Request, res: Response) {
  await setBlocked(req, res, false);
}

async function setBlocked(req: Request, res: Response, isBlocked: boolean) {
  const id = parseInt(req.params.id as string);
  const timeslotRepo = AppDataSource.getRepository(Timeslot);

  const timeslot = await timeslotRepo.findOne({ where: { id }, relations: { venue: true } });
  if (!timeslot) { res.status(404).json({ error: 'Timeslot not found' }); return; }
  if (timeslot.venue.vendorId !== req.user!.id) {
    res.status(403).json({ error: 'Access forbidden' }); return;
  }

  // Prevent blocking a slot that already has an active (pending/accepted) booking.
  if (isBlocked) {
    const activeBooking = await AppDataSource.getRepository(Booking)
      .createQueryBuilder('b')
      .where('b.timeslotId = :id', { id })
      .andWhere("b.status IN ('pending', 'accepted')")
      .getOne();
    if (activeBooking) {
      res.status(400).json({ error: 'Cannot block a timeslot that has an active booking' });
      return;
    }
  }

  timeslot.isBlocked = isBlocked;
  await timeslotRepo.save(timeslot);
  res.json(timeslot);
}
