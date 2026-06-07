import { Box, Button, Flex, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <Box as="span" display="flex" flexDir="column" gap="5px" w={5} h={5} justifyContent="center">
      <Box as="span" h="2px" w="full" bg="gray.700" borderRadius="full"
        style={{ transform: open ? 'rotate(45deg) translateY(7px)' : 'none', transition: 'transform 0.2s' }} />
      <Box as="span" h="2px" w="full" bg="gray.700" borderRadius="full"
        style={{ opacity: open ? 0 : 1, transition: 'opacity 0.2s' }} />
      <Box as="span" h="2px" w="full" bg="gray.700" borderRadius="full"
        style={{ transform: open ? 'rotate(-45deg) translateY(-7px)' : 'none', transition: 'transform 0.2s' }} />
    </Box>
  );
}

const navLinkStyle = {
  padding: '8px 12px',
  fontSize: '14px',
  fontWeight: 500,
  color: '#4A5568',
  borderRadius: '6px',
  textDecoration: 'none',
};

export function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSignOut = () => {
    signOut();
    setMenuOpen(false);
    navigate('/');
  };

  const hirerLinks = user?.role === 'hirer' ? (
    <>
      <Link to="/venues" style={navLinkStyle} onClick={() => setMenuOpen(false)}>Venues</Link>
      <Link to="/my-bookings" style={navLinkStyle} onClick={() => setMenuOpen(false)}>My Bookings</Link>
      <Link to="/profile" style={navLinkStyle} onClick={() => setMenuOpen(false)}>Profile</Link>
    </>
  ) : null;

  const vendorLinks = user?.role === 'vendor' ? (
    <>
      <Link to="/vendor/dashboard" style={navLinkStyle} onClick={() => setMenuOpen(false)}>Dashboard</Link>
      <Link to="/vendor/venues" style={navLinkStyle} onClick={() => setMenuOpen(false)}>My Venues</Link>
      <Link to="/vendor/bookings" style={navLinkStyle} onClick={() => setMenuOpen(false)}>Bookings</Link>
      <Link to="/vendor/analytics" style={navLinkStyle} onClick={() => setMenuOpen(false)}>Analytics</Link>
      <Link to="/profile" style={navLinkStyle} onClick={() => setMenuOpen(false)}>Profile</Link>
    </>
  ) : null;

  const unauthLinks = (
    <>
      <Link to="/sign-in" style={navLinkStyle}>Sign In</Link>
      <Link to="/sign-up" style={{ ...navLinkStyle, background: '#007AFF', color: 'white', borderRadius: '6px' }}>
        Sign Up
      </Link>
    </>
  );

  const authContent = user && (
    <>
      <Box textAlign={{ base: 'left', md: 'right' }}>
        <Text fontSize="sm" fontWeight="semibold" color="gray.700">Welcome {user.username}</Text>
        <Text fontSize="xs" color="white" bg={user.role === 'vendor' ? 'brand.500' : 'green.500'}
          px={2} py={0.5} borderRadius="full" display="inline-block" textTransform="capitalize">
          {user.role}
        </Text>
      </Box>
      <Button size="sm" variant="outline" colorScheme="red" onClick={handleSignOut}>Sign Out</Button>
    </>
  );

  return (
    <Box as="nav" bg="rgba(255,255,255,0.85)" css={{ backdropFilter: 'blur(12px)' }}
      borderBottomWidth="1px" borderColor="gray.200" position="sticky" top={0} zIndex={100} shadow="sm">
      <Flex px={{ base: 4, md: 8 }} py={3} align="center" justify="space-between">
        <Link to="/" style={{ fontSize: '14px', color: '#718096', fontWeight: 500, textDecoration: 'none' }}>
          Melbourne's Venue Marketplace
        </Link>
        <Flex display={{ base: 'none', md: 'flex' }} align="center" gap={3}>
          {user ? <>{user.role === 'hirer' ? hirerLinks : vendorLinks}{authContent}</> : unauthLinks}
        </Flex>
        <Box display={{ base: 'flex', md: 'none' }}>
          <Button variant="ghost" size="sm" onClick={() => setMenuOpen((p) => !p)} p={2}>
            <HamburgerIcon open={menuOpen} />
          </Button>
        </Box>
      </Flex>
      {menuOpen && (
        <Box display={{ base: 'block', md: 'none' }} px={4} pb={4} borderTopWidth="1px" borderColor="gray.100">
          <Stack gap={2} pt={3}>
            {user ? <>{user.role === 'hirer' ? hirerLinks : vendorLinks}{authContent}</> : unauthLinks}
          </Stack>
        </Box>
      )}
    </Box>
  );
}
