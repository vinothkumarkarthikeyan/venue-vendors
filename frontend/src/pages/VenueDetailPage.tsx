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
      <Box bg="white" p={{ base: 5, md: 8 }} borderRadius="2xl" shadow="apple" mb={8} border="1px solid" borderColor="gray.100">
        <Flex justify="space-between" align="center" mb={8} wrap="wrap" gap={4}>
          <Box>
            <Heading size="md" color="gray.800" fontWeight="bold">Reserve Your Slot</Heading>
            <Text fontSize="sm" color="gray.500" mt={1}>Select a suitable time for your event.</Text>
          </Box>
          <Flex gap={4} wrap="wrap" bg="gray.50" p={2} borderRadius="full" px={5} border="1px solid" borderColor="gray.100">
            <Flex align="center" gap={2}><Box w={2.5} h={2.5} bg="brand.400" borderRadius="full" /><Text fontSize="xs" fontWeight="medium" color="gray.600">Available</Text></Flex>
            <Flex align="center" gap={2}><Box w={2.5} h={2.5} bg="orange.400" borderRadius="full" /><Text fontSize="xs" fontWeight="medium" color="gray.600">Booked</Text></Flex>
            <Flex align="center" gap={2}><Box w={2.5} h={2.5} bg="red.400" borderRadius="full" /><Text fontSize="xs" fontWeight="medium" color="gray.600">Blocked</Text></Flex>
          </Flex>
        </Flex>

        {!hasAnySlots ? (
          <Flex direction="column" align="center" justify="center" py={12} bg="gray.50" borderRadius="xl" border="1px dashed" borderColor="gray.200">
            <Text fontSize="4xl" mb={3}>🗓️</Text>
            <Text fontWeight="medium" color="gray.600">No timeslots available</Text>
            <Text fontSize="sm" color="gray.400" mt={1}>The vendor hasn't set up availability yet.</Text>
          </Flex>
        ) : (
          <Stack gap={6}>
            {DAY_ORDER.map((day) => {
              const slots = byDay[day];
              if (!slots || slots.length === 0) return null;
              return (
                <Box key={day} bg="gray.50" p={5} borderRadius="xl" border="1px solid" borderColor="gray.100" transition="all 0.2s" _hover={{ bg: 'white', shadow: 'sm', borderColor: 'gray.200' }}>
                  <Flex align="center" mb={4}>
                    <Box bg="white" px={4} py={1.5} borderRadius="lg" shadow="sm" border="1px solid" borderColor="gray.200">
                      <Text fontWeight="bold" color="gray.700" fontSize="sm" textTransform="uppercase" letterSpacing="widest">{day}</Text>
                    </Box>
                    <Box flex={1} h="1px" bg="gray.200" ml={4} />
                  </Flex>
                  <SimpleGrid columns={{ base: 2, sm: 3, md: 4, lg: 6 }} gap={4}>
                    {slots.map((slot) => {
                      const isAvailable = !slot.isBlocked && !slot.isBooked;
                      return (
                        <Box key={slot.id} p={3} borderRadius="xl" textAlign="center"
                          position="relative" overflow="hidden"
                          transition="all 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
                          bg={isAvailable ? 'white' : slot.isBooked ? 'orange.50' : 'red.50'}
                          border="1px solid"
                          borderColor={isAvailable ? 'brand.200' : slot.isBooked ? 'orange.200' : 'red.200'}
                          shadow={isAvailable ? 'sm' : 'none'}
                          opacity={isAvailable ? 1 : 0.75}
                          _hover={isAvailable ? { transform: 'translateY(-3px)', shadow: 'md', borderColor: 'brand.400' } : {}}>
                          
                          <Text fontSize="sm" fontWeight="bold" letterSpacing="tight"
                            color={isAvailable ? 'brand.700' : slot.isBooked ? 'orange.700' : 'red.700'}>
                            {slot.startTime} <Text as="span" color="gray.400" fontWeight="normal" mx={0.5}>→</Text> {slot.endTime}
                          </Text>
                          
                          <Box mt={3}>
                            {slot.isBlocked ? (
                              <Flex align="center" justify="center" gap={1.5} py={1}>
                                <Box w={1.5} h={1.5} borderRadius="full" bg="red.500" />
                                <Text fontSize="xs" fontWeight="bold" color="red.600" textTransform="uppercase" letterSpacing="wider">Blocked</Text>
                              </Flex>
                            ) : slot.isBooked ? (
                              <Flex align="center" justify="center" gap={1.5} py={1}>
                                <Box w={1.5} h={1.5} borderRadius="full" bg="orange.500" />
                                <Text fontSize="xs" fontWeight="bold" color="orange.600" textTransform="uppercase" letterSpacing="wider">Booked</Text>
                              </Flex>
                            ) : (
                              <Button size="sm" w="full" bg="brand.50" color="brand.600"
                                _hover={{ bg: 'brand.500', color: 'white', transform: 'scale(1.02)' }}
                                _active={{ transform: 'scale(0.98)' }}
                                transition="all 0.2s"
                                borderRadius="lg" fontWeight="bold"
                                onClick={() => navigate(`/book/${venue.id}/${slot.id}`)}>
                                Reserve
                              </Button>
                            )}
                          </Box>
                        </Box>
                      );
                    })}
                  </SimpleGrid>
                </Box>
              );
            })}
          </Stack>
        )}
      </Box>
    </Box>
  );
}
