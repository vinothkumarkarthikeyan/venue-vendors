import { Box, Flex, Heading, SimpleGrid, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { venueApi } from '../api/venueApi';
import { VenueCard } from '../components/common/VenueCard';
import { useAuth } from '../context/AuthContext';
import { Venue } from '../types';

export function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [featuredVenues, setFeaturedVenues] = useState<Venue[]>([]);

  useEffect(() => {
    venueApi.getVenues({ featured: true })
      .then((res) => setFeaturedVenues(res.data.slice(0, 3)))
      .catch(() => {});
  }, []);

  return (
    <Flex direction="column" align="center" justify="center" textAlign="center"
      px={8} py={{ base: 20, md: 32 }} gap={8}>

      {/* Hero */}
      <Box maxW="3xl">
        <Heading as="h1" fontSize={{ base: '4xl', md: '6xl' }} fontWeight="bold"
          lineHeight="1.1" color="gray.900" mb={6} letterSpacing="tight">
          Find the Perfect Venue in Melbourne
        </Heading>
        <Text fontSize={{ base: 'lg', md: 'xl' }} color="gray.500" mb={10}>
          Venue Vendors connects event organisers with unique spaces across the city.
          Browse, book, and manage your events — all in one place.
        </Text>
        <Flex gap={4} justify="center" wrap="wrap">
          {user ? (
            <Link to={user.role === 'vendor' ? '/vendor/dashboard' : '/venues'}
              style={{ padding: '12px 32px', fontSize: '16px', fontWeight: 600,
                background: '#007AFF', color: 'white', borderRadius: '8px', textDecoration: 'none' }}>
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/sign-up"
                style={{ padding: '12px 32px', fontSize: '16px', fontWeight: 600,
                  background: '#007AFF', color: 'white', borderRadius: '8px', textDecoration: 'none' }}>
                Get Started
              </Link>
              <Link to="/sign-in"
                style={{ padding: '12px 32px', fontSize: '16px', fontWeight: 600,
                  border: '1px solid #D1D5DB', borderRadius: '8px', color: '#374151', textDecoration: 'none' }}>
                Sign In
              </Link>
            </>
          )}
        </Flex>
      </Box>

      {/* Featured Venues */}
      {featuredVenues.length > 0 && (
        <Box maxW="1100px" w="full" mt={{ base: 8, md: 12 }}>
          <Heading size="lg" mb={2} color="gray.700">Featured Venues</Heading>
          <Text color="gray.500" mb={6}>Hand-picked spaces for your next event</Text>
          <SimpleGrid columns={{ base: 1, sm: 2, md: 3 }} gap={6}>
            {featuredVenues.map((v) => (
              <VenueCard key={v.id} venue={v}
                onSelect={user?.role === 'hirer' ? (id) => navigate(`/venues/${id}`) : undefined} />
            ))}
          </SimpleGrid>
        </Box>
      )}

      {/* How It Works */}
      <Box maxW="4xl" mt={{ base: 8, md: 16 }} w="full">
        <Heading size="lg" mb={2} color="gray.700">How It Works</Heading>
        <Text color="gray.500" mb={8}>Three simple steps to your next event</Text>
        <SimpleGrid columns={{ base: 1, md: 3 }} gap={8}>
          <Box p={6} bg="white" border="1px solid" borderColor="gray.100" borderRadius="xl"
            shadow="sm" _hover={{ shadow: 'md', borderColor: 'brand.200' }} transition="all 0.2s">
            <Text fontSize="3xl" mb={3}>🔍</Text>
            <Heading size="md" mb={2} color="gray.700">Browse Venues</Heading>
            <Text fontSize="sm" color="gray.500">
              Explore Melbourne venues filtered by capacity, keywords, and availability.
            </Text>
          </Box>
          <Box p={6} bg="white" border="1px solid" borderColor="gray.100" borderRadius="xl"
            shadow="sm" _hover={{ shadow: 'md', borderColor: 'brand.200' }} transition="all 0.2s">
            <Text fontSize="3xl" mb={3}>📅</Text>
            <Heading size="md" mb={2} color="gray.700">Book a Timeslot</Heading>
            <Text fontSize="sm" color="gray.500">
              Pick an available timeslot and submit a booking request to the venue vendor.
            </Text>
          </Box>
          <Box p={6} bg="white" border="1px solid" borderColor="gray.100" borderRadius="xl"
            shadow="sm" _hover={{ shadow: 'md', borderColor: 'brand.200' }} transition="all 0.2s">
            <Text fontSize="3xl" mb={3}>✅</Text>
            <Heading size="md" mb={2} color="gray.700">Get Confirmed</Heading>
            <Text fontSize="sm" color="gray.500">
              Track your bookings and get notified when a vendor accepts or rejects your request.
            </Text>
          </Box>
        </SimpleGrid>
      </Box>
    </Flex>
  );
}
