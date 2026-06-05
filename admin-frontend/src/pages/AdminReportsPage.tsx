import React from 'react';
import { Box, Flex, Heading, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { gql, useQuery } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import { Button } from '@chakra-ui/react';

const TOP_VENUES_QUERY = gql`
  query TopVenues {
    topVenues { venueId venueName bookingCount mostPopularDay mostPopularSlot }
  }
`;
const TOP_APPLICANTS_QUERY = gql`
  query TopApplicants {
    topApplicants { hirerId hirerName successfulBookings totalApplications successRate }
  }
`;

const AdminReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: vData, loading: vLoading } = useQuery(TOP_VENUES_QUERY);
  const { data: aData, loading: aLoading } = useQuery(TOP_APPLICANTS_QUERY);

  const topVenues     = vData?.topVenues     || [];
  const topApplicants = aData?.topApplicants || [];

  return (
    <Box p={8} maxW="960px" mx="auto">
      <Flex justify="space-between" align="center" mb={8}>
        <Heading size="lg">Admin Reports</Heading>
        <Button variant="outline" onClick={() => navigate('/admin/dashboard')}>← Dashboard</Button>
      </Flex>

      <SimpleGrid columns={{ base: 1, md: 2 }} gap={8}>
        {/* Top 3 Popular Venues */}
        <Box bg="white" p={6} borderRadius="xl" boxShadow="md">
          <Heading size="md" mb={4} color="gray.800">Top 3 Popular Venues</Heading>
          {vLoading ? <Text color="gray.400">Loading...</Text> :
           topVenues.length === 0 ? <Text color="gray.400">No accepted bookings yet.</Text> : (
            <Stack gap={4}>
              {topVenues.map((v: any, i: number) => (
                <Box key={v.venueId} p={4} bg="gray.50" borderRadius="lg" borderLeftWidth="3px"
                  borderColor={i === 0 ? 'yellow.400' : i === 1 ? 'gray.400' : 'orange.400'}>
                  <Flex justify="space-between" align="flex-start">
                    <Box>
                      <Text fontWeight="bold" color="gray.800" fontSize="sm">#{i + 1} {v.venueName}</Text>
                      <Text fontSize="xs" color="gray.500" mt={0.5}>
                        Most popular: {v.mostPopularDay} · {v.mostPopularSlot}
                      </Text>
                    </Box>
                    <Box textAlign="right">
                      <Text fontWeight="bold" fontSize="xl" color="blue.600">{v.bookingCount}</Text>
                      <Text fontSize="xs" color="gray.400">bookings</Text>
                    </Box>
                  </Flex>
                </Box>
              ))}
            </Stack>
          )}
        </Box>

        {/* Top 3 Active Applicants */}
        <Box bg="white" p={6} borderRadius="xl" boxShadow="md">
          <Heading size="md" mb={4} color="gray.800">Top 3 Active Applicants</Heading>
          {aLoading ? <Text color="gray.400">Loading...</Text> :
           topApplicants.length === 0 ? <Text color="gray.400">No bookings yet.</Text> : (
            <Stack gap={4}>
              {topApplicants.map((a: any, i: number) => (
                <Box key={a.hirerId} p={4} bg="gray.50" borderRadius="lg" borderLeftWidth="3px"
                  borderColor={i === 0 ? 'green.400' : i === 1 ? 'blue.400' : 'purple.400'}>
                  <Flex justify="space-between" align="flex-start">
                    <Box>
                      <Text fontWeight="bold" color="gray.800" fontSize="sm">#{i + 1} {a.hirerName}</Text>
                      <Text fontSize="xs" color="gray.500" mt={0.5}>
                        {a.successfulBookings} accepted / {a.totalApplications} total
                      </Text>
                    </Box>
                    <Box textAlign="right">
                      <Text fontWeight="bold" fontSize="xl" color="green.600">
                        {a.successRate.toFixed(0)}%
                      </Text>
                      <Text fontSize="xs" color="gray.400">success rate</Text>
                    </Box>
                  </Flex>
                </Box>
              ))}
            </Stack>
          )}
        </Box>
      </SimpleGrid>
    </Box>
  );
};

export default AdminReportsPage;
