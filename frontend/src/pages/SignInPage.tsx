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
import { FormEvent, useRef, useState } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { useAuth } from '../context/AuthContext';
import { toaster } from '../utils/toaster';
import { isValidEmail, validatePassword } from '../utils/validation';
import { EyeIcon, EyeOffIcon } from '../components/ui/icons';

import { empty } from '../utils/formUtils';
import type { FieldState } from '../types';

const RECAPTCHA_SITE_KEY = '6LfUH7gsAAAAAGN0hB-qBo6m1UyFw67IbwjJ85ew';

export function SignInPage() {
  const { signIn } = useAuth();

  const [email, setEmail] = useState<FieldState>(empty());
  const [password, setPassword] = useState<FieldState>(empty());
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  const recaptchaRef = useRef<ReCAPTCHA>(null);

  // ── Validators ────────────────────────────────────────────────────────────
  /*
   * Validation rules for the sign-in form:
   * - Email: must follow the format "something@domain.com" and cannot be blank
   * - Password: must not be empty; must meet the password strength rules
   * - reCAPTCHA: the Google reCAPTCHA checkbox must be completed before submitting
   */

  function validateEmail(value: string): string {
    if (!value.trim()) return 'Email is required';
    if (!isValidEmail(value)) return 'Please enter a valid email address';
    return '';
  }

  function validatePw(value: string): string {
    if (!value) return 'Password is required';
    const result = validatePassword(value);
    if (!result.valid) return result.errors[0];
    return '';
  }

  // ── Handlers ──────────────────────────────────────────────────────────────

  function handleEmailBlur() {
    setEmail((prev) => ({ ...prev, touched: true, error: validateEmail(prev.value) }));
  }

  function handlePasswordBlur() {
    setPassword((prev) => ({ ...prev, touched: true, error: validatePw(prev.value) }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const emailErr = validateEmail(email.value);
    const pwErr = validatePw(password.value);

    // Mark both fields as touched so errors appear
    setEmail((prev) => ({ ...prev, touched: true, error: emailErr }));
    setPassword((prev) => ({ ...prev, touched: true, error: pwErr }));

    if (emailErr || pwErr) return;

    if (!captchaToken) {
      toaster.create({
        type: 'error',
        title: 'CAPTCHA required',
        description: 'Please complete the reCAPTCHA challenge.',
      });
      return;
    }

    setLoading(true);

    // Simulate a brief async feel (everything is synchronous localStorage)
    setTimeout(() => {
      const user = signIn(email.value, password.value);
      setLoading(false);

      if (user) {
        toaster.create({
          type: 'success',
          title: `Welcome back, ${user.name}!`,
          description: `Signed in as ${user.role}.`,
        });
        // Navigate to appropriate page based on role
        if (user.role === 'vendor') {
          window.location.hash = '#vendor-dashboard';
        } else {
          window.location.hash = '#venues';
        }
      } else {
        toaster.create({
          type: 'error',
          title: 'Sign in failed',
          description: 'Invalid email or password. Please try again.',
        });
        // Reset reCAPTCHA after a failed attempt — must solve again
        recaptchaRef.current?.reset();
        setCaptchaToken(null);
      }
    }, 300);
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <Flex align="center" justify="center" minH="calc(100vh - 160px)" px={4} py={12}>
      <Card.Root w="full" maxW="420px" shadow="lg" borderRadius="card">
        <Card.Body p={8}>
          <Stack gap={6}>
            {/* Heading */}
            <Box textAlign="center">
              <Heading size="lg" mb={1}>Sign In</Heading>
              <Text color="gray.500" fontSize="sm">
                Welcome back to Venue Vendors
              </Text>
            </Box>

            <form onSubmit={handleSubmit} noValidate>
              <Stack gap={5}>
                {/* Email */}
                <Box>
                  <Text fontSize="sm" fontWeight="medium" mb={1.5} color="gray.700">
                    Email address
                  </Text>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email.value}
                    onChange={(e) =>
                      setEmail((prev) => ({ ...prev, value: e.target.value, error: '' }))
                    }
                    onBlur={handleEmailBlur}
                    borderColor={email.touched && email.error ? 'red.400' : undefined}
                    _focus={{
                      borderColor: email.touched && email.error ? 'red.400' : 'brand.500',
                      boxShadow: email.touched && email.error
                        ? '0 0 0 1px var(--chakra-colors-red-400)'
                        : '0 0 0 1px var(--chakra-colors-brand-500)',
                    }}
                    autoComplete="email"
                  />
                  {email.touched && email.error && (
                    <Text fontSize="xs" color="red.500" mt={1}>
                      {email.error}
                    </Text>
                  )}
                </Box>

                {/* Password */}
                <Box>
                  <Text fontSize="sm" fontWeight="medium" mb={1.5} color="gray.700">
                    Password
                  </Text>
                  <Flex position="relative" align="center">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password.value}
                      onChange={(e) =>
                        setPassword((prev) => ({ ...prev, value: e.target.value, error: '' }))
                      }
                      onBlur={handlePasswordBlur}
                      pr={10}
                      borderColor={password.touched && password.error ? 'red.400' : undefined}
                      _focus={{
                        borderColor: password.touched && password.error ? 'red.400' : 'brand.500',
                        boxShadow: password.touched && password.error
                          ? '0 0 0 1px var(--chakra-colors-red-400)'
                          : '0 0 0 1px var(--chakra-colors-brand-500)',
                      }}
                      autoComplete="current-password"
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
                  {password.touched && password.error && (
                    <Text fontSize="xs" color="red.500" mt={1}>
                      {password.error}
                    </Text>
                  )}
                </Box>

                {/* Google reCAPTCHA v2 */}
                <Box>
                  <ReCAPTCHA
                    ref={recaptchaRef}
                    sitekey={RECAPTCHA_SITE_KEY}
                    onChange={(token: string | null) => setCaptchaToken(token)}
                    onExpired={() => setCaptchaToken(null)}
                  />
                </Box>

                {/* Submit */}
                <Button
                  type="submit"
                  colorScheme="brand"
                  bg="brand.500"
                  color="white"
                  _hover={{ bg: 'brand.600' }}
                  size="md"
                  w="full"
                  loading={loading}
                  loadingText="Signing in…"
                  mt={1}
                >
                  Sign In
                </Button>
              </Stack>
            </form>

            {/* Footer link */}
            <Text textAlign="center" fontSize="sm" color="gray.500">
              Don't have an account?{' '}
              <Link
                href="#sign-up"
                color="brand.500"
                fontWeight="medium"
                _hover={{ textDecoration: 'underline' }}
              >
                Sign Up
              </Link>
            </Text>
          </Stack>
        </Card.Body>
      </Card.Root>
    </Flex>
  );
}
