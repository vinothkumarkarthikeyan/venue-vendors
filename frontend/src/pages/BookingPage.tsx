import { Box, Button, Flex, Heading, Spinner, Stack, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { bookingApi } from '../api/bookingApi';
import { venueApi } from '../api/venueApi';
import { Timeslot, Venue } from '../types';
import { toaster } from '../utils/toaster';

export function BookingPage() {
  const { venueId, timeslotId } = useParams<{ venueId: string; timeslotId: string }>();
  const navigate = useNavigate();
  const [venue, setVenue]       = useState<Venue | null>(null);
  const [timeslot, setTimeslot] = useState<Timeslot | null>(null);
  const [loading, setLoading]   = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]       = useState('');

  useEffect(() => {
    if (!venueId || !timeslotId) return;
    const vid = parseInt(venueId);
    Promise.all([venueApi.getVenueById(vid), venueApi.getVenueTimeslots(vid)])
      .then(([vRes, tRes]) => {
        setVenue(vRes.data);
        const slot = tRes.data.find((t) => t.id === parseInt(timeslotId!));
        setTimeslot(slot || null);
      })
      .finally(() => setLoading(false));
  }, [venueId, timeslotId]);

  const handleConfirm = async () => {
    if (!venue || !timeslot) return;
    setSubmitting(true);
    setError('');
    try {
      await bookingApi.createBooking(venue.id, timeslot.id);
      toaster.create({
        title: 'Booking submitted',
        description: 'Your request is pending vendor approval.',
        type: 'success',
      });
      navigate('/my-bookings');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Flex justify="center" py={20}><Spinner size="xl" color="brand.500" /></Flex>;
  if (!venue || !timeslot) return (
    <Flex justify="center" py={20}><Text color="red.500">Booking details not found.</Text></Flex>
  );

  return (
    <Flex justify="center" px={4} py={16}>
      <Box w="full" maxW="480px">
        <Heading size="lg" mb={6} color="gray.800">Confirm Booking</Heading>
        <Box bg="white" p={8} borderRadius="xl" shadow="apple">
          <Stack gap={4}>
            <Box>
              <Text fontSize="xs" color="gray.400" textTransform="uppercase" letterSpacing="wide">Venue</Text>
              <Text fontWeight="semibold" fontSize="lg" color="gray.800">{venue.name}</Text>
              <Text fontSize="sm" color="gray.500">{venue.address}</Text>
            </Box>
            <Box borderTopWidth="1px" borderColor="gray.100" pt={4}>
              <Text fontSize="xs" color="gray.400" textTransform="uppercase" letterSpacing="wide">Timeslot</Text>
              <Text fontWeight="semibold" color="gray.800" mt={1}>
                {timeslot.dayOfWeek} · {timeslot.startTime} – {timeslot.endTime}
              </Text>
            </Box>
            <Box borderTopWidth="1px" borderColor="gray.100" pt={4}>
              <Text fontSize="xs" color="gray.400" textTransform="uppercase" letterSpacing="wide">Status after booking</Text>
              <Box display="inline-block" mt={1} px={3} py={0.5} bg="orange.50"
                color="orange.600" fontSize="sm" fontWeight="medium" borderRadius="full">
                Pending vendor approval
              </Box>
            </Box>
            {error && (
              <Box bg="red.50" border="1px solid" borderColor="red.300" p={3} borderRadius="md">
                <Text fontSize="sm" color="red.600">{error}</Text>
              </Box>
            )}
            <Flex gap={3} mt={2}>
              <Button flex={1} variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
              <Button flex={1} bg="brand.500" color="white" _hover={{ bg: 'brand.600' }}
                onClick={handleConfirm} loading={submitting} loadingText="Booking...">
                Confirm Booking
              </Button>
            </Flex>
          </Stack>
        </Box>
      </Box>
    </Flex>
  );
}
