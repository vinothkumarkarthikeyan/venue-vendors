import { Box, Flex, Heading, Text } from '@chakra-ui/react';

export function VendorBookingsPage() {
  return (
    <Flex justify="center" px={4} py={12}>
      <Box w="full" maxW="960px">
        <Heading size="lg" mb={2} color="gray.800">Bookings</Heading>
        <Text color="gray.500">All bookings for your venues will appear here.</Text>
      </Box>
    </Flex>
  );
}
