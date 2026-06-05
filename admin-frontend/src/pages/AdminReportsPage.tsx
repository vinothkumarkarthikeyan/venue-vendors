import React, { useRef } from 'react';
import { Box, Button, Flex, Heading, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { gql, useQuery } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer,
} from 'recharts';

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

const COLORS = ['#007AFF', '#34C759', '#FF9F0A', '#FF3B30'];

const AdminReportsPage: React.FC = () => {
  const navigate   = useNavigate();
  const reportRef  = useRef<HTMLDivElement>(null);
  const { data: vData, loading: vLoading } = useQuery(TOP_VENUES_QUERY);
  const { data: aData, loading: aLoading } = useQuery(TOP_APPLICANTS_QUERY);

  const topVenues     = vData?.topVenues     || [];
  const topApplicants = aData?.topApplicants || [];

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const html2pdf = require('html2pdf.js');
    html2pdf()
      .set({
        margin:     10,
        filename:   'vv-admin-reports.pdf',
        image:      { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF:      { unit: 'mm', format: 'a4', orientation: 'portrait' },
      })
      .from(reportRef.current)
      .save();
  };

  return (
    <Box p={8} maxW="1100px" mx="auto">
      <Flex justify="space-between" align="center" mb={8}>
        <Box>
          <Heading size="lg">Admin Reports</Heading>
          <Text color="gray.500" mt={0.5}>Platform analytics — Top venues and active applicants</Text>
        </Box>
        <Flex gap={3}>
          <Button variant="outline" onClick={() => navigate('/admin/dashboard')}>← Dashboard</Button>
          <Button bg="blue.500" color="white" _hover={{ bg: 'blue.600' }} onClick={handleDownloadPDF}>
            Download PDF
          </Button>
        </Flex>
      </Flex>

      {/* PDF-captured content */}
      <div ref={reportRef}>
        <SimpleGrid columns={{ base: 1, lg: 2 }} gap={8}>

          {/* ── Top 3 Popular Venues ──────────────────────────────── */}
          <Box bg="white" p={6} borderRadius="xl" boxShadow="md">
            <Heading size="md" mb={4} color="gray.800">Top 3 Popular Venues</Heading>
            {vLoading ? (
              <Text color="gray.400">Loading...</Text>
            ) : topVenues.length === 0 ? (
              <Text color="gray.400">No accepted bookings yet.</Text>
            ) : (
              <Stack gap={4}>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={topVenues} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
                    <XAxis dataKey="venueName" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="bookingCount" name="Bookings" fill="#007AFF" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
                {topVenues.map((v: any, i: number) => (
                  <Box key={v.venueId} p={3} bg="gray.50" borderRadius="lg" borderLeftWidth="3px"
                    borderColor={i === 0 ? 'yellow.400' : i === 1 ? 'gray.400' : 'orange.400'}>
                    <Flex justify="space-between" align="center">
                      <Box>
                        <Text fontWeight="bold" fontSize="sm" color="gray.800">#{i + 1} {v.venueName}</Text>
                        <Text fontSize="xs" color="gray.500">Peak: {v.mostPopularDay} · {v.mostPopularSlot}</Text>
                      </Box>
                      <Box textAlign="right">
                        <Text fontWeight="bold" fontSize="lg" color="blue.600">{v.bookingCount}</Text>
                        <Text fontSize="xs" color="gray.400">accepted bookings</Text>
                      </Box>
                    </Flex>
                  </Box>
                ))}
              </Stack>
            )}
          </Box>

          {/* ── Top 3 Active Applicants ───────────────────────────── */}
          <Box bg="white" p={6} borderRadius="xl" boxShadow="md">
            <Heading size="md" mb={4} color="gray.800">Top 3 Active Applicants</Heading>
            {aLoading ? (
              <Text color="gray.400">Loading...</Text>
            ) : topApplicants.length === 0 ? (
              <Text color="gray.400">No bookings yet.</Text>
            ) : (
              <Stack gap={4}>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={topApplicants} dataKey="successRate" nameKey="hirerName"
                      cx="50%" cy="50%" outerRadius={80}
                      label={({ hirerName, successRate }: any) => `${hirerName}: ${Number(successRate).toFixed(0)}%`}
                      labelLine={false}>
                      {topApplicants.map((_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: any) => [`${Number(v).toFixed(1)}%`, 'Success Rate']} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
                {topApplicants.map((a: any, i: number) => (
                  <Box key={a.hirerId} p={3} bg="gray.50" borderRadius="lg" borderLeftWidth="3px"
                    borderColor={i === 0 ? 'green.400' : i === 1 ? 'blue.400' : 'purple.400'}>
                    <Flex justify="space-between" align="center">
                      <Box>
                        <Text fontWeight="bold" fontSize="sm" color="gray.800">#{i + 1} {a.hirerName}</Text>
                        <Text fontSize="xs" color="gray.500">{a.successfulBookings} accepted / {a.totalApplications} total</Text>
                      </Box>
                      <Box textAlign="right">
                        <Text fontWeight="bold" fontSize="lg" color="green.600">{a.successRate.toFixed(0)}%</Text>
                        <Text fontSize="xs" color="gray.400">success rate</Text>
                      </Box>
                    </Flex>
                  </Box>
                ))}
              </Stack>
            )}
          </Box>

        </SimpleGrid>
      </div>
    </Box>
  );
};

export default AdminReportsPage;
