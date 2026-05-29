import axiosInstance from './axiosInstance';
import { Booking } from '../types';

export const bookingApi = {
  createBooking: (venueId: number, timeslotId: number) =>
    axiosInstance.post<Booking>('/bookings', { venueId, timeslotId }),

  getMyBookings: () =>
    axiosInstance.get<Booking[]>('/bookings/my'),

  getVendorBookings: () =>
    axiosInstance.get<Booking[]>('/vendor/bookings'),

  updateBookingStatus: (id: number, status: 'accepted' | 'rejected') =>
    axiosInstance.patch<Booking>(`/vendor/bookings/${id}/status`, { status }),
};
