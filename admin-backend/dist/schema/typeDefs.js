"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.typeDefs = void 0;
const apollo_server_express_1 = require("apollo-server-express");
exports.typeDefs = (0, apollo_server_express_1.gql) `
  type User {
    id: Int!
    username: String!
    email: String!
    role: String!
  }

  type Venue {
    id: Int!
    name: String!
    description: String!
    address: String!
    capacity: Int!
    imageUrl: String
    isFeatured: Boolean!
    keywords: String
    vendorId: Int!
    vendor: User
  }

  type TopVenue {
    venueId: Int!
    venueName: String!
    bookingCount: Int!
    mostPopularDay: String!
    mostPopularSlot: String!
  }

  type TopApplicant {
    hirerId: Int!
    hirerName: String!
    successfulBookings: Int!
    totalApplications: Int!
    successRate: Float!
  }

  type AuthPayload {
    token: String!
  }

  type Query {
    venues: [Venue!]!
    venue(id: Int!): Venue
    vendors: [User!]!
    topVenues: [TopVenue!]!
    topApplicants: [TopApplicant!]!
  }

  type Mutation {
    adminLogin(username: String!, password: String!): AuthPayload!
    assignVendorToVenue(venueId: Int!, vendorId: Int!): Venue!
    createVenue(
      name: String!
      description: String!
      address: String!
      capacity: Int!
      imageUrl: String
      keywords: String
      vendorId: Int!
    ): Venue!
    updateVenue(
      id: Int!
      name: String
      description: String
      address: String
      capacity: Int
      imageUrl: String
      keywords: String
      vendorId: Int
    ): Venue!
    deleteVenue(id: Int!): Boolean!
    toggleFeatured(id: Int!, isFeatured: Boolean!): Venue!
  }
`;
