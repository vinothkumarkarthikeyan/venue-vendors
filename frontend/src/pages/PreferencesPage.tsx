import {
  Box,
  Button,
  Card,
  Flex,
  Heading,
  Link,
  Stack,
  Text,
} from '@chakra-ui/react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useAuth } from '../context/AuthContext';
import { useShortlist } from '../hooks/useShortlist';
import { Venue } from '../types';
import { getVenues } from '../utils/localStorage';

export function PreferencesPage() {
  const { user } = useAuth();
  const shortlist = useShortlist(user?.id || '');
  const allVenues = getVenues();
  const items = shortlist.ids
    .map(id => allVenues.find(v => v.id === id))
    .filter((v): v is Venue => v !== undefined);

  if (items.length === 0) {
    return (
      <PageWrapper centered>
        <Stack textAlign="center" gap={4}>
          <Heading size="md" color="gray.600">Your shortlist is empty</Heading>
          <Text color="gray.500" fontSize="sm">
            Add venues from the browse page to rank your preferences.
          </Text>
          <Link href="#venues" color="brand.500" fontWeight="medium" fontSize="sm">
            Browse Venues →
          </Link>
        </Stack>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper maxW="800px">
      <Heading size="xl" mb={2}>My Shortlist</Heading>
      <Text color="gray.500" fontSize="sm" mb={6}>
        Use the arrows to rank venues. Rank 1 is your top choice when applying.
      </Text>

      <Stack gap={3}>
        {items.map((venue, i) => (
          <Card.Root key={venue.id} shadow="md" borderRadius="card">
            <Card.Body p={4}>
              <Flex align="center" gap={4}>
                <Flex
                  w="36px"
                  h="36px"
                  borderRadius="full"
                  bg="brand.500"
                  color="white"
                  align="center"
                  justify="center"
                  fontWeight="bold"
                  fontSize="lg"
                  flexShrink={0}
                >
                  {i + 1}
                </Flex>

                <Box flex={1} minW={0}>
                  <Text fontWeight="semibold" truncate>{venue.name}</Text>
                  <Text fontSize="sm" color="gray.500">
                    {venue.location} · {venue.capacity} guests · ${venue.pricePerHour}/hr
                  </Text>
                </Box>

                <Flex gap={2} align="center" flexShrink={0}>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={i === 0}
                    onClick={() => shortlist.moveUp(i)}
                    aria-label="Move up"
                  >
                    ↑
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={i === items.length - 1}
                    onClick={() => shortlist.moveDown(i)}
                    aria-label="Move down"
                  >
                    ↓
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    color="red.500"
                    _hover={{ bg: 'red.50' }}
                    onClick={() => shortlist.remove(venue.id)}
                  >
                    Remove
                  </Button>
                  <Button
                    size="sm"
                    bg="brand.500"
                    color="white"
                    _hover={{ bg: 'brand.600' }}
                    onClick={() => { window.location.hash = `#apply?venueId=${venue.id}`; }}
                  >
                    Apply
                  </Button>
                </Flex>
              </Flex>
            </Card.Body>
          </Card.Root>
        ))}
      </Stack>
    </PageWrapper>
  );
}
