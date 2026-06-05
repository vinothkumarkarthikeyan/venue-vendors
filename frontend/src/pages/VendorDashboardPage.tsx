import { Box, Button, Flex, Heading, SimpleGrid, Spinner, Stack, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDiscountSubscription } from '../hooks/useDiscountSubscription';
import { bookingApi } from '../api/bookingApi';
import { venueApi } from '../api/venueApi';
import { useAuth } from '../context/AuthContext';
import { Booking, Venue } from '../types';

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <Box bg="white" p={6} borderRadius="xl" shadow="apple" borderTopWidth="3px" borderColor={accent}>
      <Text fontSize="3xl" fontWeight="bold" color="gray.800" lineHeight="1">{value}</Text>
      <Text fontSize="sm" color="gray.500" mt={1}>{label}</Text>
    </Box>
  );
}

function NavCard({ to, icon, label, description }: { to: string; icon: string; label: string; description: string }) {
  return (
    <Link to={to} style={{ textDecoration: 'none' }}>
      <Box bg="white" p={5} borderRadius="xl" shadow="apple" cursor="pointer"
        transition="all 0.2s" _hover={{ shadow: 'appleHov', transform: 'translateY(-2px)' } as any}>
        <Text fontSize="2xl" mb={2}>{icon}</Text>
        <Text fontWeight="semibold" color="gray.800" mb={0.5}>{label}</Text>
        <Text fontSize="sm" color="gray.500">{description}</Text>
      </Box>
    </Link>
  );
}

export function VendorDashboardPage() {
  const discount = useDiscountSubscription();
  const { user } = useAuth();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([venueApi.getMyVenues(), bookingApi.getVendorBookings()])
      .then(([vRes, bRes]) => { setVenues(vRes.data); setBookings(bRes.data); })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;

  return (
    <Box px={{ base: 4, md: 8 }} py={8} maxW="960px" mx="auto">
      {discount && (
        <Box bg="red.50" border="1px solid" borderColor="red.400" p={4} mb={4} borderRadius="lg">
          <Text fontWeight="bold" color="red.600">
            ⚠️ Flash Sale: <strong>{discount.venueName}</strong> is now {discount.discountPercent}% OFF!
          </Text>
        </Box>
      )}
      <Box mb={8}>
        <Heading size="lg" color="gray.800">Vendor Dashboard</Heading>
        <Text color="gray.500" mt={1}>Welcome back, {user?.username}</Text>
      </Box>

      {loading ? (
        <Flex justify="center" py={20}><Spinner size="xl" color="brand.500" /></Flex>
      ) : error ? (
        <Flex direction="column" align="center" py={16} gap={4}>
          <Text color="red.500" fontWeight="medium">Failed to load dashboard data.</Text>
          <Button size="sm" onClick={() => window.location.reload()} variant="outline">Retry</Button>
        </Flex>
      ) : (
        <Stack gap={8}>
          <SimpleGrid columns={{ base: 1, sm: 3 }} gap={4}>
            <StatCard label="My Venues"      value={venues.length}   accent="brand.500"  />
            <StatCard label="Total Bookings" value={bookings.length} accent="purple.400" />
            <StatCard label="Pending"        value={pendingCount}    accent="orange.400" />
          </SimpleGrid>
          {venues.length === 0 && (
            <Box bg="blue.50" border="1px solid" borderColor="blue.200" p={4} borderRadius="lg">
              <Text fontSize="sm" color="blue.700" fontWeight="medium">
                👋 Welcome! You don't have any venues yet. Go to <strong>My Venues</strong> to add your first listing.
              </Text>
            </Box>
          )}

          <Box>
            <Text fontWeight="semibold" color="gray.600" fontSize="sm"
              textTransform="uppercase" letterSpacing="wide" mb={3}>Manage</Text>
            <SimpleGrid columns={{ base: 1, sm: 3 }} gap={4}>
              <NavCard to="/vendor/venues"    icon="🏛️" label="My Venues"
                description="View and manage your venue listings" />
              <NavCard to="/vendor/bookings"  icon="📋" label="Bookings"
                description="Review and respond to booking requests" />
              <NavCard to="/vendor/analytics" icon="📊" label="Analytics"
                description="Charts and insights for your venues" />
            </SimpleGrid>
          </Box>
        </Stack>
      )}
    </Box>
  );
}
