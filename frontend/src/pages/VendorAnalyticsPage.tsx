import { Box, Button, Flex, Heading, SimpleGrid, Spinner, Stack, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { RangeOption, analyticsApi, VenueHirerTally, UtilizationPoint } from '../api/analyticsApi';
import { BarChartPerVenue } from '../components/charts/BarChartPerVenue';
import { LineChartUtilization } from '../components/charts/LineChartUtilization';
import { PieChartHirerActivity } from '../components/charts/PieChartHirerActivity';
import { StackedBarChartAll } from '../components/charts/StackedBarChartAll';

const RANGES: { label: string; value: RangeOption }[] = [
  { label: 'This Week',   value: 'week'      },
  { label: 'This Month',  value: 'month'     },
  { label: 'Last Month',  value: 'lastMonth' },
  { label: 'All Time',    value: 'all'       },
];

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box bg="white" p={6} borderRadius="xl" shadow="apple">
      <Text fontWeight="semibold" color="gray.700" mb={4}>{title}</Text>
      {children}
    </Box>
  );
}

export function VendorAnalyticsPage() {
  const [venueHirerTallies, setVenueHirerTallies] = useState<VenueHirerTally[]>([]);
  const [combinedData, setCombinedData]             = useState<Record<string, any>[]>([]);
  const [venueNames, setVenueNames]                 = useState<string[]>([]);
  const [utilData, setUtilData]                     = useState<UtilizationPoint[]>([]);
  const [range, setRange]                           = useState<RangeOption>('month');
  const [loading, setLoading]                       = useState(true);
  const [utilLoading, setUtilLoading]               = useState(false);
  const [error, setError]                           = useState(false);

  // Derive pie data from hirer tallies: aggregate across all venues
  const pieData = Object.values(
    venueHirerTallies.flatMap((v) => v.hirers).reduce<Record<string, { hirerName: string; bookingCount: number }>>(
      (acc, h) => {
        acc[h.hirerName] = { hirerName: h.hirerName, bookingCount: (acc[h.hirerName]?.bookingCount ?? 0) + h.bookingCount };
        return acc;
      }, {}
    )
  );

  useEffect(() => {
    Promise.all([
      analyticsApi.getHirerTallies(),
      analyticsApi.getCombinedTallies(),
      analyticsApi.getUtilization('month'),
    ]).then(([hRes, cRes, uRes]) => {
      setVenueHirerTallies(hRes.data.venues);
      setCombinedData(cRes.data.data);
      setVenueNames(cRes.data.venueNames);
      setUtilData(uRes.data);
    }).catch(() => setError(true)).finally(() => setLoading(false));
  }, []);

  const handleRangeChange = async (r: RangeOption) => {
    setRange(r);
    setUtilLoading(true);
    try {
      const res = await analyticsApi.getUtilization(r);
      setUtilData(res.data);
    } finally { setUtilLoading(false); }
  };

  return (
    <Box px={{ base: 4, md: 8 }} py={8} maxW="1100px" mx="auto">
      <Heading size="lg" color="gray.800" mb={1}>Analytics</Heading>
      <Text color="gray.500" mb={8}>Booking insights across your venues</Text>

      {loading ? (
        <Flex justify="center" py={20}><Spinner size="xl" color="brand.500" /></Flex>
      ) : error ? (
        <Flex direction="column" align="center" py={16} gap={4}>
          <Text color="red.500" fontWeight="medium">Failed to load analytics data.</Text>
          <Button size="sm" onClick={() => window.location.reload()} variant="outline">Retry</Button>
        </Flex>
      ) : (
        <Stack gap={6}>
          <SimpleGrid columns={{ base: 1, lg: 2 }} gap={6}>
            {/* Chart 1 — Bar chart per venue */}
            <ChartCard title="Bookings per Venue by Hirer">
              <BarChartPerVenue venues={venueHirerTallies} />
            </ChartCard>

            {/* Chart 2 — Stacked bar: all hirers across all venues */}
            <ChartCard title="All Hirers Combined (Stacked)">
              <StackedBarChartAll data={combinedData} venueNames={venueNames} />
            </ChartCard>
          </SimpleGrid>

          {/* Chart 3 — Pie: hirer activity */}
          <SimpleGrid columns={{ base: 1, lg: 2 }} gap={6}>
            <ChartCard title="Hirer Activity Distribution">
              <PieChartHirerActivity data={pieData} />
            </ChartCard>

            {/* Chart 4 — Line: utilization over time */}
            <ChartCard title="Venue Utilisation Over Time">
              <Flex gap={2} mb={4} wrap="wrap">
                {RANGES.map((r) => (
                  <Button key={r.value} size="sm"
                    bg={range === r.value ? 'brand.500' : 'gray.100'}
                    color={range === r.value ? 'white' : 'gray.600'}
                    _hover={{ bg: range === r.value ? 'brand.600' : 'gray.200' }}
                    onClick={() => handleRangeChange(r.value)}>
                    {r.label}
                  </Button>
                ))}
              </Flex>
              {utilLoading ? (
                <Flex justify="center" py={8}><Spinner color="brand.500" /></Flex>
              ) : (
                <LineChartUtilization data={utilData} range={range} />
              )}
            </ChartCard>
          </SimpleGrid>
        </Stack>
      )}
    </Box>
  );
}
