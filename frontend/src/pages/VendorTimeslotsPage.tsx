import { Box, Button, Flex, Heading, Input, SimpleGrid, Spinner, Stack, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { timeslotApi } from '../api/timeslotApi';
import { venueApi } from '../api/venueApi';
import { Timeslot, Venue } from '../types';

const DAY_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function VendorTimeslotsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [venue, setVenue] = useState<Venue | null>(null);
  const [timeslots, setTimeslots] = useState<Timeslot[]>([]);
  const [loading, setLoading] = useState(true);
  const [addDay, setAddDay] = useState('Mon');
  const [addStart, setAddStart] = useState('09:00');
  const [addEnd, setAddEnd] = useState('11:00');
  const [addError, setAddError] = useState('');
  const [adding, setAdding] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [toggleError, setToggleError] = useState('');

  const venueId = parseInt(id ?? '0');

  const loadTimeslots = () =>
    venueApi.getVenueTimeslots(venueId).then((r) => setTimeslots(r.data));

  useEffect(() => {
    Promise.all([venueApi.getVenueById(venueId), venueApi.getVenueTimeslots(venueId)])
      .then(([vRes, tRes]) => { setVenue(vRes.data); setTimeslots(tRes.data); })
      .finally(() => setLoading(false));
  }, [venueId]);

  const handleToggleBlock = async (slot: Timeslot) => {
    setTogglingId(slot.id);
    setToggleError('');
    try {
      slot.isBlocked
        ? await timeslotApi.unblockTimeslot(slot.id)
        : await timeslotApi.blockTimeslot(slot.id);
      await loadTimeslots();
    } catch (err: any) {
      setToggleError(err.response?.data?.error || 'Failed to update timeslot. Please try again.');
    } finally { setTogglingId(null); }
  };

  const handleAdd = async () => {
    setAddError('');
    if (addEnd <= addStart) { setAddError('End time must be after start time'); return; }
    setAdding(true);
    try {
      await timeslotApi.createTimeslot(venueId, { dayOfWeek: addDay, startTime: addStart, endTime: addEnd });
      await loadTimeslots();
      setAddStart('09:00');
      setAddEnd('11:00');
    } catch (err: any) {
      setAddError(err.response?.data?.error || 'Failed to add timeslot');
    } finally { setAdding(false); }
  };

  if (loading) return <Flex justify="center" py={20}><Spinner size="xl" color="brand.500" /></Flex>;
  if (!venue) return <Flex justify="center" py={20}><Text color="red.500">Venue not found.</Text></Flex>;

  const byDay = DAY_ORDER.reduce<Record<string, Timeslot[]>>((acc, day) => {
    acc[day] = timeslots.filter((t) => t.dayOfWeek === day);
    return acc;
  }, {});

  return (
    <Box px={{ base: 4, md: 8 }} py={8} maxW="960px" mx="auto">
      <Button variant="ghost" size="sm" mb={4} onClick={() => navigate('/vendor/venues')} color="brand.500">
        Back to My Venues
      </Button>
      <Heading size="lg" color="gray.800" mb={1}>{venue.name}</Heading>
      {toggleError && (
        <Box bg="red.50" border="1px solid" borderColor="red.300" p={3} borderRadius="md" mb={3}>
          <Text fontSize="sm" color="red.600">{toggleError}</Text>
        </Box>
      )}
      <Text color="gray.500" mb={6}>Manage timeslots · {timeslots.length} total</Text>

      <Stack gap={5} mb={8}>
        {DAY_ORDER.map((day) => {
          const slots = byDay[day];
          if (!slots || slots.length === 0) return null;
          return (
            <Box key={day}>
              <Text fontWeight="semibold" color="gray.700" mb={2}>{day}</Text>
              <SimpleGrid columns={{ base: 2, sm: 3, md: 4 }} gap={2}>
                {slots.map((slot) => (
                  <Box key={slot.id} p={3} borderRadius="lg"
                    bg={slot.isBlocked ? 'red.50' : slot.isBooked ? 'orange.50' : 'green.50'}
                    border="1px solid"
                    borderColor={slot.isBlocked ? 'red.200' : slot.isBooked ? 'orange.200' : 'green.200'}>
                    <Text fontSize="xs" fontWeight="semibold"
                      color={slot.isBlocked ? 'red.600' : slot.isBooked ? 'orange.600' : 'green.700'} mb={2}>
                      {slot.startTime}–{slot.endTime}
                    </Text>
                    {slot.isBooked && !slot.isBlocked ? (
                      <Text fontSize="xs" color="orange.500">Booked</Text>
                    ) : (
                      <Button size="xs" w="full"
                        bg={slot.isBlocked ? 'green.500' : 'red.500'}
                        color="white"
                        _hover={{ bg: slot.isBlocked ? 'green.600' : 'red.600' }}
                        loading={togglingId === slot.id}
                        onClick={() => handleToggleBlock(slot)}>
                        {slot.isBlocked ? 'Unblock' : 'Block'}
                      </Button>
                    )}
                  </Box>
                ))}
              </SimpleGrid>
            </Box>
          );
        })}
        {timeslots.length === 0 && (
          <Text color="gray.500" textAlign="center" py={4}>No timeslots yet. Add one below.</Text>
        )}
      </Stack>

      <Box bg="white" p={6} borderRadius="xl" shadow="apple">
        <Heading size="sm" color="gray.800" mb={4}>Add Timeslot</Heading>
        <Flex gap={3} align="flex-end" wrap="wrap">
          <Box>
            <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>Day</Text>
            <select
              value={addDay}
              onChange={(e) => setAddDay(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 14, background: 'white', minWidth: 90 }}>
              {DAY_ORDER.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </Box>
          <Box>
            <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>Start</Text>
            <Input type="time" value={addStart} onChange={(e) => setAddStart(e.target.value)} w="130px" />
          </Box>
          <Box>
            <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>End</Text>
            <Input type="time" value={addEnd} onChange={(e) => setAddEnd(e.target.value)} w="130px" />
          </Box>
          <Button bg="brand.500" color="white" _hover={{ bg: 'brand.600' }}
            onClick={handleAdd} loading={adding} loadingText="Adding...">
            Add
          </Button>
        </Flex>
        {addError && <Text fontSize="sm" color="red.500" mt={2}>{addError}</Text>}
      </Box>
    </Box>
  );
}
