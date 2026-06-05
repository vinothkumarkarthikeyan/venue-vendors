import { Box, Button, Flex, Heading, Input, SimpleGrid, Spinner, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { venueApi } from '../api/venueApi';
import { VenueCard } from '../components/common/VenueCard';
import { useDiscountSubscription } from '../hooks/useDiscountSubscription';
import { Venue } from '../types';

const KEYWORDS = ['tennis', 'dinner', 'classical music', 'rock concert', 'birthday', 'wedding'];

export function VenuesPage() {
  const discount = useDiscountSubscription();
  const navigate = useNavigate();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [minCapacity, setMinCapacity] = useState('');
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);

  const fetchVenues = () => {
    setLoading(true); setError(false);
    venueApi.getVenues()
      .then((res) => setVenues(res.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchVenues(); }, []);

  const toggleKeyword = (kw: string) =>
    setSelectedKeywords((prev) =>
      prev.includes(kw) ? prev.filter((k) => k !== kw) : [...prev, kw]
    );

  const filtered = venues.filter((v) => {
    const matchSearch = v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.address.toLowerCase().includes(search.toLowerCase());
    const matchCap = !minCapacity || v.capacity >= parseInt(minCapacity);
    const matchKw = selectedKeywords.length === 0 ||
      selectedKeywords.every((k) => v.keywords.includes(k));
    return matchSearch && matchCap && matchKw;
  });

  return (
    <Box px={{ base: 4, md: 8 }} py={8} maxW="1200px" mx="auto">
      {discount && (
        <Box bg="red.50" border="1px solid" borderColor="red.400" p={4} mb={4} borderRadius="lg">
          <Text fontWeight="bold" color="red.600">
            ⚠️ Flash Sale: <strong>{discount.venueName}</strong> is now {discount.discountPercent}% OFF!
          </Text>
        </Box>
      )}
      <Heading size="lg" mb={6} color="gray.800">Browse Venues</Heading>

      <Flex gap={3} mb={4} wrap="wrap">
        <Input placeholder="Search by name or address..." value={search}
          onChange={(e) => setSearch(e.target.value)} maxW="320px" bg="white" />
        <Input placeholder="Min capacity" type="number" value={minCapacity}
          onChange={(e) => setMinCapacity(e.target.value)} maxW="160px" bg="white" />
      </Flex>

      <Flex gap={2} mb={6} wrap="wrap">
        {KEYWORDS.map((kw) => (
          <Box key={kw} px={3} py={1} borderRadius="full" fontSize="sm" fontWeight="medium"
            cursor="pointer" userSelect="none" transition="all 0.15s"
            bg={selectedKeywords.includes(kw) ? 'brand.500' : 'white'}
            color={selectedKeywords.includes(kw) ? 'white' : 'gray.600'}
            border="1px solid"
            borderColor={selectedKeywords.includes(kw) ? 'brand.500' : 'gray.200'}
            onClick={() => toggleKeyword(kw)}>
            {kw}
          </Box>
        ))}
      </Flex>

      {loading ? (
        <Flex justify="center" py={20}><Spinner size="xl" color="brand.500" /></Flex>
      ) : error ? (
        <Flex direction="column" align="center" py={16} gap={4}>
          <Text color="red.500" fontWeight="medium">Failed to load venues. Please check your connection.</Text>
          <Button size="sm" onClick={fetchVenues} bg="brand.500" color="white" _hover={{ bg: 'brand.600' }}>
            Retry
          </Button>
        </Flex>
      ) : filtered.length === 0 && venues.length === 0 ? (
        <Text color="gray.500" textAlign="center" py={12}>No venues are available yet.</Text>
      ) : filtered.length === 0 ? (
        <Text color="gray.500" textAlign="center" py={12}>No venues match your filters.</Text>
      ) : (
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap={6}>
          {filtered.map((v) => (
            <VenueCard key={v.id} venue={v} onSelect={(id) => navigate(`/venues/${id}`)} />
          ))}
        </SimpleGrid>
      )}
    </Box>
  );
}
