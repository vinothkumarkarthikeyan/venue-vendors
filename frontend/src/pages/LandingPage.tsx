/*
 * This is the landing page — the first thing users see when they open the app.
 * It includes a hero section with a heading, subheading, and call-to-action buttons,
 * followed by a "How it works" section that explains the three main steps.
 */
import { Box, Flex, Heading, Link, SimpleGrid, Text } from '@chakra-ui/react';

export function LandingPage() {
  return (
    <Flex
      direction="column"
      align="center"
      justify="center"
      textAlign="center"
      px={8}
      py={{ base: 20, md: 32 }}
      gap={8}
    >
      {/* ── Hero Section ──────────────────────────────────────────── */}
      <Box maxW="3xl">
        <Heading
          as="h1"
          fontSize={{ base: '4xl', md: '6xl' }}
          fontWeight="bold"
          lineHeight="1.1"
          color="gray.900"
          mb={6}
          letterSpacing="tight"
        >
          Find the Perfect Venue in Melbourne
        </Heading>
        <Text fontSize={{ base: 'lg', md: 'xl' }} color="gray.500" mb={10}>
          Venue Vendors connects event organisers with unique spaces across the
          city. Browse, apply, and book — all in one place.
        </Text>
        <Flex gap={4} justify="center" wrap="wrap">
          <Link
            href="#sign-up"
            px={8}
            py={3}
            fontSize="md"
            fontWeight="semibold"
            bg="brand.500"
            color="white"
            borderRadius="md"
            _hover={{ bg: 'brand.600', textDecoration: 'none' }}
          >
            Find a Venue
          </Link>
          <Link
            href="#sign-in"
            px={8}
            py={3}
            fontSize="md"
            fontWeight="semibold"
            borderWidth="1px"
            borderColor="gray.300"
            borderRadius="md"
            color="gray.700"
            _hover={{ bg: 'gray.50', textDecoration: 'none' }}
          >
            Sign In
          </Link>
        </Flex>
      </Box>

      {/* ── How It Works Section ──────────────────────────────────── */}
      <Box maxW="4xl" mt={{ base: 12, md: 20 }} w="full">
        <Heading size="lg" mb={2} color="gray.700">
          How It Works
        </Heading>
        <Text color="gray.500" mb={8}>
          Three simple steps to your next event
        </Text>

        <SimpleGrid columns={{ base: 1, md: 3 }} gap={8}>
          {/* Step 1 */}
          <Box
            p={6}
            bg="white"
            border="1px solid"
            borderColor="gray.100"
            borderRadius="xl"
            shadow="sm"
            _hover={{ shadow: 'md', borderColor: 'brand.200' }}
            transition="all 0.2s"
          >
            <Text fontSize="3xl" mb={3}>🔍</Text>
            <Heading size="md" mb={2} color="gray.700">Browse Venues</Heading>
            <Text fontSize="sm" color="gray.500">
              Explore a curated list of Melbourne venues. Filter by capacity,
              price, and suitability to find the right fit for your event.
            </Text>
          </Box>

          {/* Step 2 */}
          <Box
            p={6}
            bg="white"
            border="1px solid"
            borderColor="gray.100"
            borderRadius="xl"
            shadow="sm"
            _hover={{ shadow: 'md', borderColor: 'brand.200' }}
            transition="all 0.2s"
          >
            <Text fontSize="3xl" mb={3}>📝</Text>
            <Heading size="md" mb={2} color="gray.700">Apply &amp; Book</Heading>
            <Text fontSize="sm" color="gray.500">
              Shortlist your favourite venues, then submit a booking application
              with your event details. Vendors will review and respond.
            </Text>
          </Box>

          {/* Step 3 */}
          <Box
            p={6}
            bg="white"
            border="1px solid"
            borderColor="gray.100"
            borderRadius="xl"
            shadow="sm"
            _hover={{ shadow: 'md', borderColor: 'brand.200' }}
            transition="all 0.2s"
          >
            <Text fontSize="3xl" mb={3}>📊</Text>
            <Heading size="md" mb={2} color="gray.700">Track Your Events</Heading>
            <Text fontSize="sm" color="gray.500">
              Keep track of all your applications in one dashboard. Get notified
              when a vendor accepts or rejects your booking request.
            </Text>
          </Box>
        </SimpleGrid>
      </Box>
    </Flex>
  );
}
