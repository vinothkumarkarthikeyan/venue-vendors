import React, { useState } from 'react';
import { Box, Button, Flex, Heading, Input, Stack, Text } from '@chakra-ui/react';
import { gql, useQuery, useMutation } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import { toaster } from '../utils/toaster';

const VENUES_QUERY = gql`
  query AdminVenues {
    venues { id name description address capacity isFeatured keywords vendorId discountPercent vendor { id username } }
    vendors { id username }
  }
`;
const ASSIGN_VENDOR   = gql`mutation AssignVendor($venueId: Int!, $vendorId: Int!) { assignVendorToVenue(venueId: $venueId, vendorId: $vendorId) { id vendorId vendor { username } } }`;
const TOGGLE_FEATURED = gql`mutation ToggleFeatured($id: Int!, $isFeatured: Boolean!) { toggleFeatured(id: $id, isFeatured: $isFeatured) { id isFeatured } }`;
const CREATE_VENUE    = gql`mutation CreateVenue($name: String!, $description: String!, $address: String!, $capacity: Int!, $imageUrl: String, $keywords: String, $vendorId: Int!) { createVenue(name: $name, description: $description, address: $address, capacity: $capacity, imageUrl: $imageUrl, keywords: $keywords, vendorId: $vendorId) { id name } }`;
const UPDATE_VENUE    = gql`mutation UpdateVenue($id: Int!, $name: String, $description: String, $address: String, $capacity: Int, $imageUrl: String, $keywords: String) { updateVenue(id: $id, name: $name, description: $description, address: $address, capacity: $capacity, imageUrl: $imageUrl, keywords: $keywords) { id name } }`;
const DELETE_VENUE    = gql`mutation DeleteVenue($id: Int!) { deleteVenue(id: $id) }`;
const NOTIFY_DISCOUNT = gql`mutation NotifyDiscount($venueId: Int!, $discountPercent: Float!) { notifyVenueDiscount(venueId: $venueId, discountPercent: $discountPercent) }`;
const CANCEL_DISCOUNT = gql`mutation CancelDiscount($venueId: Int!) { cancelVenueDiscount(venueId: $venueId) }`;

interface VenueFormState {
  name: string; description: string; address: string;
  capacity: string; imageUrl: string; keywords: string; vendorId: string;
}
const EMPTY: VenueFormState = { name: '', description: '', address: '', capacity: '', imageUrl: '', keywords: '', vendorId: '' };

const AdminVenuesPage: React.FC = () => {
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useQuery(VENUES_QUERY);
  const [assignVendor]   = useMutation(ASSIGN_VENDOR,   { onCompleted: () => refetch() });
  const [toggleFeatured] = useMutation(TOGGLE_FEATURED, { onCompleted: () => refetch() });
  const [createVenue]    = useMutation(CREATE_VENUE,    { onCompleted: () => { refetch(); setModalOpen(false); } });
  const [updateVenue]    = useMutation(UPDATE_VENUE,    { onCompleted: () => { refetch(); setModalOpen(false); } });
  const [deleteVenue]    = useMutation(DELETE_VENUE,    { onCompleted: () => { refetch(); setDeleteId(null); } });
  const [notifyDiscount] = useMutation(NOTIFY_DISCOUNT, { onCompleted: () => refetch() });
  const [cancelDiscount] = useMutation(CANCEL_DISCOUNT, { onCompleted: () => refetch() });

  const [modalOpen, setModalOpen]   = useState(false);
  const [editId, setEditId]         = useState<number | null>(null);
  const [form, setForm]             = useState<VenueFormState>(EMPTY);
  const [deleteId, setDeleteId]     = useState<number | null>(null);
  const [saving, setSaving]         = useState(false);
  const [notifying, setNotifying]   = useState<number | null>(null);

  const openAdd = () => { setEditId(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (v: any) => {
    setEditId(v.id);
    setForm({ name: v.name, description: v.description || '', address: v.address, capacity: String(v.capacity), imageUrl: v.imageUrl || '', keywords: v.keywords || '', vendorId: String(v.vendorId) });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const vars = { name: form.name, description: form.description, address: form.address, capacity: parseInt(form.capacity) || 0, imageUrl: form.imageUrl || null, keywords: form.keywords || null };
      if (editId) await updateVenue({ variables: { id: editId, ...vars } });
      else        await createVenue({ variables: { ...vars, vendorId: parseInt(form.vendorId) || 1 } });
    } finally { setSaving(false); }
  };

  const handleSendDiscount = async (venueId: number) => {
    setNotifying(venueId);
    try { 
      await notifyDiscount({ variables: { venueId, discountPercent: 45 } }); 
      toaster.create({ title: 'Alert Broadcasted', description: 'The 45% discount flash sale was sent successfully!', type: 'success' });
    } catch (e: any) {
      toaster.create({ title: 'Broadcast Failed', description: e.message, type: 'error' });
    } finally { setNotifying(null); }
  };

  const handleCancelDiscount = async (venueId: number) => {
    setNotifying(venueId);
    try {
      await cancelDiscount({ variables: { venueId } });
      toaster.create({ title: 'Alert Cancelled', description: 'The flash sale was reverted successfully.', type: 'info' });
    } catch (e: any) {
      toaster.create({ title: 'Cancel Failed', description: e.message, type: 'error' });
    } finally { setNotifying(null); }
  };

  if (loading) return <Box p={8}><Text>Loading venues...</Text></Box>;
  if (error)   return <Box p={8}><Text color="red.500">Failed to load venues.</Text></Box>;

  const venues  = data?.venues  || [];
  const vendors = data?.vendors || [];

  return (
    <Box p={8} maxW="1100px" mx="auto">
      <Flex justify="space-between" align="center" mb={6}>
        <Box>
          <Heading size="lg">Manage Venues</Heading>
          <Text color="gray.500" mt={0.5}>{venues.length} venues</Text>
        </Box>
        <Flex gap={3}>
          <Button variant="outline" onClick={() => navigate('/admin/dashboard')}>← Dashboard</Button>
          <Button bg="blue.500" color="white" _hover={{ bg: 'blue.600' }} onClick={openAdd}>+ Add Venue</Button>
        </Flex>
      </Flex>

      <Stack gap={3}>
        {venues.map((v: any) => (
          <Box key={v.id} bg="white" p={5} borderRadius="xl" boxShadow="md">
            <Flex justify="space-between" align="flex-start" wrap="wrap" gap={4}>
              <Box flex={1} minW="200px">
                <Flex align="center" gap={3} mb={0.5}>
                  <Text fontWeight="semibold" color="gray.800">{v.name}</Text>
                  {v.discountPercent > 0 && (
                    <Box px={2} py={0.5} bg="red.100" color="red.700" fontSize="xs" fontWeight="bold" borderRadius="full">
                      Active: {v.discountPercent}% OFF
                    </Box>
                  )}
                </Flex>
                <Text fontSize="sm" color="gray.500">{v.address}</Text>
                <Text fontSize="sm" color="gray.500">Capacity: {v.capacity}</Text>
                {v.keywords && <Text fontSize="xs" color="gray.400" mt={0.5}>{v.keywords}</Text>}
              </Box>
              <Flex direction="column" gap={2} minW="200px">
                {/* Vendor assignment */}
                <Flex align="center" gap={2}>
                  <Text fontSize="sm" color="gray.600" minW="60px">Vendor:</Text>
                  <select value={v.vendorId} style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid #E2E8F0', fontSize: 13, background: 'white' }}
                    onChange={(e) => assignVendor({ variables: { venueId: v.id, vendorId: parseInt(e.target.value) } })}>
                    {vendors.map((vn: any) => <option key={vn.id} value={vn.id}>{vn.username}</option>)}
                  </select>
                </Flex>
                {/* Featured toggle */}
                <Flex align="center" gap={2}>
                  <input type="checkbox" checked={v.isFeatured}
                    onChange={(e) => toggleFeatured({ variables: { id: v.id, isFeatured: e.target.checked } })}
                    style={{ cursor: 'pointer' }} />
                  <Text fontSize="sm" color="gray.600">Featured on landing page</Text>
                </Flex>
              </Flex>
              {/* Actions */}
              <Flex gap={2} wrap="wrap">
                <Button size="sm" variant="outline" onClick={() => openEdit(v)}>Edit</Button>
                <Button size="sm" colorScheme="red" variant="outline" onClick={() => setDeleteId(v.id)}>Delete</Button>
                {v.discountPercent > 0 ? (
                  <Button size="sm" bg="red.500" color="white" _hover={{ bg: 'red.600' }}
                    loading={notifying === v.id}
                    onClick={() => handleCancelDiscount(v.id)}>
                    Cancel Alert
                  </Button>
                ) : (
                  <Button size="sm" bg="orange.500" color="white" _hover={{ bg: 'orange.600' }}
                    loading={notifying === v.id}
                    onClick={() => handleSendDiscount(v.id)}>
                    45% Alert
                  </Button>
                )}
              </Flex>
            </Flex>
          </Box>
        ))}
      </Stack>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <Box position="fixed" inset={0} bg="rgba(0,0,0,0.5)" zIndex={1000}
          display="flex" alignItems="center" justifyContent="center" onClick={() => setModalOpen(false)}>
          <Box bg="white" borderRadius="xl" p={6} w="90%" maxW="500px" maxH="90vh" overflowY="auto"
            onClick={(e) => e.stopPropagation()}>
            <Flex justify="space-between" mb={4}>
              <Heading size="md">{editId ? 'Edit Venue' : 'Add Venue'}</Heading>
              <Button size="sm" variant="ghost" onClick={() => setModalOpen(false)}>✕</Button>
            </Flex>
            <Stack gap={3}>
              {['name', 'description', 'address', 'imageUrl', 'keywords'].map((field) => (
                <Box key={field}>
                  <Text fontSize="sm" fontWeight="medium" mb={1} textTransform="capitalize">{field}</Text>
                  <Input value={(form as any)[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} placeholder={field} />
                </Box>
              ))}
              <Box>
                <Text fontSize="sm" fontWeight="medium" mb={1}>Capacity</Text>
                <Input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
              </Box>
              {!editId && (
                <Box>
                  <Text fontSize="sm" fontWeight="medium" mb={1}>Vendor</Text>
                  <select value={form.vendorId} onChange={(e) => setForm({ ...form, vendorId: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 14 }}>
                    <option value="">Select vendor</option>
                    {vendors.map((vn: any) => <option key={vn.id} value={vn.id}>{vn.username}</option>)}
                  </select>
                </Box>
              )}
              <Flex gap={3} mt={2}>
                <Button flex={1} variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
                <Button flex={1} bg="blue.500" color="white" _hover={{ bg: 'blue.600' }}
                  loading={saving} onClick={handleSave}>Save</Button>
              </Flex>
            </Stack>
          </Box>
        </Box>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <Box position="fixed" inset={0} bg="rgba(0,0,0,0.5)" zIndex={1000}
          display="flex" alignItems="center" justifyContent="center" onClick={() => setDeleteId(null)}>
          <Box bg="white" borderRadius="xl" p={6} maxW="380px" w="90%" onClick={(e) => e.stopPropagation()}>
            <Heading size="md" mb={2}>Delete Venue</Heading>
            <Text fontSize="sm" color="gray.500" mb={5}>This will permanently delete the venue. Cannot be undone.</Text>
            <Flex gap={3}>
              <Button flex={1} variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
              <Button flex={1} bg="red.500" color="white" _hover={{ bg: 'red.600' }}
                onClick={() => deleteVenue({ variables: { id: deleteId } })}>Delete</Button>
            </Flex>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default AdminVenuesPage;
