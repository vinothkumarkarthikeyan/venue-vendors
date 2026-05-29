import { Box, Flex, Heading, Text } from '@chakra-ui/react';

export function MyBookingsPage() {
  return (
    <Flex justify="center" px={4} py={12}>
      <Box w="full" maxW="720px">
        <Heading size="lg" mb={2} color="gray.800">My Bookings</Heading>
        <Text color="gray.500">Your booking history will appear here.</Text>
      </Box>
    </Flex>
  );
}
