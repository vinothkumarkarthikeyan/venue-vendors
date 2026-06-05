import { Box, Button, Flex, Heading, Input, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isValidEmail } from '../utils/formUtils';

export function SignInPage() {
  const { signIn, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) {
    navigate(user.role === 'vendor' ? '/vendor/dashboard' : '/venues', { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Email and password are required'); return; }
    if (!isValidEmail(email)) { setError('Enter a valid email address'); return; }
    setLoading(true);
    try {
      const u = await signIn(email, password);
      navigate(u.role === 'vendor' ? '/vendor/dashboard' : '/venues', { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex justify="center" align="center" minH="80vh" px={4}>
      <Box w="full" maxW="400px">
        <Box bg="white" p={8} borderRadius="xl" shadow="apple">
          <Heading size="lg" mb={1} color="gray.800">Welcome back</Heading>
          <Text fontSize="sm" color="gray.500" mb={6}>Sign in to your account</Text>
          {error && (
            <Box bg="red.50" border="1px solid" borderColor="red.300" p={3} borderRadius="md" mb={4}>
              <Text fontSize="sm" color="red.600">{error}</Text>
            </Box>
          )}
          <form onSubmit={handleSubmit}>
            <Stack gap={4}>
              <Box>
                <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>Email</Text>
                <Input placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </Box>
              <Box>
                <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1}>Password</Text>
                <Input type="password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </Box>
              <Button type="submit" bg="brand.500" color="white" _hover={{ bg: 'brand.600' }}
                loading={loading} loadingText="Signing in..." mt={2}>Sign In</Button>
            </Stack>
          </form>
          <Text fontSize="sm" color="gray.500" textAlign="center" mt={5}>
            Don't have an account?{' '}
            <Link to="/sign-up" style={{ color: '#007AFF', fontWeight: 500 }}>Sign up</Link>
          </Text>
        </Box>
      </Box>
    </Flex>
  );
}
