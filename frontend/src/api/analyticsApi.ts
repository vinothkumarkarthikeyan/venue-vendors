import axiosInstance from './axiosInstance';

export interface HirerTally       { hirerName: string; bookingCount: number; }
export interface VenueHirerTally  { venueName: string; hirers: HirerTally[]; }
export interface UtilizationPoint { date: string; count: number; }
export type     RangeOption       = 'week' | 'month' | 'lastMonth' | 'all';

export const analyticsApi = {
  getHirerTallies: () =>
    axiosInstance.get<{ venues: VenueHirerTally[] }>('/vendor/analytics/hirer-tallies'),

  getCombinedTallies: () =>
    axiosInstance.get<{ data: Record<string, any>[]; venueNames: string[] }>(
      '/vendor/analytics/combined-tallies'
    ),

  getUtilization: (range: RangeOption) =>
    axiosInstance.get<UtilizationPoint[]>('/vendor/analytics/utilization', { params: { range } }),
};
