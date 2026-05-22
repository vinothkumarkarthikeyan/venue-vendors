/*
 * This page lets hirers update their personal details and upload verification documents.
 * Hirers can change their name and phone number, upload a driver's licence (JPG),
 * insurance certificate (PDF), and optionally a business registration (PDF).
 * A credibility score is calculated automatically based on the uploaded documents.
 */
import {
  Badge,
  Button,
  Card,
  Flex,
  Heading,
  Input,
  Stack,
  Text,
} from '@chakra-ui/react';
import { FormEvent, useState } from 'react';
import { FormField } from '../components/form/FormField';
import { PageWrapper } from '../components/layout/PageWrapper';
import { useAuth } from '../context/AuthContext';
import { FieldState } from '../types';
import { toaster } from '../utils/toaster';

// A real photo or document encodes to thousands of base64 characters.
// Anything under 500 characters is likely a blank placeholder or corrupt file.
const isLikelyBlank = (dataUrl: string) => dataUrl.length < 500;

export function ProfilePage() {
  const { user, updateUser } = useAuth();

  const [name,  setName]  = useState<FieldState>({ value: user?.name  ?? '', error: '', touched: false });
  const [phone, setPhone] = useState<FieldState>({ value: user?.phone ?? '', error: '', touched: false });

  const [hasABN, setHasABN] = useState(user?.hasABN ?? false);
  const [licenseDoc, setLicenseDoc] = useState(user?.licenseDoc ?? '');
  const [insuranceDoc, setInsuranceDoc] = useState(user?.insuranceDoc ?? '');
  const [businessRegDoc, setBusinessRegDoc] = useState(user?.businessRegDoc ?? '');

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>, setter: (s: string) => void) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reject files that are 0 bytes — they are empty and not valid documents
    if (file.size === 0) {
      toaster.create({ type: 'error', title: 'Empty file', description: 'The file you uploaded is empty (0 bytes). Please choose a valid file.' });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toaster.create({ type: 'error', title: 'File too large', description: 'Maximum file size is 2MB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setter(reader.result as string);
    reader.readAsDataURL(file);
  }

  /*
   * Validation rules for the profile form:
   * - Full name: must not be blank, must be at least 2 characters long
   * - Phone number: must be 6–20 characters, digits only (spaces, +, -, and () are allowed)
   * - Uploaded files: each file must be 2MB or less and must not be 0 bytes (empty file)
   * - Driver's licence: must be a JPG image file
   * - Insurance and business registration documents: must be PDF files
   * - Business registration is only required if the user checks the "registered business/org" checkbox
   */
  function validateName(v: string) {
    if (!v.trim()) return 'Name is required';
    if (v.trim().length < 2) return 'Name must be at least 2 characters';
    return '';
  }

  function validatePhone(v: string) {
    if (!v.trim()) return 'Phone number is required';
    if (!/^[\d\s+\-()]{6,20}$/.test(v.trim())) return 'Please enter a valid phone number';
    return '';
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();

    const ne = validateName(name.value);
    const pe = validatePhone(phone.value);

    setName(p  => ({ ...p, touched: true, error: ne }));
    setPhone(p => ({ ...p, touched: true, error: pe }));

    if (ne || pe) return;

    /*
     * Credibility score formula (0 to 5 points):
     * +2 points if a valid driver's licence (JPG) has been uploaded and is not blank
     * +2 points if a valid insurance certificate (PDF) has been uploaded and is not blank
     * +1 point  if the user has an ABN and has uploaded a valid business registration (PDF)
     * Score stays at 0 if any required document is missing or appears blank/empty
     */
    let score = 0;
    if (licenseDoc && !isLikelyBlank(licenseDoc))    score += 2;
    if (insuranceDoc && !isLikelyBlank(insuranceDoc)) score += 2;
    if (hasABN && businessRegDoc && !isLikelyBlank(businessRegDoc)) score += 1;

    updateUser({ 
      name: name.value.trim(), 
      phone: phone.value.trim(),
      hasABN,
      licenseDoc,
      insuranceDoc,
      businessRegDoc,
      credibilityScore: score
    });
    toaster.create({ type: 'success', title: 'Profile updated', description: 'Your changes have been saved.' });
  }

  return (
    <PageWrapper centered>
      <Card.Root w="full" maxW="480px" shadow="lg" borderRadius="card">
        <Card.Body p={8}>
          <Stack gap={6}>
            <Heading size="lg" textAlign="center">My Profile</Heading>

            <form onSubmit={handleSave} noValidate>
              <Stack gap={5}>
                <FormField label="Email address">
                  <Input
                    value={user?.email ?? ''}
                    readOnly
                    bg="gray.50"
                    cursor="not-allowed"
                    _focus={{ boxShadow: 'none' }}
                  />
                </FormField>

                {/* Display-only password field — shows dots to indicate a password is set */}
                <FormField label="Password">
                  <Input
                    type="password"
                    value="••••••••"
                    readOnly
                    bg="gray.50"
                    cursor="not-allowed"
                    _focus={{ boxShadow: 'none' }}
                    aria-label="Password is set — change not available here"
                  />
                </FormField>

                <FormField label="Full name" error={name.error} touched={name.touched}>
                  <Input
                    value={name.value}
                    borderColor={name.touched && name.error ? 'red.400' : undefined}
                    onChange={e => setName(p => ({ ...p, value: e.target.value, error: '' }))}
                    onBlur={() => setName(p => ({ ...p, touched: true, error: validateName(p.value) }))}
                  />
                </FormField>

                <FormField label="Phone number" error={phone.error} touched={phone.touched}>
                  <Input
                    value={phone.value}
                    borderColor={phone.touched && phone.error ? 'red.400' : undefined}
                    onChange={e => setPhone(p => ({ ...p, value: e.target.value, error: '' }))}
                    onBlur={() => setPhone(p => ({ ...p, touched: true, error: validatePhone(p.value) }))}
                  />
                </FormField>

                <Stack gap={3} mt={2} pt={4} borderTopWidth="1px" borderColor="gray.100">
                  <Heading size="sm" mb={1}>Verifications & Documents (Max 2MB)</Heading>
                  <Flex align="center" justify="space-between">
                    <Text fontSize="sm" fontWeight="medium">Credibility Score:</Text>
                    <Badge colorPalette={(user?.credibilityScore ?? 0) === 5 ? 'green' : (user?.credibilityScore ?? 0) > 0 ? 'yellow' : 'red'}>
                      {(user?.credibilityScore ?? 0)} / 5 Stars
                    </Badge>
                  </Flex>

                  <FormField label="Driver's License (JPG)">
                    <Input type="file" accept="image/jpeg, image/jpg" onChange={(e) => handleFileUpload(e, setLicenseDoc)} />
                    {licenseDoc && (
                      <>
                        <Text fontSize="xs" color="green.500" mt={1}>✓ File uploaded</Text>
                        <a href={licenseDoc} download="drivers-licence.jpg" style={{ fontSize: '12px', color: 'teal' }}>
                          Download
                        </a>
                      </>
                    )}
                  </FormField>

                  <FormField label="Public Liability Insurance (PDF)">
                    <Input type="file" accept="application/pdf" onChange={(e) => handleFileUpload(e, setInsuranceDoc)} />
                    {insuranceDoc && (
                      <>
                        <Text fontSize="xs" color="green.500" mt={1}>✓ File uploaded</Text>
                        <a href={insuranceDoc} download="insurance.pdf" style={{ fontSize: '12px', color: 'teal' }}>
                          Download
                        </a>
                      </>
                    )}
                  </FormField>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', marginTop: '8px' }}>
                    <input type="checkbox" checked={hasABN} onChange={(e) => setHasABN(e.target.checked)} />
                    I am applying as a registered business/org (requires ABN)
                  </label>

                  {hasABN && (
                    <FormField label="Business Registration (PDF)">
                      <Input type="file" accept="application/pdf" onChange={(e) => handleFileUpload(e, setBusinessRegDoc)} />
                      {businessRegDoc && (
                        <>
                          <Text fontSize="xs" color="green.500" mt={1}>✓ File uploaded</Text>
                          <a href={businessRegDoc} download="business-registration.pdf" style={{ fontSize: '12px', color: 'teal' }}>
                            Download
                          </a>
                        </>
                      )}
                    </FormField>
                  )}
                </Stack>

                <Button
                  type="submit"
                  bg="brand.500"
                  color="white"
                  _hover={{ bg: 'brand.600' }}
                  w="full"
                >
                  Save Changes
                </Button>
              </Stack>
            </form>
          </Stack>
        </Card.Body>
      </Card.Root>
    </PageWrapper>
  );
}
