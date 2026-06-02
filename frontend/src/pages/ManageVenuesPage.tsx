import { Box, Flex, Heading, SimpleGrid, Spinner, Stack, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { venueApi } from '../api/venueApi';
import { Venue } from '../types';

interface VendorVenueCardProps {
  venue: Venue & { timeslots?: { id: number }[] };
}

function VendorVenueCard({ venue }: VendorVenueCardProps) {
  const navigate = useNavigate();
  const timeslotCount = venue.timeslots?.length ?? 0;

  return (
    <Box bg="white" borderRadius="xl" shadow="apple" overflow="hidden"
      transition="all 0.2s" _hover={{ shadow: 'appleHov', transform: 'translateY(-2px)' }}>
      {venue.imageUrl && (
        <Box h="160px" overflow="hidden">
          <img src={venue.imageUrl} alt={venue.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </Box>
      )}
      <Box p={5}>
        <Stack gap={2}>
          <Heading size="sm" color="gray.800">{venue.name}</Heading>
          <Text fontSize="sm" color="gray.500">{venue.address}</Text>
          <Flex gap={4}>
            <Text fontSize="sm" color="gray.600">
              <Box as="span" fontWeight="medium">{venue.capacity}</Box> guests max
            </Text>
            <Text fontSize="sm" color="gray.600">
              <Box as="span" fontWeight="medium">{timeslotCount}</Box> timeslots
            </Text>
          </Flex>
          <Flex gap={1} wrap="wrap">
            {venue.keywords.map((kw) => (
              <Box key={kw} px={2} py={0.5} bg="brand.50" color="brand.700"
                fontSize="xs" fontWeight="medium" borderRadius="full">{kw}</Box>
            ))}
          </Flex>
          <Box
            as="button"
            mt={2}
            w="full"
            py={2}
            px={4}
            bg="brand.500"
            color="white"
            borderRadius="md"
            fontSize="sm"
            fontWeight="semibold"
            cursor="pointer"
            _hover={{ bg: 'brand.600' }}
            onClick={() => navigate(`/vendor/venues/${venue.id}/timeslots`)}
          >
            Manage Timeslots
          </Box>
        </Stack>
      </Box>
    </Box>
  );
}

export function ManageVenuesPage() {
  const [venues, setVenues] = useState<(Venue & { timeslots?: { id: number }[] })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    venueApi.getMyVenues().then((res) => setVenues(res.data)).finally(() => setLoading(false));
  }, []);

  return (
    <Box px={{ base: 4, md: 8 }} py={8} maxW="960px" mx="auto">
      <Flex justify="space-between" align="center" mb={6}>
        <Box>
          <Heading size="lg" color="gray.800">My Venues</Heading>
          <Text color="gray.500" mt={0.5}>{venues.length} venue{venues.length !== 1 ? 's' : ''}</Text>
        </Box>
      </Flex>

      {loading ? (
        <Flex justify="center" py={20}><Spinner size="xl" color="brand.500" /></Flex>
      ) : venues.length === 0 ? (
        <Box bg="white" p={10} borderRadius="xl" shadow="apple" textAlign="center">
          <Text fontSize="2xl" mb={3}>🏛️</Text>
          <Text fontWeight="semibold" color="gray.700" mb={1}>No venues yet</Text>
          <Text fontSize="sm" color="gray.500">Your venues will appear here once assigned.</Text>
        </Box>
      ) : (
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap={6}>
          {venues.map((v) => <VendorVenueCard key={v.id} venue={v} />)}
        </SimpleGrid>
      )}
    </Box>
  );
}
