import {
  Box,
  Card,
  Flex,
  Heading,
  Input,
  SimpleGrid,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useState } from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { VenueCard } from '../components/common/VenueCard';
import { useAuth } from '../context/AuthContext';
import { useShortlist } from '../hooks/useShortlist';
import { useVenueFilter } from '../hooks/useVenueFilter';
import { getVenues } from '../utils/localStorage';
import { toaster } from '../utils/toaster';

export function VenuesPage() {
  const { user } = useAuth();
  const [venues] = useState(() => getVenues().filter(v => v.isAvailable));
  const filter   = useVenueFilter(venues);
  const shortlist = useShortlist(user?.id || '');

  function handleToggle(venueId: string) {
    const wasShortlisted = shortlist.ids.includes(venueId);
    shortlist.toggle(venueId);
    toaster.create({
      type: 'success',
      title: wasShortlisted ? 'Removed from shortlist' : 'Added to shortlist',
    });
  }

  return (
    <PageWrapper>
      <Heading size="xl" mb={6}>Browse Venues</Heading>

      <Card.Root shadow="sm" borderRadius="card" mb={6}>
        <Card.Body p={4}>
          <Stack gap={4}>
            <Input
              placeholder="Search by name or location"
              value={filter.search}
              onChange={e => filter.setSearch(e.target.value)}
            />
            <Input
              type="number"
              placeholder="Minimum capacity (guests)"
              value={filter.minCapacity}
              onChange={e => filter.setMinCapacity(e.target.value)}
              min={1}
            />
            <Flex wrap="wrap" gap={2}>
              {filter.allTags.map(tag => (
                <Box
                  key={tag}
                  as="button"
                  px={3}
                  py={1}
                  borderRadius="full"
                  fontSize="sm"
                  fontWeight="medium"
                  cursor="pointer"
                  transition="all 0.15s"
                  bg={filter.tags.includes(tag) ? 'brand.500' : 'gray.100'}
                  color={filter.tags.includes(tag) ? 'white' : 'gray.700'}
                  onClick={() => filter.toggleTag(tag)}
                >
                  {tag}
                </Box>
              ))}
            </Flex>
          </Stack>
        </Card.Body>
      </Card.Root>

      <Text color="gray.500" fontSize="sm" mb={4}>
        {filter.filtered.length} venues found
      </Text>

      {filter.filtered.length === 0 ? (
        <Box textAlign="center" py={16}>
          <Text color="gray.400" fontSize="lg">No venues match your filters.</Text>
        </Box>
      ) : (
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
          {filter.filtered.map(v => (
            <VenueCard
              key={v.id}
              venue={v}
              isShortlisted={shortlist.ids.includes(v.id)}
              onToggleShortlist={handleToggle}
            />
          ))}
        </SimpleGrid>
      )}
    </PageWrapper>
  );
}
