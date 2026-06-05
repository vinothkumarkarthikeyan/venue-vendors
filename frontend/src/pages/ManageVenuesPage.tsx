import {
  Box, Button, Flex, Heading, Input, SimpleGrid,
  Spinner, Stack, Text,
} from '@chakra-ui/react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { venueApi } from '../api/venueApi';
import { Venue } from '../types';

const PRESET_KEYWORDS = ['tennis', 'dinner', 'classical music', 'rock concert', 'birthday', 'wedding'];
const isValidUrl = (u: string) => { try { new URL(u); return true; } catch { return false; } };

interface VenueForm {
  name: string; description: string; address: string;
  capacity: string; imageUrl: string; keywords: string[];
}

const EMPTY_FORM: VenueForm = {
  name: '', description: '', address: '', capacity: '', imageUrl: '', keywords: [],
};

function validateForm(f: VenueForm): Record<string, string> {
  const e: Record<string, string> = {};
  if (!f.name.trim())        e.name        = 'Name is required';
  if (!f.description.trim()) e.description = 'Description is required';
  if (!f.address.trim())     e.address     = 'Address is required';
  if (!f.capacity || isNaN(Number(f.capacity)) || Number(f.capacity) <= 0 || !Number.isInteger(Number(f.capacity)))
    e.capacity = 'Capacity must be a positive integer';
  if (f.imageUrl && !isValidUrl(f.imageUrl))
    e.imageUrl = 'Must be a valid URL';
  return e;
}

interface ModalProps {
  title: string;
  form: VenueForm;
  errors: Record<string, string>;
  saving: boolean;
  onChange: (f: VenueForm) => void;
  onSave: () => void;
  onClose: () => void;
}

function VenueModal({ title, form, errors, saving, onChange, onSave, onClose }: ModalProps) {
  const toggleKw = (kw: string) =>
    onChange({
      ...form,
      keywords: form.keywords.includes(kw)
        ? form.keywords.filter((k) => k !== kw)
        : [...form.keywords, kw],
    });

  return (
    <Box position="fixed" inset={0} bg="rgba(0,0,0,0.5)" zIndex={1000}
      display="flex" alignItems="center" justifyContent="center"
      onClick={onClose}>
      <Box bg="white" borderRadius="xl" p={6} w="90%" maxW="520px"
        maxH="90vh" overflowY="auto" onClick={(e) => e.stopPropagation()}>
        <Flex justify="space-between" align="center" mb={5}>
          <Heading size="md" color="gray.800">{title}</Heading>
          <Button size="sm" variant="ghost" onClick={onClose}>✕</Button>
        </Flex>
        <Stack gap={4}>
          <Box>
            <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>Venue Name *</Text>
            <Input value={form.name} onChange={(e) => onChange({ ...form, name: e.target.value })} placeholder="e.g. Skyline Rooftop" />
            {errors.name && <Text fontSize="xs" color="red.500" mt={1}>{errors.name}</Text>}
          </Box>
          <Box>
            <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>Description *</Text>
            <textarea value={form.description}
              onChange={(e) => onChange({ ...form, description: e.target.value })}
              placeholder="Describe the venue..."
              style={{ width: '100%', minHeight: 80, padding: '8px 12px', borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 14, resize: 'vertical', fontFamily: 'inherit', outline: 'none' }} />
            {errors.description && <Text fontSize="xs" color="red.500" mt={1}>{errors.description}</Text>}
          </Box>
          <Box>
            <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>Address *</Text>
            <Input value={form.address} onChange={(e) => onChange({ ...form, address: e.target.value })} placeholder="e.g. 1 Collins Street, Melbourne VIC 3000" />
            {errors.address && <Text fontSize="xs" color="red.500" mt={1}>{errors.address}</Text>}
          </Box>
          <Box>
            <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>Capacity (guests) *</Text>
            <Input type="number" value={form.capacity} onChange={(e) => onChange({ ...form, capacity: e.target.value })} placeholder="e.g. 120" min={1} />
            {errors.capacity && <Text fontSize="xs" color="red.500" mt={1}>{errors.capacity}</Text>}
          </Box>
          <Box>
            <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>Image URL (Unsplash)</Text>
            <Input value={form.imageUrl} onChange={(e) => onChange({ ...form, imageUrl: e.target.value })} placeholder="https://images.unsplash.com/..." />
            {errors.imageUrl && <Text fontSize="xs" color="red.500" mt={1}>{errors.imageUrl}</Text>}
          </Box>
          <Box>
            <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={2}>Keywords</Text>
            <Flex gap={2} wrap="wrap">
              {PRESET_KEYWORDS.map((kw) => (
                <Box key={kw} px={3} py={1} borderRadius="full" fontSize="sm" fontWeight="medium"
                  cursor="pointer" userSelect="none" transition="all 0.15s"
                  bg={form.keywords.includes(kw) ? 'brand.500' : 'gray.100'}
                  color={form.keywords.includes(kw) ? 'white' : 'gray.600'}
                  onClick={() => toggleKw(kw)}>
                  {kw}
                </Box>
              ))}
            </Flex>
          </Box>
          <Flex gap={3} mt={2}>
            <Button flex={1} variant="outline" onClick={onClose}>Cancel</Button>
            <Button flex={1} bg="brand.500" color="white" _hover={{ bg: 'brand.600' }}
              onClick={onSave} loading={saving} loadingText="Saving...">
              Save Venue
            </Button>
          </Flex>
        </Stack>
      </Box>
    </Box>
  );
}

type VenueWithSlots = Venue & { timeslots?: { id: number }[] };

export function ManageVenuesPage() {
  const navigate = useNavigate();
  const [venues, setVenues] = useState<VenueWithSlots[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<VenueWithSlots | null>(null);
  const [form, setForm] = useState<VenueForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [serverError, setServerError] = useState('');

  const load = () => venueApi.getMyVenues().then((r) => setVenues(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditTarget(null); setForm(EMPTY_FORM); setErrors({}); setServerError(''); setModalOpen(true);
  };
  const openEdit = (v: VenueWithSlots) => {
    setEditTarget(v);
    setForm({ name: v.name, description: v.description, address: v.address, capacity: String(v.capacity), imageUrl: v.imageUrl || '', keywords: [...v.keywords] });
    setErrors({}); setServerError(''); setModalOpen(true);
  };

  const handleSave = async () => {
    const errs = validateForm(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setSaving(true); setServerError('');
    try {
      const payload = { name: form.name, description: form.description, address: form.address, capacity: Number(form.capacity), imageUrl: form.imageUrl || undefined, keywords: form.keywords };
      if (editTarget) await venueApi.updateVenue(editTarget.id, payload as any);
      else             await venueApi.createVenue(payload as any);
      setModalOpen(false); load();
    } catch (err: any) {
      setServerError(err.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try { await venueApi.deleteVenue(deleteId); setDeleteId(null); load(); }
    catch (err: any) { setServerError(err.response?.data?.error || 'Failed to delete venue. Please try again.'); } finally { setDeleting(false); }
  };

  return (
    <Box px={{ base: 4, md: 8 }} py={8} maxW="960px" mx="auto">
      <Flex justify="space-between" align="center" mb={6}>
        <Box>
          <Heading size="lg" color="gray.800">My Venues</Heading>
          <Text color="gray.500" mt={0.5}>{venues.length} venue{venues.length !== 1 ? 's' : ''}</Text>
        </Box>
        <Button bg="brand.500" color="white" _hover={{ bg: 'brand.600' }} onClick={openAdd}>
          + Add Venue
        </Button>
      </Flex>

      {loading ? (
        <Flex justify="center" py={20}><Spinner size="xl" color="brand.500" /></Flex>
      ) : venues.length === 0 ? (
        <Box bg="white" p={10} borderRadius="xl" shadow="apple" textAlign="center">
          <Text fontSize="2xl" mb={3}>🏛️</Text>
          <Text fontWeight="semibold" color="gray.700" mb={1}>No venues yet</Text>
          <Text fontSize="sm" color="gray.500">Add your first venue to get started.</Text>
        </Box>
      ) : (
        <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} gap={6}>
          {venues.map((v) => (
            <Box key={v.id} bg="white" borderRadius="xl" shadow="apple" overflow="hidden"
              transition="all 0.2s" _hover={{ shadow: 'appleHov' }}>
              {v.imageUrl && (
                <Box h="150px" overflow="hidden">
                  <img src={v.imageUrl} alt={v.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </Box>
              )}
              <Box p={5}>
                <Stack gap={2}>
                  <Heading size="sm" color="gray.800">{v.name}</Heading>
                  <Text fontSize="sm" color="gray.500">{v.address}</Text>
                  <Flex gap={4}>
                    <Text fontSize="sm" color="gray.600"><Box as="span" fontWeight="medium">{v.capacity}</Box> guests</Text>
                    <Text fontSize="sm" color="gray.600"><Box as="span" fontWeight="medium">{v.timeslots?.length ?? 0}</Box> slots</Text>
                  </Flex>
                  <Flex gap={1} wrap="wrap">
                    {v.keywords.map((kw) => (
                      <Box key={kw} px={2} py={0.5} bg="brand.50" color="brand.700" fontSize="xs" fontWeight="medium" borderRadius="full">{kw}</Box>
                    ))}
                  </Flex>
                  <Stack gap={2} mt={2}>
                    <Button size="sm" bg="brand.500" color="white" _hover={{ bg: 'brand.600' }}
                      onClick={() => navigate(`/vendor/venues/${v.id}/timeslots`)}>
                      Manage Timeslots
                    </Button>
                    <Flex gap={2}>
                      <Button size="sm" flex={1} variant="outline" onClick={() => openEdit(v)}>Edit</Button>
                      <Button size="sm" flex={1} colorScheme="red" variant="outline"
                        onClick={() => setDeleteId(v.id)}>Delete</Button>
                    </Flex>
                  </Stack>
                </Stack>
              </Box>
            </Box>
          ))}
        </SimpleGrid>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <VenueModal
          title={editTarget ? 'Edit Venue' : 'Add Venue'}
          form={form} errors={{ ...errors, ...(serverError ? { server: serverError } : {}) }}
          saving={saving}
          onChange={setForm} onSave={handleSave} onClose={() => setModalOpen(false)}
        />
      )}


      {/* Delete Confirm */}
      {deleteId && (
        <Box position="fixed" inset={0} bg="rgba(0,0,0,0.5)" zIndex={1000}
          display="flex" alignItems="center" justifyContent="center"
          onClick={() => setDeleteId(null)}>
          <Box bg="white" borderRadius="xl" p={6} w="90%" maxW="380px" onClick={(e) => e.stopPropagation()}>
            <Heading size="md" color="gray.800" mb={2}>Delete Venue</Heading>
            <Text fontSize="sm" color="gray.500" mb={3}>
              This will permanently delete the venue and all its timeslots and bookings. This cannot be undone.
            </Text>
            {serverError && (
              <Box bg="red.50" border="1px solid" borderColor="red.300" p={3} borderRadius="md" mb={3}>
                <Text fontSize="sm" color="red.600">{serverError}</Text>
              </Box>
            )}
            <Flex gap={3}>
              <Button flex={1} variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
              <Button flex={1} bg="red.500" color="white" _hover={{ bg: 'red.600' }}
                onClick={handleDelete} loading={deleting} loadingText="Deleting...">
                Delete
              </Button>
            </Flex>
          </Box>
        </Box>
      )}
    </Box>
  );
}
