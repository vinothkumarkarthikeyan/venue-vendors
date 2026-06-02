import { Box, Button, Flex, Heading, SimpleGrid, Spinner, Stack, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { venueApi } from '../api/venueApi';
import { Timeslot, Venue } from '../types';

const DAY_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function VenueDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [venue, setVenue] = useState<Venue | null>(null);
  const [timeslots, setTimeslots] = useState<Timeslot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const venueId = parseInt(id);
    Promise.all([
      venueApi.getVenueById(venueId),
      venueApi.getVenueTimeslots(venueId),
    ]).then(([vRes, tRes]) => {
      setVenue(vRes.data);
      setTimeslots(tRes.data);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Flex justify="center" py={20}><Spinner size="xl" color="brand.500" /></Flex>;
  if (!venue) return <Flex justify="center" py={20}><Text color="red.500">Venue not found.</Text></Flex>;

  const byDay = DAY_ORDER.reduce<Record<string, Timeslot[]>>((acc, day) => {
    acc[day] = timeslots.filter((t) => t.dayOfWeek === day);
    return acc;
  }, {});

  return (
    <Box px={{ base: 4, md: 8 }} py={8} maxW="960px" mx="auto">
      <Button variant="ghost" size="sm" mb={4} onClick={() => navigate('/venues')} color="brand.500">
        ← Back to Venues
      </Button>

      {/* Venue image */}
      {venue.imageUrl && (
        <Box borderRadius="xl" overflow="hidden" mb={6} h="280px">
          <img src={venue.imageUrl} alt={venue.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </Box>
      )}

      {/* Venue info */}
      <Flex justify="space-between" align="flex-start" wrap="wrap" gap={4} mb={6}>
        <Box>
          <Heading size="xl" color="gray.900" mb={1}>{venue.name}</Heading>
          <Text color="gray.500" mb={2}>{venue.address}</Text>
          <Text fontSize="sm" color="gray.600">Up to {venue.capacity} guests</Text>
        </Box>
        <Flex gap={2} wrap="wrap">
          {venue.keywords.map((kw) => (
            <Box key={kw} px={3} py={1} bg="brand.50" color="brand.700"
              fontSize="sm" fontWeight="medium" borderRadius="full">{kw}</Box>
          ))}
        </Flex>
      </Flex>

      <Text color="gray.600" mb={8} lineHeight="1.7">{venue.description}</Text>

      {/* Timeslot grid */}
      <Heading size="md" mb={4} color="gray.800">Available Timeslots</Heading>
      <Stack gap={4}>
        {DAY_ORDER.map((day) => {
          const slots = byDay[day];
          if (!slots || slots.length === 0) return null;
          return (
            <Box key={day}>
              <Text fontWeight="semibold" color="gray.700" mb={2}>{day}</Text>
              <SimpleGrid columns={{ base: 2, sm: 3, md: 6 }} gap={2}>
                {slots.map((slot) => {
                  const isUnavailable = slot.isBlocked || slot.isBooked;
                  return (
                    <Box key={slot.id} p={3} borderRadius="lg" textAlign="center"
                      bg={slot.isBlocked ? 'red.50' : slot.isBooked ? 'orange.50' : 'green.50'}
                      border="1px solid"
                      borderColor={slot.isBlocked ? 'red.200' : slot.isBooked ? 'orange.200' : 'green.200'}>
                      <Text fontSize="xs" fontWeight="medium"
                        color={slot.isBlocked ? 'red.600' : slot.isBooked ? 'orange.600' : 'green.700'}>
                        {slot.startTime}–{slot.endTime}
                      </Text>
                      {slot.isBlocked ? (
                        <Text fontSize="xs" color="red.500" mt={1}>Blocked</Text>
                      ) : slot.isBooked ? (
                        <Text fontSize="xs" color="orange.500" mt={1}>Booked</Text>
                      ) : (
                        <Button size="xs" mt={1} bg="green.500" color="white"
                          _hover={{ bg: 'green.600' }}
                          onClick={() => navigate(`/book/${venue.id}/${slot.id}`)}>
                          Book
                        </Button>
                      )}
                    </Box>
                  );
                })}
              </SimpleGrid>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
