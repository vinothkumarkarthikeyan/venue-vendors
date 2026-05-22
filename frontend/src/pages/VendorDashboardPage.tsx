/*
 * This page shows all booking applications received across the vendor's venues.
 * The vendor can accept or reject each application, sort applicants by their
 * credibility score, and save private notes about individual hirers.
 */
import {
  Badge,
  Box,
  Button,
  Card,
  Dialog,
  Flex,
  Heading,
  HStack,
  NativeSelect,
  Stack,
  Table,
  Text,
  Textarea,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useAuth } from '../context/AuthContext';
import { Application, ApplicationStatus, User, Venue } from '../types';
import {
  getApplications,
  getUsers,
  getVenues,
  setApplications,
  setUsers,
} from '../utils/localStorage';
import { toaster } from '../utils/toaster';

export function VendorDashboardPage() {
  const { user } = useAuth();
  const [allApps, setAllApps] = useState<Application[]>([]);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [users, setAllUsers] = useState<User[]>([]);
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  
  // Comment modal state
  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [selectedHirer, setSelectedHirer] = useState<User | null>(null);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    reload();
  }, []);

  function reload() {
    setAllApps(getApplications());
    setVenues(getVenues());
    setAllUsers(getUsers());
  }

  if (!user || user.role !== 'vendor') return null;

  const vendorVenues = venues.filter((v) => v.vendorId === user.id);
  const vendorVenueIds = vendorVenues.map((v) => v.id);

  const vendorApps = allApps.filter((a) => vendorVenueIds.includes(a.venueId));

  // Join Hirer and Venue info
  const appsWithDetails = vendorApps.map((a) => {
    const hirer = users.find((u) => u.id === a.hirerId);
    const venue = vendorVenues.find((v) => v.id === a.venueId);
    return { ...a, hirer, venue };
  });

  // Sort by credibility score
  const sortedApps = appsWithDetails.sort((a, b) => {
    const scoreA = a.hirer?.credibilityScore ?? 0;
    const scoreB = b.hirer?.credibilityScore ?? 0;
    if (sortOrder === 'desc') return scoreB - scoreA;
    return scoreA - scoreB;
  });

  /*
   * Validation rules for the vendor dashboard:
   * - Only the vendor who owns the venue can see and change an application's status
   * - An application can only be accepted or rejected — it cannot go back to pending once changed
   * - Notes/comments can be saved for any applicant — the comment field is optional (can be empty)
   */
  function handleStatusChange(appId: string, status: ApplicationStatus) {
    const updated = getApplications().map((a) =>
      a.id === appId ? { ...a, status } : a
    );
    setApplications(updated);
    reload();
    toaster.create({ title: 'Status updated', type: 'success' });
  }

  function openCommentModal(hirer: User | undefined) {
    if (!hirer) return;
    setSelectedHirer(hirer);
    setCommentText(hirer.vendorComment ?? '');
    setCommentModalOpen(true);
  }

  function saveComment() {
    if (!selectedHirer) return;
    const updatedUsers = getUsers().map((u) =>
      u.id === selectedHirer.id ? { ...u, vendorComment: commentText.trim() } : u
    );
    setUsers(updatedUsers);
    reload();
    setCommentModalOpen(false);
    toaster.create({ title: 'Comment saved', type: 'success' });
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'accepted': return <Badge colorPalette="green">Accepted</Badge>;
      case 'rejected': return <Badge colorPalette="red">Rejected</Badge>;
      default: return <Badge colorPalette="orange">Pending</Badge>;
    }
  };

  return (
    <PageWrapper>
      <Stack gap={6}>
        <Flex justify="space-between" align="center" flexWrap="wrap" gap={4}>
          <Heading size="xl">Application Dashboard</Heading>
          <HStack>
            <Text fontSize="sm" fontWeight="medium">Sort by Credibility:</Text>
            <NativeSelect.Root size="sm" w="120px">
              <NativeSelect.Field 
                value={sortOrder} 
                onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              >
                <option value="desc">Highest First</option>
                <option value="asc">Lowest First</option>
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </HStack>
        </Flex>

        <Card.Root>
          {sortedApps.length === 0 ? (
            <Card.Body p={8} textAlign="center" color="gray.500">
              No applications received yet.
            </Card.Body>
          ) : (
            <Box overflowX="auto">
              <Table.Root size="sm" striped interactive>
                <Table.Header>
                  <Table.Row>
                    <Table.ColumnHeader>Applicant</Table.ColumnHeader>
                    <Table.ColumnHeader>Credibility</Table.ColumnHeader>
                    <Table.ColumnHeader>Venue</Table.ColumnHeader>
                    <Table.ColumnHeader>Event Details</Table.ColumnHeader>
                    <Table.ColumnHeader>Status</Table.ColumnHeader>
                    <Table.ColumnHeader>Actions</Table.ColumnHeader>
                    <Table.ColumnHeader>Notes</Table.ColumnHeader>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {sortedApps.map((item) => (
                    <Table.Row key={item.id}>
                      <Table.Cell>
                        <Text fontWeight="semibold">{item.hirer?.name || 'Unknown'}</Text>
                        <Text fontSize="xs" color="gray.500">{item.hirer?.email}</Text>
                      </Table.Cell>
                      <Table.Cell>
                        <Flex gap={1} align="center">
                          <Text fontWeight="bold" color="yellow.500">★</Text>
                          <Text>{item.hirer?.credibilityScore ?? 0} / 5</Text>
                        </Flex>
                      </Table.Cell>
                      <Table.Cell>
                        <Text>{item.venue?.name}</Text>
                        <Text fontSize="xs" color="gray.500">{item.date} @ {item.time}</Text>
                      </Table.Cell>
                      <Table.Cell>
                        <Text>{item.eventName}</Text>
                        <Text fontSize="xs" color="gray.500">{item.guestCount} guests, {item.duration}h</Text>
                      </Table.Cell>
                      <Table.Cell>
                        {getStatusBadge(item.status)}
                      </Table.Cell>
                      <Table.Cell>
                        <HStack gap={2}>
                          {item.status !== 'accepted' && (
                            <Button size="xs" colorScheme="green" onClick={() => handleStatusChange(item.id, 'accepted')}>
                              Accept
                            </Button>
                          )}
                          {item.status !== 'rejected' && (
                            <Button size="xs" colorScheme="red" variant="outline" onClick={() => handleStatusChange(item.id, 'rejected')}>
                              Reject
                            </Button>
                          )}
                        </HStack>
                      </Table.Cell>
                      <Table.Cell>
                        <Button 
                          size="xs" 
                          variant="ghost" 
                          onClick={() => openCommentModal(item.hirer)}
                          title="Add/Edit Note"
                        >
                          ✏️
                        </Button>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            </Box>
          )}
        </Card.Root>

        {/* Note Modal */}
        <Dialog.Root open={commentModalOpen} onOpenChange={(e: any) => setCommentModalOpen(e.open)}>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Notes on {selectedHirer?.name}</Dialog.Title>
              <Dialog.Description>
                Add private notes or feedback about this applicant.
              </Dialog.Description>
            </Dialog.Header>
            <Dialog.Body>
              <Textarea 
                placeholder="E.g., Left the venue messy last time..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                rows={5}
              />
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="outline" onClick={() => setCommentModalOpen(false)}>Cancel</Button>
              <Button onClick={saveComment} bg="brand.500" color="white" _hover={{ bg: 'brand.600' }}>💾 Save</Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Root>

      </Stack>
    </PageWrapper>
  );
}
