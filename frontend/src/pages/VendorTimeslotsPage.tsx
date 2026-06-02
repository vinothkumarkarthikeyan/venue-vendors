import { Box, Flex, Heading, Text } from '@chakra-ui/react';

export function VendorTimeslotsPage() {
  return (
    <Flex justify="center" px={4} py={12}>
      <Box w="full" maxW="960px">
        <Heading size="lg" mb={2} color="gray.800">Manage Timeslots</Heading>
        <Text color="gray.500">Timeslot management is implemented in Phase 5.</Text>
      </Box>
    </Flex>
  );
}
