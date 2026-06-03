import axiosInstance from './axiosInstance';
import { Venue, Timeslot } from '../types';

export const venueApi = {
  getVenues: (params?: { featured?: boolean }) =>
    axiosInstance.get<Venue[]>('/venues', { params }),

  getVenueById: (id: number) =>
    axiosInstance.get<Venue>(`/venues/${id}`),

  getVenueTimeslots: (id: number) =>
    axiosInstance.get<Timeslot[]>(`/venues/${id}/timeslots`),

  getMyVenues: () =>
    axiosInstance.get<Venue[]>('/vendor/venues'),

  createVenue: (data: Partial<Venue>) =>
    axiosInstance.post<Venue>('/vendor/venues', data),

  updateVenue: (id: number, data: Partial<Venue>) =>
    axiosInstance.patch<Venue>(`/vendor/venues/${id}`, data),

  deleteVenue: (id: number) =>
    axiosInstance.delete(`/vendor/venues/${id}`),

  checkSuitability: (id: number, query: string) =>
    axiosInstance.get<{
      keywords: string[];
      suitable: boolean;
      matchedKeywords: string[];
      unmatchedKeywords: string[];
    }>(`/venues/${id}/suitability`, { params: { query } }),
};
