import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { Venue } from '../entity/Venue';
import { Booking } from '../entity/Booking';

function parseKeywords(raw: string | null): string[] {
  if (!raw) return [];
  return raw.split(',').map((k) => k.trim()).filter(Boolean);
}

function serializeVenue(v: Venue) {
  return { ...v, keywords: parseKeywords(v.keywords) };
}

function safeHirer(hirer: Venue['vendor'] | null) {
  if (!hirer) return undefined;
  const { password: _, ...rest } = hirer as any;
  return rest;
}

export async function getMyVenues(req: Request, res: Response) {
  const venueRepo = AppDataSource.getRepository(Venue);
  const venues = await venueRepo.find({
    where: { vendorId: req.user!.id },
    relations: { timeslots: true },
  });
  res.json(venues.map(serializeVenue));
}

export async function getVendorBookings(req: Request, res: Response) {
  const venueRepo = AppDataSource.getRepository(Venue);
  const myVenues = await venueRepo.find({ where: { vendorId: req.user!.id } });
  const venueIds = myVenues.map((v) => v.id);

  if (venueIds.length === 0) {
    res.json([]);
    return;
  }

  const bookingRepo = AppDataSource.getRepository(Booking);
  const bookings = await bookingRepo
    .createQueryBuilder('b')
    .where('b.venueId IN (:...venueIds)', { venueIds })
    .leftJoinAndSelect('b.venue', 'venue')
    .leftJoinAndSelect('b.timeslot', 'timeslot')
    .leftJoinAndSelect('b.hirer', 'hirer')
    .orderBy('b.createdAt', 'DESC')
    .getMany();

  res.json(
    bookings.map((b) => ({
      ...b,
      venue: b.venue ? serializeVenue(b.venue) : undefined,
      hirer: safeHirer(b.hirer as any),
    }))
  );
}
