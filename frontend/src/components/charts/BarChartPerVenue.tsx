/*
 * ARCHITECTURAL NOTE — Container/Presenter Pattern (PG DI requirement):
 * This is a pure presentational component. It receives prepared data via props
 * and renders a Recharts chart. It has NO data-fetching, NO useEffect, NO API calls,
 * and NO business logic. All data transformation and API calls live in VendorAnalyticsPage.tsx.
 * This isolates visual representation from structural and functional logic, making each
 * chart independently testable and reusable with any data source without modification.
 */
import { Box, Text } from '@chakra-ui/react';
import {
  Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

export interface HirerTallyEntry { hirerName: string; bookingCount: number; }
export interface VenueTallyEntry  { venueName: string; hirers: HirerTallyEntry[]; }

interface Props { venues: VenueTallyEntry[]; }

export function BarChartPerVenue({ venues }: Props) {
  if (venues.length === 0)
    return <Text color="gray.400" textAlign="center" py={8}>No accepted bookings yet.</Text>;

  return (
    <Box>
      {venues.map((venue) => (
        <Box key={venue.venueName} mb={8}>
          <Text fontWeight="semibold" color="gray.700" mb={3} fontSize="sm">{venue.venueName}</Text>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={venue.hirers} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
              <XAxis dataKey="hirerName" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="bookingCount" name="Bookings" fill="#007AFF" radius={[4, 4, 0, 0]} animationDuration={800} />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      ))}
    </Box>
  );
}
