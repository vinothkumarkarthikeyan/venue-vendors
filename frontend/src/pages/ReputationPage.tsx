import {
  Box,
  Card,
  Flex,
  Heading,
  Link,
  Stack,
  Text,
} from '@chakra-ui/react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { StarRating } from '../components/common/StarRating';
import { useAuth } from '../context/AuthContext';
import { getApplications, getVenues } from '../utils/localStorage';

export function ReputationPage() {
  const { user } = useAuth();

  const apps    = getApplications().filter(a => a.hirerId === user?.id && a.status === 'accepted');
  const venues  = getVenues();
  const entries = apps.map(app => ({ app, venue: venues.find(v => v.id === app.venueId) }));

  if (entries.length === 0) {
    return (
      <PageWrapper centered>
        <Stack textAlign="center" gap={4}>
          <Heading size="md" color="gray.600">No booking history yet</Heading>
          <Text color="gray.500" fontSize="sm">
            Your accepted bookings will appear here.
          </Text>
          <Link href="#venues" color="brand.500" fontWeight="medium" fontSize="sm">
            Browse Venues →
          </Link>
        </Stack>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <Heading size="xl" mb={6}>My Booking History</Heading>
      <Stack gap={4}>
        {entries.map(({ app, venue }) => (
          <Card.Root key={app.id} shadow="md" borderRadius="card">
            <Card.Body p={5}>
              <Flex align="start" gap={4}>
                <Box flex={1}>
                  <Text fontWeight="bold">{venue?.name ?? 'Unknown Venue'}</Text>
                  <Text fontSize="sm" color="gray.500">{venue?.location}</Text>
                  <Text fontSize="sm" mt={1}>{app.eventName}</Text>
                  <Text fontSize="xs" color="gray.400" mt={0.5}>
                    {new Date(app.date).toLocaleDateString('en-AU')}
                  </Text>
                </Box>
                <Box textAlign="right" flexShrink={0}>
                  <StarRating rating={app.rating ?? 0} />
                  <Text fontSize="xs" color="gray.500" mt={0.5}>{app.rating ?? 0}/5 stars</Text>
                </Box>
              </Flex>
            </Card.Body>
          </Card.Root>
        ))}
      </Stack>
    </PageWrapper>
  );
}
