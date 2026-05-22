/*
 * This page shows the booking form for a specific venue.
 * Hirers fill in the event name, guest count, date, time, and duration,
 * then submit the form to send a booking request to the venue's vendor.
 */
import {
  Box,
  Button,
  Card,
  Flex,
  Heading,
  Input,
  Link,
  Stack,
  Text,
} from '@chakra-ui/react';
import { FormEvent, useMemo, useState } from 'react';
import { FormField } from '../components/form/FormField';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useAuth } from '../context/AuthContext';
import { useShortlist } from '../hooks/useShortlist';
import { Application, FieldState, MaintenancePeriod } from '../types';
import { getApplications, getVenues, setApplications } from '../utils/localStorage';
import { toaster } from '../utils/toaster';

const EMPTY: FieldState = { value: '', error: '', touched: false };

function isDateBlocked(dateStr: string, periods: MaintenancePeriod[]): boolean {
  return periods.some(p => dateStr >= p.start && dateStr <= p.end);
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

interface ApplyPageProps {
  venueId: string;
}

export function ApplyPage({ venueId }: ApplyPageProps) {
  const { user } = useAuth();
  const shortlist = useShortlist(user?.id || '');

  const venue = useMemo(() => getVenues().find(v => v.id === venueId) ?? null, [venueId]);

  const [eventName,  setEventName]  = useState<FieldState>(EMPTY);
  const [guestCount, setGuestCount] = useState<FieldState>(EMPTY);
  const [date,       setDate]       = useState<FieldState>(EMPTY);
  const [time,       setTime]       = useState<FieldState>(EMPTY);
  const [duration,   setDuration]   = useState<FieldState>(EMPTY);

  /*
   * Validation rules for the booking application form:
   * - Event name: cannot be empty
   * - Guest count: must be a whole number, at least 1, and cannot exceed the venue's capacity
   * - Date: must be today or a future date; cannot fall inside a maintenance block
   * - Time: must be selected (cannot be empty)
   * - Duration: must be a positive number greater than zero
   */
  function validateEventName(v: string) {
    return !v.trim() ? 'Event name is required' : '';
  }

  function validateGuestCount(v: string) {
    const n = parseInt(v, 10);
    if (!v.trim() || isNaN(n) || n < 1) return 'Enter a valid number of guests';
    if (venue && n > venue.capacity) return `Exceeds venue capacity of ${venue.capacity} guests`;
    return '';
  }

  function validateDate(v: string) {
    if (!v) return 'Date is required';
    if (v < today()) return 'Date must be today or in the future';
    if (venue && isDateBlocked(v, venue.maintenancePeriods))
      return 'Selected date is unavailable — venue under maintenance';
    return '';
  }

  function validateTime(v: string) {
    return !v ? 'Time is required' : '';
  }

  function validateDuration(v: string) {
    const n = parseFloat(v);
    return !v.trim() || isNaN(n) || n <= 0 ? 'Enter a valid duration (hours)' : '';
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const enErr  = validateEventName(eventName.value);
    const gcErr  = validateGuestCount(guestCount.value);
    const dtErr  = validateDate(date.value);
    const tmErr  = validateTime(time.value);
    const durErr = validateDuration(duration.value);

    setEventName(p  => ({ ...p, touched: true, error: enErr  }));
    setGuestCount(p => ({ ...p, touched: true, error: gcErr  }));
    setDate(p       => ({ ...p, touched: true, error: dtErr  }));
    setTime(p       => ({ ...p, touched: true, error: tmErr  }));
    setDuration(p   => ({ ...p, touched: true, error: durErr }));

    if (enErr || gcErr || dtErr || tmErr || durErr) return;

    const newApp: Application = {
      id:         `app-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      hirerId:    user?.id || '',
      venueId,
      eventName:  eventName.value.trim(),
      guestCount: parseInt(guestCount.value, 10),
      date:       date.value,
      time:       time.value,
      duration:   parseFloat(duration.value),
      status:     'pending',
      preference: shortlist.preferenceOf(venueId),
    };

    setApplications([...getApplications(), newApp]);
    toaster.create({
      type: 'success',
      title: 'Application submitted!',
      description: `Your booking request for ${venue!.name} has been sent.`,
    });
    window.location.hash = '#venues';
  }

  if (!venue) {
    return (
      <PageWrapper centered>
        <Stack textAlign="center" gap={4}>
          <Heading size="md" color="gray.600">Venue not found</Heading>
          <Text color="gray.500" fontSize="sm">The venue you're looking for doesn't exist.</Text>
          <Link href="#venues" color="brand.500" fontWeight="medium" fontSize="sm">
            ← Back to Venues
          </Link>
        </Stack>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper maxW="600px">
      <Link href="#venues" fontSize="sm" color="brand.500" display="inline-flex"
        alignItems="center" gap={1} mb={6} _hover={{ textDecoration: 'underline' }}>
        ← Back to Venues
      </Link>

      <Card.Root shadow="md" borderRadius="card" mb={6} overflow="hidden">
        <Card.Body p={4}>
          <Flex gap={4} align="center">
            <img
              src={venue.imageUrl}
              alt={venue.name}
              style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }}
            />
            <Box>
              <Text fontWeight="bold">{venue.name}</Text>
              <Text fontSize="sm" color="gray.500">{venue.location}</Text>
              <Text fontSize="sm" color="gray.500">
                Up to {venue.capacity} guests · ${venue.pricePerHour}/hr
              </Text>
            </Box>
          </Flex>
        </Card.Body>
      </Card.Root>

      <Card.Root shadow="lg" borderRadius="card">
        <Card.Body p={8}>
          <Heading size="lg" mb={6}>Booking Application</Heading>
          <form onSubmit={handleSubmit} noValidate>
            <Stack gap={5}>
              <FormField label="Event name" error={eventName.error} touched={eventName.touched}>
                <Input
                  placeholder="e.g. Annual Company Gala"
                  value={eventName.value}
                  borderColor={eventName.touched && eventName.error ? 'red.400' : undefined}
                  onChange={e => setEventName(p => ({ ...p, value: e.target.value, error: '' }))}
                  onBlur={() => setEventName(p => ({ ...p, touched: true, error: validateEventName(p.value) }))}
                />
              </FormField>

              <FormField label="Number of guests" error={guestCount.error} touched={guestCount.touched}>
                <Input
                  type="number"
                  placeholder={`Max ${venue.capacity}`}
                  min={1}
                  max={venue.capacity}
                  value={guestCount.value}
                  borderColor={guestCount.touched && guestCount.error ? 'red.400' : undefined}
                  onChange={e => setGuestCount(p => ({ ...p, value: e.target.value, error: '' }))}
                  onBlur={() => setGuestCount(p => ({ ...p, touched: true, error: validateGuestCount(p.value) }))}
                />
              </FormField>

              <FormField label="Event date" error={date.error} touched={date.touched}>
                <Input
                  type="date"
                  min={today()}
                  value={date.value}
                  borderColor={date.touched && date.error ? 'red.400' : undefined}
                  onChange={e => setDate(p => ({ ...p, value: e.target.value, error: '' }))}
                  onBlur={() => setDate(p => ({ ...p, touched: true, error: validateDate(p.value) }))}
                />
              </FormField>

              <FormField label="Start time" error={time.error} touched={time.touched}>
                <Input
                  type="time"
                  value={time.value}
                  borderColor={time.touched && time.error ? 'red.400' : undefined}
                  onChange={e => setTime(p => ({ ...p, value: e.target.value, error: '' }))}
                  onBlur={() => setTime(p => ({ ...p, touched: true, error: validateTime(p.value) }))}
                />
              </FormField>

              <FormField label="Duration (hours)" error={duration.error} touched={duration.touched}>
                <Input
                  type="number"
                  placeholder="e.g. 3"
                  min={0.5}
                  step={0.5}
                  value={duration.value}
                  borderColor={duration.touched && duration.error ? 'red.400' : undefined}
                  onChange={e => setDuration(p => ({ ...p, value: e.target.value, error: '' }))}
                  onBlur={() => setDuration(p => ({ ...p, touched: true, error: validateDuration(p.value) }))}
                />
              </FormField>

              <Button
                type="submit"
                bg="brand.500"
                color="white"
                _hover={{ bg: 'brand.600' }}
                w="full"
                mt={1}
              >
                Submit Application
              </Button>
            </Stack>
          </form>
        </Card.Body>
      </Card.Root>
    </PageWrapper>
  );
}
