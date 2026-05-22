/*
 * This page shows statistics about all bookings across the vendor's venues.
 * It displays four summary cards (total apps, most chosen hirer, least chosen, failed count),
 * two interactive charts (bar chart for per-hirer breakdown, pie chart for overall status),
 * and a table listing all hirers who have never been accepted.
 */
import { Box, Card, Flex, Heading, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useVendorAnalytics } from '../hooks/useVendorAnalytics';

// Colours used for the pie chart slices and bar chart bars
const STATUS_COLORS = {
  accepted: '#38A169',  // green
  rejected: '#E53E3E',  // red
  pending: '#DD6B20',   // orange
};

export function VendorAnalyticsPage() {
  const analytics = useVendorAnalytics();

  // Data for the pie chart — each slice represents one application status
  const pieData = [
    { name: 'Accepted', value: analytics.statusCounts.accepted },
    { name: 'Rejected', value: analytics.statusCounts.rejected },
    { name: 'Pending', value: analytics.statusCounts.pending },
  ].filter(d => d.value > 0);

  return (
    <PageWrapper>
      <Stack gap={8}>
        <Box>
          <Heading size="xl" mb={2}>Vendor Analytics</Heading>
          <Text color="gray.500">Insights across all your venues and applications.</Text>
        </Box>

        {/* ── Summary Cards ──────────────────────────────────────────── */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} gap={6}>
          <Card.Root shadow="sm" border="1px solid" borderColor="gray.100">
            <Card.Body p={6}>
              <Flex gap={4} align="center">
                <Box p={3} bg="blue.50" color="blue.500" borderRadius="full">
                  <Text fontSize="2xl">👥</Text>
                </Box>
                <Box>
                  <Text color="gray.500" fontSize="sm" fontWeight="medium">Total Applications</Text>
                  <Heading size="xl">{analytics.totalApplications}</Heading>
                </Box>
              </Flex>
            </Card.Body>
          </Card.Root>

          <Card.Root shadow="sm" border="1px solid" borderColor="gray.100">
            <Card.Body p={6}>
              <Flex gap={4} align="center">
                <Box p={3} bg="green.50" color="green.500" borderRadius="full">
                  <Text fontSize="2xl">🏆</Text>
                </Box>
                <Box>
                  <Text color="gray.500" fontSize="sm" fontWeight="medium">Most Chosen Hirer</Text>
                  <Heading size="md" maxH="30px" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                    {analytics.mostChosen?.name || 'N/A'}
                  </Heading>
                  {analytics.mostChosen && (
                    <Text fontSize="xs" color="gray.500">{analytics.mostChosen.count} accepted bookings</Text>
                  )}
                </Box>
              </Flex>
            </Card.Body>
          </Card.Root>

          <Card.Root shadow="sm" border="1px solid" borderColor="gray.100">
            <Card.Body p={6}>
              <Flex gap={4} align="center">
                <Box p={3} bg="orange.50" color="orange.500" borderRadius="full">
                  <Text fontSize="2xl">📉</Text>
                </Box>
                <Box>
                  <Text color="gray.500" fontSize="sm" fontWeight="medium">Least Chosen Hirer</Text>
                  <Heading size="md" maxH="30px" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                    {analytics.leastChosen?.name || 'N/A'}
                  </Heading>
                  {analytics.leastChosen && (
                    <Text fontSize="xs" color="gray.500">{analytics.leastChosen.count} accepted bookings</Text>
                  )}
                </Box>
              </Flex>
            </Card.Body>
          </Card.Root>

          <Card.Root shadow="sm" border="1px solid" borderColor="gray.100">
            <Card.Body p={6}>
              <Flex gap={4} align="center">
                <Box p={3} bg="red.50" color="red.500" borderRadius="full">
                  <Text fontSize="2xl">⚠️</Text>
                </Box>
                <Box>
                  <Text color="gray.500" fontSize="sm" fontWeight="medium">Failed Applicants</Text>
                  <Heading size="xl">{analytics.failedApplicants.length}</Heading>
                </Box>
              </Flex>
            </Card.Body>
          </Card.Root>
        </SimpleGrid>

        {/* ── Charts Section ─────────────────────────────────────────── */}
        <SimpleGrid columns={{ base: 1, lg: 2 }} gap={6}>

          {/* Bar Chart — Booking Requests by Applicant */}
          <Card.Root shadow="sm" border="1px solid" borderColor="gray.100">
            <Card.Body p={6}>
              <Heading size="md" mb={4}>Booking Requests by Applicant</Heading>
              {analytics.hirerBreakdown.length === 0 ? (
                <Text color="gray.500" fontSize="sm">No application data to display yet.</Text>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.hirerBreakdown} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} label={{ value: 'Count', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="accepted" name="Accepted" fill={STATUS_COLORS.accepted} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="rejected" name="Rejected" fill={STATUS_COLORS.rejected} radius={[4, 4, 0, 0]} />
                    <Bar dataKey="pending"  name="Pending"  fill={STATUS_COLORS.pending}  radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Card.Body>
          </Card.Root>

          {/* Pie Chart — Application Status Breakdown */}
          <Card.Root shadow="sm" border="1px solid" borderColor="gray.100">
            <Card.Body p={6}>
              <Heading size="md" mb={4}>Application Status Breakdown</Heading>
              {pieData.length === 0 ? (
                <Text color="gray.500" fontSize="sm">No application data to display yet.</Text>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                    >
                      {pieData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={
                            entry.name === 'Accepted' ? STATUS_COLORS.accepted
                            : entry.name === 'Rejected' ? STATUS_COLORS.rejected
                            : STATUS_COLORS.pending
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Card.Body>
          </Card.Root>
        </SimpleGrid>

        {/* ── Failed Applicants Table ────────────────────────────────── */}
        <Card.Root shadow="sm" border="1px solid" borderColor="gray.100" maxW="800px">
          <Card.Body p={6}>
            <Heading size="md" mb={4}>Failed Applicants (0 Accepted Bookings)</Heading>
            {analytics.failedApplicants.length === 0 ? (
              <Text color="gray.500" fontSize="sm">No failed applicants found.</Text>
            ) : (
              <Stack gap={3}>
                {analytics.failedApplicants.map((f, i) => (
                  <Flex key={i} justify="space-between" align="center" p={3} bg="gray.50" borderRadius="md">
                    <Text fontWeight="medium">{f.name}</Text>
                    <Text fontSize="sm" color="gray.500">{f.totalApps} application(s) failed/pending</Text>
                  </Flex>
                ))}
              </Stack>
            )}
          </Card.Body>
        </Card.Root>

      </Stack>
    </PageWrapper>
  );
}
