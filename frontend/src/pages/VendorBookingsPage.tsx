import { Box, Button, Flex, Heading, Spinner, Stack, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { bookingApi } from '../api/bookingApi';
import { Booking } from '../types';

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  pending:  { bg: 'orange.50', color: 'orange.600' },
  accepted: { bg: 'green.50',  color: 'green.600'  },
  rejected: { bg: 'red.50',    color: 'red.600'    },
};

function StarRating({ value }: { value: number }) {
  const full  = Math.floor(value);
  const half  = value - full >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return (
    <Flex align="center" gap={0.5}>
      {Array.from({ length: full  }).map((_, i) => <Text key={`f${i}`} color="yellow.400" fontSize="sm">★</Text>)}
      {half && <Text color="yellow.400" fontSize="sm">½</Text>}
      {Array.from({ length: empty }).map((_, i) => <Text key={`e${i}`} color="gray.300" fontSize="sm">★</Text>)}
      <Text fontSize="xs" color="gray.500" ml={1}>{value.toFixed(1)}</Text>
    </Flex>
  );
}

function ComplianceBar({ value }: { value: number }) {
  const pct   = Math.min(100, Math.max(0, value));
  const color = pct >= 75 ? '#38A169' : pct >= 50 ? '#D69E2E' : '#E53E3E';
  return (
    <Flex align="center" gap={2}>
      <Box flex={1} h="6px" bg="gray.100" borderRadius="full" overflow="hidden" minW="60px">
        <Box h="full" borderRadius="full" style={{ width: `${pct}%`, background: color }} />
      </Box>
      <Text fontSize="xs" color="gray.500" minW="32px">{pct.toFixed(0)}%</Text>
    </Flex>
  );
}

export function VendorBookingsPage() {
  const [bookings, setBookings]   = useState<Booking[]>([]);
  const [loading, setLoading]     = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState('');

  const load = () =>
    bookingApi.getVendorBookings().then((r) => setBookings(r.data)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleStatus = async (id: number, status: 'accepted' | 'rejected') => {
    setUpdatingId(id);
    setActionError('');
    try {
      await bookingApi.updateBookingStatus(id, status);
      await load();
    } catch (err: any) {
      setActionError(err.response?.data?.error || `Failed to ${status} booking. Please try again.`);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <Box px={{ base: 4, md: 8 }} py={8} maxW="1000px" mx="auto">
      <Heading size="lg" color="gray.800" mb={1}>Bookings</Heading>
      <Text color="gray.500" mb={actionError ? 3 : 6}>
        {bookings.length} booking{bookings.length !== 1 ? 's' : ''} across all your venues
      </Text>

      {actionError && (
        <Box bg="red.50" border="1px solid" borderColor="red.300" p={3} borderRadius="md" mb={4}>
          <Text fontSize="sm" color="red.600">{actionError}</Text>
        </Box>
      )}

      {loading ? (
        <Flex justify="center" py={20}><Spinner size="xl" color="brand.500" /></Flex>
      ) : bookings.length === 0 ? (
        <Box bg="white" p={10} borderRadius="xl" shadow="apple" textAlign="center">
          <Text fontSize="2xl" mb={3}>📋</Text>
          <Text fontWeight="semibold" color="gray.700" mb={1}>No bookings yet</Text>
          <Text fontSize="sm" color="gray.500">Bookings from hirers will appear here.</Text>
        </Box>
      ) : (
        <Stack gap={3}>
          {bookings.map((b) => {
            const sc      = STATUS_STYLE[b.status] || STATUS_STYLE.pending;
            const profile = b.hirer?.hirerProfile;
            return (
              <Box key={b.id} bg="white" p={5} borderRadius="xl" shadow="apple">
                <Flex justify="space-between" align="flex-start" wrap="wrap" gap={4}>
                  <Box flex={1} minW="200px">
                    <Flex align="center" gap={2} mb={1}>
                      {b.hirer?.avatarUrl ? (
                        <Box w="32px" h="32px" borderRadius="full" overflow="hidden" flexShrink={0}>
                          <img src={b.hirer.avatarUrl} alt={b.hirer.username}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </Box>
                      ) : (
                        <Flex w="32px" h="32px" borderRadius="full" bg="brand.100"
                          align="center" justify="center" flexShrink={0}>
                          <Text fontSize="sm" color="brand.600" fontWeight="bold">
                            {b.hirer?.username?.charAt(0).toUpperCase() ?? '?'}
                          </Text>
                        </Flex>
                      )}
                      <Text fontWeight="semibold" color="gray.800">{b.hirer?.username ?? '—'}</Text>
                    </Flex>
                    {profile !== undefined && (
                      <Box mb={1}><StarRating value={profile?.starsReceived ?? 0} /></Box>
                    )}
                    {profile !== undefined && (
                      <Box mb={2} maxW="160px">
                        <Text fontSize="xs" color="gray.400" mb={0.5}>Compliance</Text>
                        <ComplianceBar value={profile?.complianceScore ?? 0} />
                      </Box>
                    )}
                    <Text fontSize="sm" color="gray.600" fontWeight="medium">
                      {b.venue?.name ?? `Venue #${b.venueId}`}
                    </Text>
                    {b.timeslot && (
                      <Text fontSize="sm" color="gray.500">
                        {b.timeslot.dayOfWeek} · {b.timeslot.startTime} – {b.timeslot.endTime}
                      </Text>
                    )}
                  </Box>
                  <Flex direction="column" align="flex-end" gap={2}>
                    <Box px={3} py={1} bg={sc.bg} color={sc.color}
                      fontSize="sm" fontWeight="medium" borderRadius="full" textTransform="capitalize">
                      {b.status}
                    </Box>
                    {b.status === 'pending' && (
                      <Flex gap={2}>
                        <Button size="sm" bg="green.500" color="white" _hover={{ bg: 'green.600' }}
                          loading={updatingId === b.id}
                          onClick={() => handleStatus(b.id, 'accepted')}>Accept</Button>
                        <Button size="sm" bg="red.500" color="white" _hover={{ bg: 'red.600' }}
                          loading={updatingId === b.id}
                          onClick={() => handleStatus(b.id, 'rejected')}>Reject</Button>
                      </Flex>
                    )}
                  </Flex>
                </Flex>
              </Box>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
