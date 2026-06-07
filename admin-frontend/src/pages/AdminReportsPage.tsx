import React, { useRef, useState } from 'react';
import { Box, Button, Flex, Heading, SimpleGrid, Spinner, Stack, Text } from '@chakra-ui/react';
import { gql, useQuery } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer,
} from 'recharts';
import { html2canvasChakraPatch } from '../utils/pdfHelpers';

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
  const [isGenerating, setIsGenerating] = useState(false);
  const { data: vData, loading: vLoading } = useQuery(TOP_VENUES_QUERY);
  const { data: aData, loading: aLoading } = useQuery(TOP_APPLICANTS_QUERY);

  const topVenues     = vData?.topVenues     || [];
  const topApplicants = aData?.topApplicants || [];

  const handleDownloadPDF = async () => {
    if (!reportRef.current || isGenerating) return;
    setIsGenerating(true);

    try {
      const mod = await import('html2pdf.js');
      const html2pdf = (mod as any).default ?? mod;

      await html2pdf()
        .set({
          margin:      [15, 10, 15, 10],
          filename:    'vv-admin-reports.pdf',
          image:       { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, logging: false, onclone: html2canvasChakraPatch },
          jsPDF:       { unit: 'mm', format: 'a4', orientation: 'landscape' },
          pagebreak:   { mode: ['avoid-all', 'css', 'legacy'] },
        })
        .from(reportRef.current)
        .save();
    } catch (err: any) {
      console.error('PDF generation failed:', err);
      alert('Failed to generate PDF: ' + (err?.message || String(err)));
    } finally {
      setIsGenerating(false);
    }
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
          {/* Only show Download button when data is loaded */}
          {!vLoading && !aLoading && (
            <Button
              bg="blue.500"
              color="white"
              _hover={{ bg: 'blue.600' }}
              onClick={handleDownloadPDF}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <Spinner size="sm" mr={2} />
                  Generating…
                </>
              ) : (
                'Download PDF'
              )}
            </Button>
          )}
        </Flex>
      </Flex>

      {/* PDF-captured content */}
      <div ref={reportRef}>
        {/* PDF title inside captured area */}
        <Box mb={4}>
          <Heading size="lg" color="#1A202C">Admin Reports</Heading>
          <Text color="#718096" fontSize="sm">
            Generated on {new Date().toLocaleDateString('en-AU', { day: '2-digit', month: 'long', year: 'numeric' })}
          </Text>
        </Box>

        <SimpleGrid columns={{ base: 1, lg: 2 }} gap={8}>

          {/* ── Top 3 Popular Venues ──────────────────────────────── */}
          <Box bg="#FFFFFF" p={6} borderRadius="xl" boxShadow="0px 4px 10px rgba(0,0,0,0.1)"
            style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
            <Heading size="md" mb={4} color="#1A202C">Top 3 Popular Venues</Heading>
            {vLoading ? (
              <Text color="#A0AEC0">Loading...</Text>
            ) : topVenues.length === 0 ? (
              <Text color="#A0AEC0">No accepted bookings yet.</Text>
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
                  <Box key={v.venueId} p={3} bg="#F7FAFC" borderRadius="lg" borderLeftWidth="3px"
                    borderColor={i === 0 ? '#ECC94B' : i === 1 ? '#A0AEC0' : '#ED8936'}>
                    <Flex justify="space-between" align="center">
                      <Box>
                        <Text fontWeight="bold" fontSize="sm" color="#1A202C">#{i + 1} {v.venueName}</Text>
                        <Text fontSize="xs" color="#718096">Peak: {v.mostPopularDay} · {v.mostPopularSlot}</Text>
                      </Box>
                      <Box textAlign="right">
                        <Text fontWeight="bold" fontSize="lg" color="#2B6CB0">{v.bookingCount}</Text>
                        <Text fontSize="xs" color="#A0AEC0">accepted bookings</Text>
                      </Box>
                    </Flex>
                  </Box>
                ))}
              </Stack>
            )}
          </Box>

          {/* ── Top 3 Active Applicants ───────────────────────────── */}
          <Box bg="#FFFFFF" p={6} borderRadius="xl" boxShadow="0px 4px 10px rgba(0,0,0,0.1)"
            style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
            <Heading size="md" mb={4} color="#1A202C">Top 3 Active Applicants</Heading>
            {aLoading ? (
              <Text color="#A0AEC0">Loading...</Text>
            ) : topApplicants.length === 0 ? (
              <Text color="#A0AEC0">No bookings yet.</Text>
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
                  <Box key={a.hirerId} p={3} bg="#F7FAFC" borderRadius="lg" borderLeftWidth="3px"
                    borderColor={i === 0 ? '#48BB78' : i === 1 ? '#4299E1' : '#9F7AEA'}>
                    <Flex justify="space-between" align="center">
                      <Box>
                        <Text fontWeight="bold" fontSize="sm" color="#1A202C">#{i + 1} {a.hirerName}</Text>
                        <Text fontSize="xs" color="#718096">{a.successfulBookings} accepted / {a.totalApplications} total</Text>
                      </Box>
                      <Box textAlign="right">
                        {/* Null-safe successRate */}
                        <Text fontWeight="bold" fontSize="lg" color="#2F855A">{Number(a.successRate ?? 0).toFixed(0)}%</Text>
                        <Text fontSize="xs" color="#A0AEC0">success rate</Text>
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
