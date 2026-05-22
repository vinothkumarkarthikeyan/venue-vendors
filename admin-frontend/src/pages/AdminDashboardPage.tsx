import React from 'react';
import { Box, Heading, SimpleGrid, Button, Text } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { adminLogout } = useAdminAuth();

  return (
    <Box p={8}>
      <Heading mb={2}>Admin Dashboard</Heading>
      <Text color="gray.500" mb={8}>Venue Vendors — Admin Panel</Text>
      <SimpleGrid columns={2} gap={6} maxW="lg">
        <Button colorScheme="blue" size="lg" onClick={() => navigate('/admin/venues')}>
          Manage Venues
        </Button>
        <Button colorScheme="teal" size="lg" onClick={() => navigate('/admin/reports')}>
          View Reports
        </Button>
      </SimpleGrid>
      <Box mt={12}>
        <Button variant="outline" colorScheme="red" onClick={() => { adminLogout(); navigate('/admin/login'); }}>
          Logout
        </Button>
      </Box>
    </Box>
  );
};

export default AdminDashboardPage;
