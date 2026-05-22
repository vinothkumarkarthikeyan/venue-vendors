/*
 * This page lets vendors block out dates when their venues are unavailable.
 * They can add maintenance periods with a start date, end date, and optional reason,
 * and remove existing blocks when venues become available again.
 */
import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  Heading,
  Input,
  Stack,
  Text,
} from '@chakra-ui/react';
import { FormEvent, useEffect, useState } from 'react';
import { FormField } from '../components/form/FormField';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useAuth } from '../context/AuthContext';
import { FieldState, MaintenancePeriod, Venue } from '../types';
import { getVenues, setVenues } from '../utils/localStorage';
import { toaster } from '../utils/toaster';

const EMPTY: FieldState = { value: '', error: '', touched: false };

export function ManageVenuesPage() {
  const { user } = useAuth();
  const [venues, setAllVenues] = useState<Venue[]>([]);

  // State maps keyed by venueId
  const [startDates, setStartDates] = useState<Record<string, FieldState>>({});
  const [endDates, setEndDates]   = useState<Record<string, FieldState>>({});
  const [reasons, setReasons]     = useState<Record<string, FieldState>>({});

  useEffect(() => {
    setAllVenues(getVenues());
  }, []);

  if (!user || user.role !== 'vendor') return null;

  const vendorVenues = venues.filter((v) => v.vendorId === user.id);

  /*
   * Validation rules for adding a maintenance block:
   * - Start date: must be selected, cannot be empty
   * - End date: must be selected, cannot be empty
   * - End date must be the same as or after the start date (you can't end before you begin)
   * - Reason: optional — defaults to "Maintenance" if left blank
   */
  function validateDate(v: string) {
    if (!v) return 'Date is required';
    return '';
  }

  function handleAddMaintenance(e: FormEvent, venueId: string) {
    e.preventDefault();

    const startDate = startDates[venueId]?.value || '';
    const endDate = endDates[venueId]?.value || '';
    const reason = reasons[venueId]?.value || '';

    const startErr = validateDate(startDate);
    const endErr = validateDate(endDate);

    let rangeErr = '';
    if (!startErr && !endErr && startDate > endDate) {
      rangeErr = 'End date cannot be before start date';
    }

    setStartDates(p => ({ ...p, [venueId]: { value: startDate, touched: true, error: startErr } }));
    setEndDates(p => ({ ...p, [venueId]: { value: endDate, touched: true, error: endErr || rangeErr } }));

    if (startErr || endErr || rangeErr) return;

    const newPeriod: MaintenancePeriod = {
      id: `mt-${Date.now()}`,
      start: startDate,
      end: endDate,
      reason: reason.trim() || 'Maintenance'
    };

    const updatedVenues = getVenues().map(v =>
      v.id === venueId
        ? { ...v, maintenancePeriods: [...v.maintenancePeriods, newPeriod] }
        : v
    );

    setVenues(updatedVenues);
    setAllVenues(updatedVenues);

    setStartDates(p => ({ ...p, [venueId]: EMPTY }));
    setEndDates(p => ({ ...p, [venueId]: EMPTY }));
    setReasons(p => ({ ...p, [venueId]: EMPTY }));

    toaster.create({ title: 'Maintenance block added', type: 'success' });
  }

  function handleRemoveMaintenance(venueId: string, periodId: string) {
    const updatedVenues = getVenues().map(v =>
      v.id === venueId
        ? { ...v, maintenancePeriods: v.maintenancePeriods.filter(p => p.id !== periodId) }
        : v
    );
    setVenues(updatedVenues);
    setAllVenues(updatedVenues);
    toaster.create({ title: 'Maintenance block removed', type: 'success' });
  }

  function updateField<T extends Record<string, FieldState>>(
    setFn: React.Dispatch<React.SetStateAction<T>>,
    venueId: string,
    value: string
  ) {
    setFn(prev => ({
      ...prev,
      [venueId]: { value, error: '', touched: false }
    } as any));
  }

  return (
    <PageWrapper>
      <Stack gap={6}>
        <Heading size="xl">Manage Venues</Heading>

        {vendorVenues.length === 0 ? (
          <Text color="gray.500">You don't have any venues listed.</Text>
        ) : (
          <Stack gap={8}>
            {vendorVenues.map(venue => (
              <Card.Root key={venue.id} shadow="md">
                <Card.Body p={6}>
                  <Flex justify="space-between" align="flex-start" wrap="wrap" gap={4}>
                    {/* Venue Info */}
                    <Box flex="1" minW="300px">
                      <Flex gap={4} mb={4}>
                        <img
                          src={venue.imageUrl}
                          alt={venue.name}
                          style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: '8px' }}
                        />
                        <Box>
                          <Heading size="md">{venue.name}</Heading>
                          <Text color="gray.500" fontSize="sm">{venue.location}</Text>
                          <Text color="gray.600" mt={1}>{venue.capacity} guests • ${venue.pricePerHour}/hr</Text>
                        </Box>
                      </Flex>

                      <Text fontWeight="semibold" mb={2}>Active Maintenance Blocks:</Text>
                      {venue.maintenancePeriods.length === 0 ? (
                        <Text color="gray.500" fontSize="sm">No dates blocked.</Text>
                      ) : (
                        <Stack gap={2}>
                          {venue.maintenancePeriods.map(p => (
                            <Flex key={p.id} align="center" gap={3} bg="gray.50" p={2} borderRadius="md" border="1px solid" borderColor="gray.200">
                              <Badge colorPalette="red">Blocked</Badge>
                              <Text fontSize="sm">
                                {p.start} to {p.end}
                              </Text>
                              <Text fontSize="xs" color="gray.500" flex="1">
                                {p.reason}
                              </Text>
                              <Button size="xs" variant="ghost" colorScheme="red" onClick={() => handleRemoveMaintenance(venue.id, p.id)}>
                                Remove
                              </Button>
                            </Flex>
                          ))}
                        </Stack>
                      )}
                    </Box>

                    {/* Block Date Form */}
                    <Box w="full" maxW="350px" bg="white" border="1px solid" borderColor="gray.100" p={4} borderRadius="md">
                      <Text fontWeight="semibold" mb={3}>Add Maintenance Block</Text>
                      <form onSubmit={(e) => handleAddMaintenance(e, venue.id)} noValidate>
                        <Stack gap={3}>
                          <Flex gap={3}>
                            <FormField label="Start Date" error={startDates[venue.id]?.error} touched={startDates[venue.id]?.touched}>
                              <Input
                                type="date"
                                size="sm"
                                value={startDates[venue.id]?.value || ''}
                                borderColor={startDates[venue.id]?.touched && startDates[venue.id]?.error ? 'red.400' : undefined}
                                onChange={(e) => updateField(setStartDates, venue.id, e.target.value)}
                              />
                            </FormField>
                            <FormField label="End Date" error={endDates[venue.id]?.error} touched={endDates[venue.id]?.touched}>
                              <Input
                                type="date"
                                size="sm"
                                value={endDates[venue.id]?.value || ''}
                                borderColor={endDates[venue.id]?.touched && endDates[venue.id]?.error ? 'red.400' : undefined}
                                onChange={(e) => updateField(setEndDates, venue.id, e.target.value)}
                              />
                            </FormField>
                          </Flex>
                          <FormField label="Reason (Optional)">
                            <Input
                              size="sm"
                              placeholder="e.g. Renovation"
                              value={reasons[venue.id]?.value || ''}
                              onChange={(e) => updateField(setReasons, venue.id, e.target.value)}
                            />
                          </FormField>
                          <Button type="submit" size="sm" w="full" bg="brand.500" color="white" _hover={{ bg: 'brand.600' }}>
                            Block Dates
                          </Button>
                        </Stack>
                      </form>
                    </Box>
                  </Flex>
                </Card.Body>
              </Card.Root>
            ))}
          </Stack>
        )}
      </Stack>
    </PageWrapper>
  );
}
