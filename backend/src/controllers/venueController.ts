import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { Venue } from '../entity/Venue';
import { Timeslot } from '../entity/Timeslot';
import { Booking } from '../entity/Booking';

function parseKeywords(raw: string | null): string[] {
  if (!raw) return [];
  return raw.split(',').map((k) => k.trim()).filter(Boolean);
}

function serializeVenue(v: Venue) {
  return { ...v, keywords: parseKeywords(v.keywords) };
}

export async function getAll(req: Request, res: Response) {
  const venueRepo = AppDataSource.getRepository(Venue);
  const featured = req.query.featured === 'true';
  const venues = await venueRepo.find(featured ? { where: { isFeatured: true } } : {});
  res.json(venues.map(serializeVenue));
}

export async function getOne(req: Request, res: Response) {
  const id = parseInt(req.params.id as string);
  const venueRepo = AppDataSource.getRepository(Venue);
  const venue = await venueRepo.findOne({ where: { id }, relations: { timeslots: true } });
  if (!venue) { res.status(404).json({ error: 'Venue not found' }); return; }
  res.json(serializeVenue(venue));
}

// ── GET /api/venues/:id/suitability?query=tennis,dinner ──────────────────────
export async function getSuitability(req: Request, res: Response) {
  const id = parseInt(req.params.id as string);
  const query = req.query.query as string;

  if (!query?.trim()) {
    res.status(400).json({ error: 'query parameter is required' }); return;
  }

  const venueRepo = AppDataSource.getRepository(Venue);
  const venue = await venueRepo.findOne({ where: { id } });
  if (!venue) { res.status(404).json({ error: 'Venue not found' }); return; }

  const venueKeywords = parseKeywords(venue.keywords);
  const queryKeywords = query.split(',').map((k) => k.trim()).filter(Boolean);
  const matchedKeywords = queryKeywords.filter((k) => venueKeywords.includes(k));
  const unmatchedKeywords = queryKeywords.filter((k) => !venueKeywords.includes(k));

  res.json({
    keywords:         venueKeywords,
    suitable:         matchedKeywords.length > 0,
    matchedKeywords,
    unmatchedKeywords,
  });
}

export async function getTimeslots(req: Request, res: Response) {
  const venueId = parseInt(req.params.id as string);
  const timeslotRepo = AppDataSource.getRepository(Timeslot);
  const bookingRepo = AppDataSource.getRepository(Booking);

  const timeslots = await timeslotRepo.find({ where: { venueId } });

  const activeBookings = await bookingRepo
    .createQueryBuilder('b')
    .select('b.timeslotId', 'timeslotId')
    .where('b.venueId = :venueId', { venueId })
    .andWhere("b.status IN ('pending', 'accepted')")
    .getRawMany();

  const bookedIds = new Set(activeBookings.map((b) => b.timeslotId));
  res.json(timeslots.map((t) => ({ ...t, isBooked: bookedIds.has(t.id) })));
}
