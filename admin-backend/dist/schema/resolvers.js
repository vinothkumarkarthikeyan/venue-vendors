"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolvers = void 0;
const apollo_server_express_1 = require("apollo-server-express");
const data_source_1 = require("../data-source");
const Venue_1 = require("../entity/Venue");
const User_1 = require("../entity/User");
const Booking_1 = require("../entity/Booking");
// Hardcoded admin token — admin credentials are NOT stored in the database
const ADMIN_TOKEN = 'vv-admin-static-token';
function checkAdminAuth(context) {
    if (context.adminToken !== ADMIN_TOKEN) {
        throw new apollo_server_express_1.AuthenticationError('Admin authentication required');
    }
}
exports.resolvers = {
    Query: {
        venues: async () => {
            const venueRepo = data_source_1.AppDataSource.getRepository(Venue_1.Venue);
            return venueRepo.find({ relations: { vendor: true } });
        },
        venue: async (_, { id }) => {
            const venueRepo = data_source_1.AppDataSource.getRepository(Venue_1.Venue);
            return venueRepo.findOne({ where: { id }, relations: { vendor: true } });
        },
        vendors: async () => {
            const userRepo = data_source_1.AppDataSource.getRepository(User_1.User);
            return userRepo.find({ where: { role: 'vendor' } });
        },
        topVenues: async () => {
            const bookingRepo = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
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
                mostPopularDay: 'TBD',
                mostPopularSlot: 'TBD',
            }));
        },
        topApplicants: async () => {
            const bookingRepo = data_source_1.AppDataSource.getRepository(Booking_1.Booking);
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
        adminLogin: (_, { username, password }) => {
            if (username === 'admin' && password === 'admin') {
                return { token: ADMIN_TOKEN };
            }
            throw new apollo_server_express_1.UserInputError('Invalid admin credentials');
        },
        assignVendorToVenue: async (_, { venueId, vendorId }, context) => {
            checkAdminAuth(context);
            const venueRepo = data_source_1.AppDataSource.getRepository(Venue_1.Venue);
            await venueRepo.update(venueId, { vendorId });
            return venueRepo.findOneOrFail({ where: { id: venueId }, relations: { vendor: true } });
        },
        createVenue: async (_, args, context) => {
            checkAdminAuth(context);
            const venueRepo = data_source_1.AppDataSource.getRepository(Venue_1.Venue);
            const venue = venueRepo.create(args);
            return venueRepo.save(venue);
        },
        updateVenue: async (_, { id, ...rest }, context) => {
            checkAdminAuth(context);
            const venueRepo = data_source_1.AppDataSource.getRepository(Venue_1.Venue);
            await venueRepo.update(id, rest);
            return venueRepo.findOneOrFail({ where: { id }, relations: { vendor: true } });
        },
        deleteVenue: async (_, { id }, context) => {
            checkAdminAuth(context);
            const venueRepo = data_source_1.AppDataSource.getRepository(Venue_1.Venue);
            await venueRepo.delete(id);
            return true;
        },
        toggleFeatured: async (_, { id, isFeatured }, context) => {
            checkAdminAuth(context);
            const venueRepo = data_source_1.AppDataSource.getRepository(Venue_1.Venue);
            await venueRepo.update(id, { isFeatured });
            return venueRepo.findOneOrFail({ where: { id }, relations: { vendor: true } });
        },
    },
};
