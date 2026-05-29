import { AuthenticationError, UserInputError } from 'apollo-server-express';
import { AppDataSource } from '../data-source';
import { Venue } from '../entity/Venue';
import { User } from '../entity/User';
import { Booking } from '../entity/Booking';

// Hardcoded admin token — admin credentials are NOT stored in the database
const ADMIN_TOKEN = 'vv-admin-static-token';

function checkAdminAuth(context: { adminToken?: string }) {
  if (context.adminToken !== ADMIN_TOKEN) {
    throw new AuthenticationError('Admin authentication required');
  }
}

export const resolvers = {
  Query: {
    venues: async () => {
      const venueRepo = AppDataSource.getRepository(Venue);
      return venueRepo.find({ relations: ['vendor'] });
    },

    venue: async (_: unknown, { id }: { id: number }) => {
      const venueRepo = AppDataSource.getRepository(Venue);
      return venueRepo.findOne({ where: { id }, relations: ['vendor'] });
    },

    vendors: async () => {
      const userRepo = AppDataSource.getRepository(User);
      return userRepo.find({ where: { role: 'vendor' } });
    },

    topVenues: async () => {
      // Top 3 venues by total accepted booking count, with most popular day+slot
      const bookingRepo = AppDataSource.getRepository(Booking);
      const results = await bookingRepo
        .createQueryBuilder('b')
        .select('b.venueId', 'venueId')
        .addSelect('v.name', 'venueName')
        .addSelect('COUNT(b.id)', 'bookingCount')
        .addSelect('b.timeslotId', 'timeslotId')
        .innerJoin('b.venue', 'v')
        .where("b.status = 'accepted'")
        .groupBy('b.venueId')
        .addGroupBy('v.name')
        .addGroupBy('b.timeslotId')
        .orderBy('bookingCount', 'DESC')
        .limit(3)
        .getRawMany();

      return results.map((r) => ({
        venueId: r.venueId,
        venueName: r.venueName,
        bookingCount: parseInt(r.bookingCount),
        mostPopularDay: 'TBD', // populated from timeslot join in Phase 7 implementation
        mostPopularSlot: 'TBD',
      }));
    },

    topApplicants: async () => {
      // Top 3 hirers by successful bookings / total applications ratio
      const bookingRepo = AppDataSource.getRepository(Booking);
      const totals = await bookingRepo
        .createQueryBuilder('b')
        .select('b.hirerId', 'hirerId')
        .addSelect('u.username', 'hirerName')
        .addSelect('COUNT(b.id)', 'totalApplications')
        .addSelect("SUM(CASE WHEN b.status = 'accepted' THEN 1 ELSE 0 END)", 'successfulBookings')
        .innerJoin('b.hirer', 'u')
        .groupBy('b.hirerId')
        .addGroupBy('u.username')
        .orderBy('successfulBookings', 'DESC')
        .limit(3)
        .getRawMany();

      return totals.map((r) => ({
        hirerId: r.hirerId,
        hirerName: r.hirerName,
        successfulBookings: parseInt(r.successfulBookings),
        totalApplications: parseInt(r.totalApplications),
        successRate: parseInt(r.totalApplications) > 0
          ? (parseInt(r.successfulBookings) / parseInt(r.totalApplications)) * 100
          : 0,
      }));
    },
  },

  Mutation: {
    adminLogin: (_: unknown, { username, password }: { username: string; password: string }) => {
      // Credentials are hardcoded — not stored in the users table
      if (username === 'admin' && password === 'admin') {
        return { token: ADMIN_TOKEN };
      }
      throw new UserInputError('Invalid admin credentials');
    },

    assignVendorToVenue: async (
      _: unknown,
      { venueId, vendorId }: { venueId: number; vendorId: number },
      context: { adminToken?: string }
    ) => {
      checkAdminAuth(context);
      const venueRepo = AppDataSource.getRepository(Venue);
      await venueRepo.update(venueId, { vendorId });
      return venueRepo.findOneOrFail({ where: { id: venueId }, relations: ['vendor'] });
    },

    createVenue: async (_: unknown, args: Partial<Venue>, context: { adminToken?: string }) => {
      checkAdminAuth(context);
      const venueRepo = AppDataSource.getRepository(Venue);
      const venue = venueRepo.create(args as Venue);
      return venueRepo.save(venue);
    },

    updateVenue: async (
      _: unknown,
      { id, ...rest }: { id: number } & Partial<Venue>,
      context: { adminToken?: string }
    ) => {
      checkAdminAuth(context);
      const venueRepo = AppDataSource.getRepository(Venue);
      await venueRepo.update(id, rest);
      return venueRepo.findOneOrFail({ where: { id }, relations: ['vendor'] });
    },

    deleteVenue: async (_: unknown, { id }: { id: number }, context: { adminToken?: string }) => {
      checkAdminAuth(context);
      const venueRepo = AppDataSource.getRepository(Venue);
      await venueRepo.delete(id);
      return true;
    },

    toggleFeatured: async (
      _: unknown,
      { id, isFeatured }: { id: number; isFeatured: boolean },
      context: { adminToken?: string }
    ) => {
      checkAdminAuth(context);
      const venueRepo = AppDataSource.getRepository(Venue);
      await venueRepo.update(id, { isFeatured });
      return venueRepo.findOneOrFail({ where: { id }, relations: ['vendor'] });
    },
  },
};
