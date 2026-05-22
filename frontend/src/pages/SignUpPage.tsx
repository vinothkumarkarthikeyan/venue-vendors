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
import { FormEvent, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';
import { toaster } from '../utils/toaster';
import { EyeIcon, EyeOffIcon } from '../components/ui/icons';
import { empty, touch } from '../utils/formUtils';
import { RoleSelector } from '../components/form/RoleSelector';
import { isValidEmail, validatePassword } from '../utils/validation';
import type { FieldState } from '../types';

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function SignUpPage() {
  const { signUp } = useAuth();

  const [name, setName] = useState<FieldState>(empty());
  const [email, setEmail] = useState<FieldState>(empty());
  const [phone, setPhone] = useState<FieldState>(empty());
  const [role, setRole] = useState<UserRole>('hirer');
  const [password, setPassword] = useState<FieldState>(empty());
  const [confirm, setConfirm] = useState<FieldState>(empty());
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  // ── Validators ────────────────────────────────────────────────────────────
  /*
   * Validation rules for the sign-up form:
   * - Full name: at least 2 characters, cannot be blank
   * - Email: must follow the format "something@domain.com"
   * - Phone: at least 8 digits (ignoring spaces and symbols like +, -, parentheses)
   * - Password: at least 8 characters, must include one uppercase letter,
   *             one lowercase letter, one number, and one special character
   * - Confirm password: must exactly match the password field
   * - Role: must select either Hirer or Vendor (defaults to Hirer)
   */

  const validateName = (v: string) =>
    v.trim().length < 2 ? 'Full name must be at least 2 characters' : '';

  const validateEmail = (v: string) => {
    if (!v.trim()) return 'Email is required';
    if (!isValidEmail(v)) return 'Please enter a valid email address';
    return '';
  };

  const validatePhone = (v: string) => {
    const digits = v.replace(/\D/g, '');
    if (!v.trim()) return 'Phone number is required';
    if (digits.length < 8) return 'Please enter a valid phone number';
    return '';
  };

  const validatePw = (v: string) => {
    if (!v) return 'Password is required';
    const result = validatePassword(v);
    return result.valid ? '' : result.errors[0];
  };

  const validateConfirm = (v: string, pw: string) => {
    if (!v) return 'Please confirm your password';
    if (v !== pw) return 'Passwords do not match';
    return '';
  };

  // ── Submit ────────────────────────────────────────────────────────────────

  function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const nameErr = validateName(name.value);
    const emailErr = validateEmail(email.value);
    const phoneErr = validatePhone(phone.value);
    const pwErr = validatePw(password.value);
    const confirmErr = validateConfirm(confirm.value, password.value);

    setName(touch(name, nameErr));
    setEmail(touch(email, emailErr));
    setPhone(touch(phone, phoneErr));
    setPassword(touch(password, pwErr));
    setConfirm(touch(confirm, confirmErr));

    if (nameErr || emailErr || phoneErr || pwErr || confirmErr) return;

    setLoading(true);

    setTimeout(() => {
      const result = signUp({
        name: name.value,
        email: email.value,
        phone: phone.value,
        role,
        password: password.value,
      });

      setLoading(false);

      if (result === 'email_taken') {
        setEmail(touch(email, 'This email is already registered'));
        toaster.create({
          type: 'error',
          title: 'Email already in use',
          description: 'Try signing in instead, or use a different email.',
        });
        return;
      }

      toaster.create({
        type: 'success',
        title: 'Account created!',
        description: `Welcome to Venue Vendors. You're signed in as a ${role}.`,
      });
      // Navigate to appropriate page based on role
      if (role === 'vendor') {
        window.location.hash = '#vendor-dashboard';
      } else {
        window.location.hash = '#venues';
      }
    }, 300);
  }

  // ── Field helpers ─────────────────────────────────────────────────────────

  function fieldBorderColor(f: FieldState) {
    return f.touched && f.error ? 'red.400' : undefined;
  }

  function fieldFocus(f: FieldState) {
    return {
      borderColor: f.touched && f.error ? 'red.400' : 'brand.500',
      boxShadow: f.touched && f.error
        ? '0 0 0 1px var(--chakra-colors-red-400)'
        : '0 0 0 1px var(--chakra-colors-brand-500)',
    };
  }

  function FieldError({ f }: { f: FieldState }) {
    if (!f.touched || !f.error) return null;
    return <Text fontSize="xs" color="red.500" mt={1}>{f.error}</Text>;
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <Flex align="center" justify="center" minH="calc(100vh - 160px)" px={4} py={12}>
      <Card.Root w="full" maxW="480px" shadow="lg" borderRadius="card">
        <Card.Body p={8}>
          <Stack gap={6}>
            {/* Heading */}
            <Box textAlign="center">
              <Heading size="lg" mb={1}>Create an Account</Heading>
              <Text color="gray.500" fontSize="sm">
                Join Melbourne's Venue Marketplace
              </Text>
            </Box>

            <form onSubmit={handleSubmit} noValidate>
              <Stack gap={5}>

                {/* Full Name */}
                <Box>
                  <Text fontSize="sm" fontWeight="medium" mb={1.5} color="gray.700">
                    Full name
                  </Text>
                  <Input
                    placeholder="Jane Smith"
                    value={name.value}
                    onChange={(e) => setName((p) => ({ ...p, value: e.target.value, error: '' }))}
                    onBlur={() => setName((p) => touch(p, validateName(p.value)))}
                    borderColor={fieldBorderColor(name)}
                    _focus={fieldFocus(name)}
                    autoComplete="name"
                  />
                  <FieldError f={name} />
                </Box>

                {/* Email */}
                <Box>
                  <Text fontSize="sm" fontWeight="medium" mb={1.5} color="gray.700">
                    Email address
                  </Text>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email.value}
                    onChange={(e) => setEmail((p) => ({ ...p, value: e.target.value, error: '' }))}
                    onBlur={() => setEmail((p) => touch(p, validateEmail(p.value)))}
                    borderColor={fieldBorderColor(email)}
                    _focus={fieldFocus(email)}
                    autoComplete="email"
                  />
                  <FieldError f={email} />
                </Box>

                {/* Phone */}
                <Box>
                  <Text fontSize="sm" fontWeight="medium" mb={1.5} color="gray.700">
                    Phone number
                  </Text>
                  <Input
                    type="tel"
                    placeholder="04XX XXX XXX"
                    value={phone.value}
                    onChange={(e) => setPhone((p) => ({ ...p, value: e.target.value, error: '' }))}
                    onBlur={() => setPhone((p) => touch(p, validatePhone(p.value)))}
                    borderColor={fieldBorderColor(phone)}
                    _focus={fieldFocus(phone)}
                    autoComplete="tel"
                  />
                  <FieldError f={phone} />
                </Box>

                {/* Role */}
                <Box>
                  <Text fontSize="sm" fontWeight="medium" mb={1.5} color="gray.700">
                    I am a…
                  </Text>
                  <RoleSelector value={role} onChange={setRole} />
                </Box>

                {/* Password */}
                <Box>
                  <Text fontSize="sm" fontWeight="medium" mb={1.5} color="gray.700">
                    Password
                  </Text>
                  <Flex position="relative" align="center">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Min. 8 chars with uppercase, number & symbol"
                      value={password.value}
                      onChange={(e) => {
                        setPassword((p) => ({ ...p, value: e.target.value, error: '' }));
                        // Re-validate confirm if already touched
                        if (confirm.touched) {
                          setConfirm((p) => touch(p, validateConfirm(p.value, e.target.value)));
                        }
                      }}
                      onBlur={() => setPassword((p) => touch(p, validatePw(p.value)))}
                      pr={10}
                      borderColor={fieldBorderColor(password)}
                      _focus={fieldFocus(password)}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      style={{
                        position: 'absolute',
                        right: '12px',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        lineHeight: 0,
                        color: '#A0AEC0',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </Flex>
                  <FieldError f={password} />
                </Box>

                {/* Confirm Password */}
                <Box>
                  <Text fontSize="sm" fontWeight="medium" mb={1.5} color="gray.700">
                    Confirm password
                  </Text>
                  <Flex position="relative" align="center">
                    <Input
                      type={showConfirm ? 'text' : 'password'}
                      placeholder="Re-enter your password"
                      value={confirm.value}
                      onChange={(e) => {
                        setConfirm((p) => ({ ...p, value: e.target.value, error: '' }));
                      }}
                      onBlur={() =>
                        setConfirm((p) => touch(p, validateConfirm(p.value, password.value)))
                      }
                      pr={10}
                      borderColor={fieldBorderColor(confirm)}
                      _focus={fieldFocus(confirm)}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      aria-label={showConfirm ? 'Hide password' : 'Show password'}
                      style={{
                        position: 'absolute',
                        right: '12px',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        lineHeight: 0,
                        color: '#A0AEC0',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </Flex>
                  <FieldError f={confirm} />
                </Box>

                {/* Submit */}
                <Button
                  type="submit"
                  bg="brand.500"
                  color="white"
                  _hover={{ bg: 'brand.600' }}
                  size="md"
                  w="full"
                  loading={loading}
                  loadingText="Creating account…"
                  mt={1}
                >
                  Create Account
                </Button>
              </Stack>
            </form>

            {/* Footer link */}
            <Text textAlign="center" fontSize="sm" color="gray.500">
              Already have an account?{' '}
              <Link
                href="#sign-in"
                color="brand.500"
                fontWeight="medium"
                _hover={{ textDecoration: 'underline' }}
              >
                Sign In
              </Link>
            </Text>
          </Stack>
        </Card.Body>
      </Card.Root>
    </Flex>
  );
}
