import { gql } from 'apollo-server-express';

export const typeDefs = gql`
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
    discountPercent: Int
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

  type VenueDiscountNotification {
    venueId: Int!
    venueName: String!
    discountPercent: Float!
  }

  type Subscription {
    venueOnSale: VenueDiscountNotification!
  }

  type Mutation {
    adminLogin(username: String!, password: String!): AuthPayload!
    notifyVenueDiscount(venueId: Int!, discountPercent: Float!): Boolean!
    cancelVenueDiscount(venueId: Int!): Boolean!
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

