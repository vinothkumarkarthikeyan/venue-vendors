import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { Booking } from '../entity/Booking';
import { Timeslot } from '../entity/Timeslot';

function parseKeywords(raw: string | null): string[] {
  if (!raw) return [];
  return raw.split(',').map((k) => k.trim()).filter(Boolean);
}

export async function createBooking(req: Request, res: Response) {
  const { venueId, timeslotId } = req.body;

  if (!venueId || !timeslotId) {
    res.status(400).json({ error: 'venueId and timeslotId are required' });
    return;
  }

  const timeslotRepo = AppDataSource.getRepository(Timeslot);
  const bookingRepo = AppDataSource.getRepository(Booking);

  const timeslot = await timeslotRepo.findOne({ where: { id: timeslotId } });
  if (!timeslot) { res.status(404).json({ error: 'Timeslot not found' }); return; }

  // Ensure timeslot belongs to the requested venue
  if (Number(timeslot.venueId) !== Number(venueId)) {
    res.status(400).json({ error: 'Timeslot does not belong to this venue' });
    return;
  }
  if (timeslot.isBlocked) {
    res.status(400).json({ error: 'This timeslot is blocked and unavailable for booking' });
    return;
  }

  const existing = await bookingRepo
    .createQueryBuilder('b')
    .where('b.timeslotId = :timeslotId', { timeslotId })
    .andWhere("b.status IN ('pending', 'accepted')")
    .getOne();

  if (existing) {
    res.status(400).json({ error: 'This timeslot has already been booked' });
    return;
  }

  const booking = bookingRepo.create({
    hirerId: req.user!.id,
    venueId,
    timeslotId,
    status: 'pending',
  });
  await bookingRepo.save(booking);
  res.status(201).json(booking);
}

export async function getMyBookings(req: Request, res: Response) {
  const bookingRepo = AppDataSource.getRepository(Booking);
  const bookings = await bookingRepo.find({
    where: { hirerId: req.user!.id },
    relations: { venue: true, timeslot: true },
    order: { createdAt: 'DESC' },
  });
  res.json(
    bookings.map((b) => ({
      ...b,
      venue: b.venue ? { ...b.venue, keywords: parseKeywords(b.venue.keywords) } : undefined,
    }))
  );
}
