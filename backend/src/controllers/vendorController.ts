import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { Venue } from '../entity/Venue';
import { Booking } from '../entity/Booking';

const VALID_KEYWORDS = ['tennis', 'dinner', 'classical music', 'rock concert', 'birthday', 'wedding'];

function parseKeywords(raw: string | null): string[] {
  if (!raw) return [];
  return raw.split(',').map((k) => k.trim()).filter(Boolean);
}

function serializeVenue(v: Venue) {
  return { ...v, keywords: parseKeywords(v.keywords) };
}

function isValidUrl(url: string): boolean {
  try { new URL(url); return true; } catch { return false; }
}

// ── GET /api/vendor/venues ────────────────────────────────────────────────────
export async function getMyVenues(req: Request, res: Response) {
  const venueRepo = AppDataSource.getRepository(Venue);
  const venues = await venueRepo.find({
    where: { vendorId: req.user!.id },
    relations: { timeslots: true },
  });
  res.json(venues.map(serializeVenue));
}

// ── POST /api/vendor/venues ───────────────────────────────────────────────────
export async function createVenue(req: Request, res: Response) {
  const { name, description, address, capacity, imageUrl, keywords } = req.body;

  if (!name?.trim())        { res.status(400).json({ error: 'Venue name is required' }); return; }
  if (!description?.trim()) { res.status(400).json({ error: 'Description is required' }); return; }
  if (!address?.trim())     { res.status(400).json({ error: 'Address is required' }); return; }

  if (!capacity || !Number.isInteger(Number(capacity)) || Number(capacity) <= 0) {
    res.status(400).json({ error: 'Capacity must be a positive integer' }); return;
  }
  if (imageUrl && !isValidUrl(imageUrl)) {
    res.status(400).json({ error: 'Image URL must be a valid URL' }); return;
  }

  const kws: string[] = Array.isArray(keywords) ? keywords : [];
  if (kws.length > 0) {
    const invalid = kws.filter((k) => !VALID_KEYWORDS.includes(k));
    if (invalid.length > 0) {
      res.status(400).json({
        error: `Invalid keywords: ${invalid.join(', ')}. Allowed: ${VALID_KEYWORDS.join(', ')}`,
      });
      return;
    }
  }

  const venueRepo = AppDataSource.getRepository(Venue);
  const venue = venueRepo.create({
    name:        name.trim(),
    description: description.trim(),
    address:     address.trim(),
    capacity:    Number(capacity),
    imageUrl:    imageUrl?.trim() || null,
    keywords:    kws.length > 0 ? kws.join(',') : null,
    vendorId:    req.user!.id,
    isFeatured:  false,
  });
  await venueRepo.save(venue);
  res.status(201).json(serializeVenue(venue));
}

// ── PATCH /api/vendor/venues/:id ──────────────────────────────────────────────
export async function updateVenue(req: Request, res: Response) {
  const id = parseInt(req.params.id as string);
  const venueRepo = AppDataSource.getRepository(Venue);

  const venue = await venueRepo.findOne({ where: { id } });
  if (!venue)                         { res.status(404).json({ error: 'Venue not found' }); return; }
  if (venue.vendorId !== req.user!.id) { res.status(403).json({ error: 'Access forbidden' }); return; }

  const { name, description, address, capacity, imageUrl, keywords } = req.body;

  if (name !== undefined && !name.trim()) {
    res.status(400).json({ error: 'Venue name cannot be empty' }); return;
  }
  if (capacity !== undefined && (!Number.isInteger(Number(capacity)) || Number(capacity) <= 0)) {
    res.status(400).json({ error: 'Capacity must be a positive integer' }); return;
  }
  if (imageUrl !== undefined && imageUrl && !isValidUrl(imageUrl)) {
    res.status(400).json({ error: 'Image URL must be a valid URL' }); return;
  }
  if (keywords !== undefined && Array.isArray(keywords)) {
    const invalid = keywords.filter((k: string) => !VALID_KEYWORDS.includes(k));
    if (invalid.length > 0) {
      res.status(400).json({ error: `Invalid keywords: ${invalid.join(', ')}` }); return;
    }
  }

  if (name !== undefined)        venue.name        = name.trim();
  if (description !== undefined) venue.description = description.trim();
  if (address !== undefined)     venue.address     = address.trim();
  if (capacity !== undefined)    venue.capacity    = Number(capacity);
  if (imageUrl !== undefined)    venue.imageUrl    = imageUrl?.trim() || null;
  if (keywords !== undefined) {
    const kws: string[] = Array.isArray(keywords) ? keywords : [];
    venue.keywords = kws.length > 0 ? kws.join(',') : null;
  }

  await venueRepo.save(venue);
  res.json(serializeVenue(venue));
}

// ── DELETE /api/vendor/venues/:id ─────────────────────────────────────────────
export async function deleteVenue(req: Request, res: Response) {
  const id = parseInt(req.params.id as string);
  const venueRepo = AppDataSource.getRepository(Venue);

  const venue = await venueRepo.findOne({ where: { id } });
  if (!venue)                         { res.status(404).json({ error: 'Venue not found' }); return; }
  if (venue.vendorId !== req.user!.id) { res.status(403).json({ error: 'Access forbidden' }); return; }

  await venueRepo.delete(id);
  res.json({ message: 'Venue deleted' });
}

// ── GET /api/vendor/bookings ──────────────────────────────────────────────────
export async function getVendorBookings(req: Request, res: Response) {
  const venueRepo = AppDataSource.getRepository(Venue);
  const myVenues = await venueRepo.find({ where: { vendorId: req.user!.id } });
  const venueIds = myVenues.map((v) => v.id);

  if (venueIds.length === 0) { res.json([]); return; }

  const bookingRepo = AppDataSource.getRepository(Booking);
  const bookings = await bookingRepo
    .createQueryBuilder('b')
    .where('b.venueId IN (:...venueIds)', { venueIds })
    .leftJoinAndSelect('b.venue', 'venue')
    .leftJoinAndSelect('b.timeslot', 'timeslot')
    .leftJoinAndSelect('b.hirer', 'hirer')
    .leftJoinAndSelect('hirer.hirerProfile', 'hirerProfile')
    .addOrderBy('hirerProfile.starsReceived', 'DESC')
    .addOrderBy('b.createdAt', 'DESC')
    .getMany();

  res.json(
    bookings.map((b) => {
      const { password: _pw, ...safeHirer } = (b.hirer as any) || {};
      return { ...b, venue: b.venue ? serializeVenue(b.venue) : undefined, hirer: safeHirer };
    })
  );
}

// ── PATCH /api/vendor/bookings/:id/status ─────────────────────────────────────
export async function updateBookingStatus(req: Request, res: Response) {
  const id = parseInt(req.params.id as string);
  const { status } = req.body;

  if (!['accepted', 'rejected'].includes(status)) {
    res.status(400).json({ error: 'Status must be accepted or rejected' }); return;
  }

  const bookingRepo = AppDataSource.getRepository(Booking);
  const booking = await bookingRepo.findOne({ where: { id }, relations: { venue: true } });
  if (!booking) { res.status(404).json({ error: 'Booking not found' }); return; }
  if (booking.venue.vendorId !== req.user!.id) {
    res.status(403).json({ error: 'Access forbidden' }); return;
  }
  if (booking.status !== 'pending') {
    res.status(400).json({ error: 'Only pending bookings can be accepted or rejected' }); return;
  }

  booking.status = status;
  await bookingRepo.save(booking);
  res.json(booking);
}
