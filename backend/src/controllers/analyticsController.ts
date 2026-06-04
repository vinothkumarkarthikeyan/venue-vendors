import { Request, Response } from 'express';
import { AppDataSource } from '../data-source';
import { Booking } from '../entity/Booking';
import { Venue } from '../entity/Venue';

async function getVendorVenueIds(vendorId: number): Promise<{ ids: number[]; venues: Venue[] }> {
  const venueRepo = AppDataSource.getRepository(Venue);
  const venues = await venueRepo.find({ where: { vendorId } });
  return { ids: venues.map((v) => v.id), venues };
}

// ── GET /api/vendor/analytics/hirer-tallies ───────────────────────────────────
// Groups accepted bookings per venue, then per hirer. Used by BarChartPerVenue.
export async function hirerTallies(req: Request, res: Response) {
  const { ids: venueIds } = await getVendorVenueIds(req.user!.id);
  if (venueIds.length === 0) { res.json({ venues: [] }); return; }

  const rows = await AppDataSource.getRepository(Booking)
    .createQueryBuilder('b')
    .select('b.venueId',   'venueId')
    .addSelect('v.name',   'venueName')
    .addSelect('b.hirerId', 'hirerId')
    .addSelect('u.username', 'hirerName')
    .addSelect('COUNT(b.id)', 'bookingCount')
    .innerJoin('b.venue', 'v')
    .innerJoin('b.hirer', 'u')
    .where('b.venueId IN (:...venueIds)', { venueIds })
    .andWhere("b.status = 'accepted'")
    .groupBy('b.venueId').addGroupBy('v.name')
    .addGroupBy('b.hirerId').addGroupBy('u.username')
    .getRawMany();

  const byVenue: Record<number, { venueName: string; hirers: { hirerName: string; bookingCount: number }[] }> = {};
  for (const r of rows) {
    if (!byVenue[r.venueId]) byVenue[r.venueId] = { venueName: r.venueName, hirers: [] };
    byVenue[r.venueId].hirers.push({ hirerName: r.hirerName, bookingCount: parseInt(r.bookingCount) });
  }

  res.json({ venues: Object.values(byVenue) });
}

// ── GET /api/vendor/analytics/combined-tallies ────────────────────────────────
// Groups accepted bookings per hirer across all venues. Used by StackedBarChartAll.
export async function combinedTallies(req: Request, res: Response) {
  const { ids: venueIds, venues } = await getVendorVenueIds(req.user!.id);
  if (venueIds.length === 0) { res.json({ data: [], venueNames: [] }); return; }

  const venueNameMap: Record<number, string> = Object.fromEntries(venues.map((v) => [v.id, v.name]));

  const rows = await AppDataSource.getRepository(Booking)
    .createQueryBuilder('b')
    .select('b.venueId',  'venueId')
    .addSelect('b.hirerId', 'hirerId')
    .addSelect('u.username', 'hirerName')
    .addSelect('COUNT(b.id)', 'bookingCount')
    .innerJoin('b.hirer', 'u')
    .where('b.venueId IN (:...venueIds)', { venueIds })
    .andWhere("b.status = 'accepted'")
    .groupBy('b.venueId').addGroupBy('b.hirerId').addGroupBy('u.username')
    .getRawMany();

  const byHirer: Record<number, Record<string, any>> = {};
  for (const r of rows) {
    if (!byHirer[r.hirerId]) byHirer[r.hirerId] = { hirerName: r.hirerName };
    byHirer[r.hirerId][venueNameMap[r.venueId]] = parseInt(r.bookingCount);
  }

  res.json({ data: Object.values(byHirer), venueNames: venues.map((v) => v.name) });
}

// ── GET /api/vendor/analytics/utilization?range=week|month|lastMonth|all ─────
// Groups bookings by creation date within the requested time range. Used by LineChartUtilization.
export async function utilization(req: Request, res: Response) {
  const { ids: venueIds } = await getVendorVenueIds(req.user!.id);
  if (venueIds.length === 0) { res.json([]); return; }

  const range = (req.query.range as string) || 'all';
  const now = new Date();

  let qb = AppDataSource.getRepository(Booking)
    .createQueryBuilder('b')
    .where('b.venueId IN (:...venueIds)', { venueIds })
    .andWhere("b.status = 'accepted'");

  if (range === 'week') {
    const from = new Date(now); from.setDate(from.getDate() - 7);
    qb = qb.andWhere('b.createdAt >= :from', { from });
  } else if (range === 'month') {
    const from = new Date(now); from.setMonth(from.getMonth() - 1);
    qb = qb.andWhere('b.createdAt >= :from', { from });
  } else if (range === 'lastMonth') {
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end   = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
    qb = qb.andWhere('b.createdAt >= :start', { start }).andWhere('b.createdAt <= :end', { end });
  }

  const bookings = await qb.getMany();

  const byDate: Record<string, number> = {};
  for (const b of bookings) {
    const d = new Date(b.createdAt).toISOString().split('T')[0];
    byDate[d] = (byDate[d] ?? 0) + 1;
  }

  res.json(
    Object.entries(byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count }))
  );
}
