import { Box, Button, Flex, Heading, SimpleGrid, Spinner, Stack, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { venueApi } from '../api/venueApi';
import { Timeslot, Venue } from '../types';

const DAY_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const PRESET_KEYWORDS = ['tennis', 'dinner', 'classical music', 'rock concert', 'birthday', 'wedding'];

interface SuitabilityResult {
  suitable: boolean;
  matchedKeywords: string[];
  unmatchedKeywords: string[];
}

export function VenueDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [venue, setVenue] = useState<Venue | null>(null);
  const [timeslots, setTimeslots] = useState<Timeslot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedKws, setSelectedKws] = useState<string[]>([]);
  const [suitability, setSuitability] = useState<SuitabilityResult | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!id) return;
    const venueId = parseInt(id);
    Promise.all([venueApi.getVenueById(venueId), venueApi.getVenueTimeslots(venueId)])
      .then(([vRes, tRes]) => { setVenue(vRes.data); setTimeslots(tRes.data); })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id]);

  const toggleKw = (kw: string) =>
    setSelectedKws((prev) => prev.includes(kw) ? prev.filter((k) => k !== kw) : [...prev, kw]);

  const handleCheckSuitability = async () => {
    if (!venue || selectedKws.length === 0) return;
    setChecking(true);
    try {
      const res = await venueApi.checkSuitability(venue.id, selectedKws.join(','));
      setSuitability(res.data);
    } finally { setChecking(false); }
  };

  if (loading) return <Flex justify="center" py={20}><Spinner size="xl" color="brand.500" /></Flex>;
  if (error)   return (
    <Flex direction="column" align="center" py={20} gap={4}>
      <Text color="red.500" fontWeight="medium">Failed to load venue details.</Text>
      <Button size="sm" onClick={() => navigate('/venues')} variant="outline">Back to Venues</Button>
    </Flex>
  );
  if (!venue)  return <Flex justify="center" py={20}><Text color="red.500">Venue not found.</Text></Flex>;

  const byDay = DAY_ORDER.reduce<Record<string, Timeslot[]>>((acc, day) => {
    acc[day] = timeslots.filter((t) => t.dayOfWeek === day);
    return acc;
  }, {});

  const hasAnySlots = DAY_ORDER.some((d) => byDay[d]?.length > 0);

  return (
    <Box px={{ base: 4, md: 8 }} py={8} maxW="960px" mx="auto">
      <Button variant="ghost" size="sm" mb={4} onClick={() => navigate('/venues')} color="brand.500">
        Back to Venues
      </Button>

      {venue.imageUrl && (
        <Box borderRadius="xl" overflow="hidden" mb={6} h="280px">
          <img src={venue.imageUrl} alt={venue.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </Box>
      )}

      <Flex justify="space-between" align="flex-start" wrap="wrap" gap={4} mb={4}>
        <Box>
          <Heading size="xl" color="gray.900" mb={1}>{venue.name}</Heading>
          <Text color="gray.500" mb={1}>{venue.address}</Text>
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

      {/* Suitability Check */}
      <Box bg="white" p={6} borderRadius="xl" shadow="apple" mb={8}>
        <Heading size="sm" color="gray.800" mb={3}>Check Suitability</Heading>
        <Text fontSize="sm" color="gray.500" mb={4}>Select keywords to check if this venue suits your event</Text>
        <Flex gap={2} wrap="wrap" mb={4}>
          {PRESET_KEYWORDS.map((kw) => (
            <Box key={kw} px={3} py={1} borderRadius="full" fontSize="sm" fontWeight="medium"
              cursor="pointer" userSelect="none" transition="all 0.15s"
              bg={selectedKws.includes(kw) ? 'brand.500' : 'gray.100'}
              color={selectedKws.includes(kw) ? 'white' : 'gray.600'}
              onClick={() => { toggleKw(kw); setSuitability(null); }}>
              {kw}
            </Box>
          ))}
        </Flex>
        <Button size="sm" bg="brand.500" color="white" _hover={{ bg: 'brand.600' }}
          onClick={handleCheckSuitability} loading={checking} disabled={selectedKws.length === 0}>
          Check Suitability
        </Button>
        {suitability && (
          <Box mt={4} p={4} borderRadius="lg"
            bg={suitability.suitable ? 'green.50' : 'red.50'}
            border="1px solid" borderColor={suitability.suitable ? 'green.200' : 'red.200'}>
            <Text fontWeight="semibold" mb={2} color={suitability.suitable ? 'green.700' : 'red.600'}>
              {suitability.suitable ? '✓ Suitable for your event' : '✗ May not be suitable'}
            </Text>
            <Stack gap={1}>
              {suitability.matchedKeywords.map((kw) => (
                <Text key={kw} fontSize="sm" color="green.700">✓ {kw}</Text>
              ))}
              {suitability.unmatchedKeywords.map((kw) => (
                <Text key={kw} fontSize="sm" color="red.500">✗ {kw}</Text>
              ))}
            </Stack>
          </Box>
        )}
      </Box>

      {/* Timeslot grid */}
      <Flex justify="space-between" align="center" mb={4} wrap="wrap" gap={3}>
        <Heading size="md" color="gray.800">Available Timeslots</Heading>
        <Flex gap={4} wrap="wrap">
          <Flex align="center" gap={1.5}><Box w={3} h={3} bg="green.300" borderRadius="sm" /><Text fontSize="xs" color="gray.500">Available</Text></Flex>
          <Flex align="center" gap={1.5}><Box w={3} h={3} bg="orange.300" borderRadius="sm" /><Text fontSize="xs" color="gray.500">Booked</Text></Flex>
          <Flex align="center" gap={1.5}><Box w={3} h={3} bg="red.300" borderRadius="sm" /><Text fontSize="xs" color="gray.500">Blocked</Text></Flex>
        </Flex>
      </Flex>

      {!hasAnySlots ? (
        <Box bg="white" p={8} borderRadius="xl" shadow="apple" textAlign="center">
          <Text fontSize="xl" mb={2}>🗓️</Text>
          <Text color="gray.500">No timeslots available for this venue yet.</Text>
        </Box>
      ) : (
        <Stack gap={4}>
          {DAY_ORDER.map((day) => {
            const slots = byDay[day];
            if (!slots || slots.length === 0) return null;
            return (
              <Box key={day}>
                <Text fontWeight="semibold" color="gray.700" mb={2}>{day}</Text>
                <SimpleGrid columns={{ base: 2, sm: 3, md: 6 }} gap={2}>
                  {slots.map((slot) => (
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
                        <Button size="xs" mt={1} bg="green.500" color="white" _hover={{ bg: 'green.600' }}
                          onClick={() => navigate(`/book/${venue.id}/${slot.id}`)}>
                          Book
                        </Button>
                      )}
                    </Box>
                  ))}
                </SimpleGrid>
              </Box>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
