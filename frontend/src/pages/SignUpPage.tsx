import { Box, Button, Flex, Heading, Input, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, SignUpData } from '../context/AuthContext';
import { UserRole } from '../types';
import { isValidEmail, isStrongPassword } from '../utils/formUtils';

// Live password requirement rules — shown as a checklist as the user types.
const PASSWORD_RULES: { label: string; test: (p: string) => boolean }[] = [
  { label: 'At least 6 characters', test: (p) => p.length >= 6 },
  { label: 'One uppercase letter',  test: (p) => /[A-Z]/.test(p) },
  { label: 'One lowercase letter',  test: (p) => /[a-z]/.test(p) },
  { label: 'One special character', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

export function SignUpPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [role, setRole] = useState<UserRole>('hirer');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!email) e.email = 'Email is required';
    else if (!isValidEmail(email)) e.email = 'Enter a valid email address';
    if (!username) e.username = 'Username is required';
    if (!password) e.password = 'Password is required';
    else if (!isStrongPassword(password))
      e.password = 'Min 6 characters with at least 1 uppercase, 1 lowercase, and 1 special character';
    if (password !== confirm) e.confirm = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setLoading(true);
    try {
      const data: SignUpData = { email, username, password, role };
      const user = await signUp(data);
      navigate(user.role === 'vendor' ? '/vendor/dashboard' : '/venues');
    } catch (err: any) {
      setServerError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex justify="center" align="center" minH="80vh" px={4}>
      <Box w="full" maxW="420px">
        <Box bg="white" p={8} borderRadius="xl" shadow="apple">
          <Heading size="lg" mb={1} color="gray.800">Create account</Heading>
          <Text fontSize="sm" color="gray.500" mb={6}>Join Melbourne's venue marketplace</Text>
          {serverError && (
            <Box bg="red.50" border="1px solid" borderColor="red.300" p={3} borderRadius="md" mb={4}>
              <Text fontSize="sm" color="red.600">{serverError}</Text>
            </Box>
          )}
          <form onSubmit={handleSubmit}>
            <Stack gap={4}>
              <Box>
                <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>I am a</Text>
                <Flex gap={3}>
                  {(['hirer', 'vendor'] as UserRole[]).map((r) => (
                    <Button key={r} flex={1} type="button" size="sm"
                      variant={role === r ? 'solid' : 'outline'}
                      bg={role === r ? 'brand.500' : undefined}
                      color={role === r ? 'white' : 'gray.600'}
                      onClick={() => setRole(r)} textTransform="capitalize">{r}</Button>
                  ))}
                </Flex>
              </Box>
              <Box>
                <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>Email</Text>
                <Input placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                {errors.email && <Text fontSize="xs" color="red.500" mt={1}>{errors.email}</Text>}
              </Box>
              <Box>
                <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>Username</Text>
                <Input placeholder="Your display name" value={username} onChange={(e) => setUsername(e.target.value)} />
                {errors.username && <Text fontSize="xs" color="red.500" mt={1}>{errors.username}</Text>}
              </Box>
              <Box>
                <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>Password</Text>
                <Input type="password" placeholder="Min 6 chars, upper, lower, special" value={password} onChange={(e) => setPassword(e.target.value)} />
                {password && (
                  <Stack gap={0.5} mt={2}>
                    {PASSWORD_RULES.map((rule) => {
                      const ok = rule.test(password);
                      return (
                        <Flex key={rule.label} align="center" gap={1.5}>
                          <Text fontSize="xs" color={ok ? 'green.500' : 'gray.400'}>{ok ? '✓' : '○'}</Text>
                          <Text fontSize="xs" color={ok ? 'green.600' : 'gray.500'}>{rule.label}</Text>
                        </Flex>
                      );
                    })}
                  </Stack>
                )}
                {errors.password && <Text fontSize="xs" color="red.500" mt={1}>{errors.password}</Text>}
              </Box>
              <Box>
                <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>Confirm Password</Text>
                <Input type="password" placeholder="Repeat your password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
                {errors.confirm && <Text fontSize="xs" color="red.500" mt={1}>{errors.confirm}</Text>}
              </Box>
              <Button type="submit" bg="brand.500" color="white" _hover={{ bg: 'brand.600' }}
                loading={loading} loadingText="Creating account..." mt={2}>Create Account</Button>
            </Stack>
          </form>
          <Text fontSize="sm" color="gray.500" textAlign="center" mt={5}>
            Already have an account?{' '}
            <Link to="/sign-in" style={{ color: '#007AFF', fontWeight: 500 }}>Sign in</Link>
          </Text>
        </Box>
      </Box>
    </Flex>
  );
}
