import { Box, Button, Flex, Heading, Spinner, Stack, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingApi } from '../api/bookingApi';
import { Booking } from '../types';

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  pending:  { bg: 'orange.50', color: 'orange.600' },
  accepted: { bg: 'green.50',  color: 'green.600'  },
  rejected: { bg: 'red.50',    color: 'red.600'    },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-AU', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    bookingApi.getMyBookings()
      .then((res) => setBookings(res.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Box px={{ base: 4, md: 8 }} py={8} maxW="900px" mx="auto">
      <Heading size="lg" mb={6} color="gray.800">My Bookings</Heading>

      {loading ? (
        <Flex justify="center" py={20}><Spinner size="xl" color="brand.500" /></Flex>
      ) : error ? (
        <Box bg="white" p={10} borderRadius="xl" shadow="apple" textAlign="center">
          <Text color="red.500" fontWeight="medium" mb={3}>Failed to load bookings.</Text>
          <Button size="sm" onClick={() => window.location.reload()} variant="outline">Retry</Button>
        </Box>
      ) : bookings.length === 0 ? (
        <Box bg="white" p={10} borderRadius="xl" shadow="apple" textAlign="center">
          <Text fontSize="2xl" mb={3}>📅</Text>
          <Text fontWeight="semibold" color="gray.700" mb={1}>No bookings yet</Text>
          <Text fontSize="sm" color="gray.500" mb={4}>Browse venues and book a timeslot to get started.</Text>
          <Link to="/venues" style={{ color: '#007AFF', fontSize: 14, fontWeight: 500 }}>Browse Venues →</Link>
        </Box>
      ) : (
        <Stack gap={3}>
          {bookings.map((b) => {
            const sc = STATUS_COLORS[b.status] || STATUS_COLORS.pending;
            return (
              <Box key={b.id} bg="white" p={5} borderRadius="xl" shadow="apple">
                <Flex justify="space-between" align="flex-start" wrap="wrap" gap={3}>
                  <Box>
                    <Text fontWeight="semibold" color="gray.800" mb={0.5}>
                      {b.venue?.name || `Venue #${b.venueId}`}
                    </Text>
                    <Text fontSize="sm" color="gray.500">
                      {b.timeslot
                        ? `${b.timeslot.dayOfWeek} · ${b.timeslot.startTime} – ${b.timeslot.endTime}`
                        : `Timeslot #${b.timeslotId}`}
                    </Text>
                    <Text fontSize="xs" color="gray.400" mt={1}>Booked on {formatDate(b.createdAt)}</Text>
                  </Box>
                  <Box px={3} py={1} bg={sc.bg} color={sc.color}
                    fontSize="sm" fontWeight="medium" borderRadius="full" textTransform="capitalize">
                    {b.status}
                  </Box>
                </Flex>
              </Box>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
