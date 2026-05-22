import React, { useState } from 'react';
import { Box, Button, Input, VStack, Heading, Text, Container } from '@chakra-ui/react';
import { useMutation, gql } from '@apollo/client';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

const ADMIN_LOGIN = gql`
  mutation AdminLogin($username: String!, $password: String!) {
    adminLogin(username: $username, password: $password) {
      token
    }
  }
`;

const AdminLoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { adminLogin } = useAdminAuth();
  const navigate = useNavigate();

  const [loginMutation, { loading }] = useMutation(ADMIN_LOGIN);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await loginMutation({ variables: { username, password } });
      adminLogin(data.adminLogin.token);
      navigate('/admin/dashboard');
    } catch {
      setError('Invalid credentials. Use admin / admin.');
    }
  };

  return (
    <Container maxW="sm" mt={20}>
      <Box p={8} borderWidth={1} borderRadius="lg" boxShadow="lg">
        <form onSubmit={handleSubmit}>
          <VStack gap={6}>
            <Heading size="lg">VV Admin</Heading>
            <Text color="gray.500">Sign in to access the dashboard</Text>
            <Box width="full">
              <Text mb={1} fontWeight="medium">Username</Text>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                required
              />
            </Box>
            <Box width="full">
              <Text mb={1} fontWeight="medium">Password</Text>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="admin"
                required
              />
            </Box>
            {error && <Text color="red.500" fontSize="sm">{error}</Text>}
            <Button type="submit" colorScheme="blue" width="full" loading={loading}>
              Sign In
            </Button>
          </VStack>
        </form>
      </Box>
    </Container>
  );
};

export default AdminLoginPage;
