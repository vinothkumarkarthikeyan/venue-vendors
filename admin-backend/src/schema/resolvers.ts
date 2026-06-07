import { AuthenticationError, UserInputError } from 'apollo-server-express';
import { AppDataSource } from '../data-source';
import { Venue } from '../entity/Venue';
import { User } from '../entity/User';
import { Booking } from '../entity/Booking';
import { Timeslot } from '../entity/Timeslot';
import { PubSub } from 'graphql-subscriptions';

const pubsub = new PubSub();
const VENUE_ON_SALE = 'VENUE_ON_SALE';

// Hardcoded admin token â€” admin credentials are NOT stored in the database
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
      return venueRepo.find({ relations: { vendor: true } });
    },

    venue: async (_: unknown, { id }: { id: number }) => {
      const venueRepo = AppDataSource.getRepository(Venue);
      return venueRepo.findOne({ where: { id }, relations: { vendor: true } });
    },

    vendors: async () => {
      const userRepo = AppDataSource.getRepository(User);
      return userRepo.find({ where: { role: 'vendor' } });
    },

    topVenues: async () => {
      const bookingRepo = AppDataSource.getRepository(Booking);

      // Step 1: get top 3 venues by total accepted booking count
      const venueRanking = await bookingRepo
        .createQueryBuilder('b')
        .select('b.venueId', 'venueId')
        .addSelect('v.name', 'venueName')
        .addSelect('COUNT(b.id)', 'bookingCount')
        .innerJoin('b.venue', 'v')
        .where("b.status = 'accepted'")
        .groupBy('b.venueId')
        .addGroupBy('v.name')
        .orderBy('bookingCount', 'DESC')
        .limit(3)
        .getRawMany();

      const timeslotRepo = AppDataSource.getRepository(Timeslot);

      // Step 2: for each top venue, find the most-booked timeslot
      const results = await Promise.all(
        venueRanking.map(async (r) => {
          const popularSlot = await bookingRepo
            .createQueryBuilder('b')
            .select('b.timeslotId', 'timeslotId')
            .addSelect('COUNT(b.id)', 'cnt')
            .where('b.venueId = :venueId', { venueId: r.venueId })
            .andWhere("b.status = 'accepted'")
            .groupBy('b.timeslotId')
            .orderBy('cnt', 'DESC')
            .limit(1)
            .getRawOne();

          let mostPopularDay = 'N/A';
          let mostPopularSlot = 'N/A';

          if (popularSlot) {
            const timeslot = await timeslotRepo.findOne({ where: { id: popularSlot.timeslotId } });
            if (timeslot) {
              mostPopularDay  = timeslot.dayOfWeek;
              mostPopularSlot = `${timeslot.startTime}â€“${timeslot.endTime}`;
            }
          }

          return {
            venueId:        r.venueId,
            venueName:      r.venueName,
            bookingCount:   parseInt(r.bookingCount),
            mostPopularDay,
            mostPopularSlot,
          };
        })
      );

      return results;
    },

    topApplicants: async () => {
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
      return venueRepo.findOneOrFail({ where: { id: venueId }, relations: { vendor: true } });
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
      return venueRepo.findOneOrFail({ where: { id }, relations: { vendor: true } });
    },

    deleteVenue: async (_: unknown, { id }: { id: number }, context: { adminToken?: string }) => {
      checkAdminAuth(context);
      const venueRepo = AppDataSource.getRepository(Venue);
      await venueRepo.delete(id);
      return true;
    },

    notifyVenueDiscount: async (
      _: unknown,
      { venueId, discountPercent }: { venueId: number; discountPercent: number },
      context: { adminToken?: string }
    ) => {
      checkAdminAuth(context);
      const venueRepo = AppDataSource.getRepository(Venue);
      await venueRepo.update(venueId, { discountPercent });
      const venue = await venueRepo.findOneOrFail({ where: { id: venueId } });
      await pubsub.publish(VENUE_ON_SALE, {
        venueOnSale: { venueId, venueName: venue.name, discountPercent },
      });
      return true;
    },

    cancelVenueDiscount: async (
      _: unknown,
      { venueId }: { venueId: number },
      context: { adminToken?: string }
    ) => {
      checkAdminAuth(context);
      const venueRepo = AppDataSource.getRepository(Venue);
      await venueRepo.update(venueId, { discountPercent: 0 });
      const venue = await venueRepo.findOneOrFail({ where: { id: venueId } });
      await pubsub.publish(VENUE_ON_SALE, {
        venueOnSale: { venueId, venueName: venue.name, discountPercent: 0 },
      });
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
      return venueRepo.findOneOrFail({ where: { id }, relations: { vendor: true } });
    },
  },
  Subscription: {
    venueOnSale: {
      subscribe: () => (pubsub as any).asyncIterableIterator([VENUE_ON_SALE]),
    },
  },
};


