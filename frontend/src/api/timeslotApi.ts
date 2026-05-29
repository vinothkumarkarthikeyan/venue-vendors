import axiosInstance from './axiosInstance';
import { Timeslot } from '../types';

export const timeslotApi = {
  createTimeslot: (venueId: number, data: { dayOfWeek: string; startTime: string; endTime: string }) =>
    axiosInstance.post<Timeslot>(`/vendor/venues/${venueId}/timeslots`, data),

  blockTimeslot: (id: number) =>
    axiosInstance.patch<Timeslot>(`/vendor/timeslots/${id}/block`),

  unblockTimeslot: (id: number) =>
    axiosInstance.patch<Timeslot>(`/vendor/timeslots/${id}/unblock`),
};
