import { Box, Button, Flex, Link, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { toaster } from '../../utils/toaster';

function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <Box as="span" display="flex" flexDir="column" gap="5px" w={5} h={5} justifyContent="center">
      <Box
        as="span"
        h="2px"
        w="full"
        bg="gray.700"
        borderRadius="full"
        style={{
          transform: open ? 'rotate(45deg) translateY(7px)' : 'none',
          transition: 'transform 0.2s',
        }}
      />
      <Box
        as="span"
        h="2px"
        w="full"
        bg="gray.700"
        borderRadius="full"
        style={{
          opacity: open ? 0 : 1,
          transition: 'opacity 0.2s',
        }}
      />
      <Box
        as="span"
        h="2px"
        w="full"
        bg="gray.700"
        borderRadius="full"
        style={{
          transform: open ? 'rotate(-45deg) translateY(-7px)' : 'none',
          transition: 'transform 0.2s',
        }}
      />
    </Box>
  );
}

export function Navbar() {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSignOut = () => {
    signOut();
    setMenuOpen(false);
    window.location.hash = '';
    toaster.create({
      title: 'Signed out',
      description: 'You have been signed out successfully.',
      type: 'success',
    });
  };

  const unauthLinks = (
    <>
      <Link
        href="#sign-in"
        px={4}
        py={2}
        fontSize="sm"
        fontWeight="medium"
        color="gray.700"
        borderRadius="md"
        _hover={{ bg: 'gray.100', textDecoration: 'none' }}
        onClick={() => setMenuOpen(false)}
      >
        Sign In
      </Link>
      <Link
        href="#sign-up"
        px={4}
        py={2}
        fontSize="sm"
        fontWeight="medium"
        color="white"
        bg="brand.500"
        borderRadius="md"
        _hover={{ bg: 'brand.600', textDecoration: 'none' }}
        onClick={() => setMenuOpen(false)}
      >
        Sign Up
      </Link>
    </>
  );

  const hirerLinks = user?.role === 'hirer' ? (
    <>
      <Link href="#venues" px={3} py={2} fontSize="sm" fontWeight="medium"
        color="gray.700" borderRadius="md" _hover={{ bg: 'gray.100', textDecoration: 'none' }}
        onClick={() => setMenuOpen(false)}>
        Venues
      </Link>
      <Link href="#preferences" px={3} py={2} fontSize="sm" fontWeight="medium"
        color="gray.700" borderRadius="md" _hover={{ bg: 'gray.100', textDecoration: 'none' }}
        onClick={() => setMenuOpen(false)}>
        My Shortlist
      </Link>
      <Link href="#profile" px={3} py={2} fontSize="sm" fontWeight="medium"
        color="gray.700" borderRadius="md" _hover={{ bg: 'gray.100', textDecoration: 'none' }}
        onClick={() => setMenuOpen(false)}>
        Profile
      </Link>
      <Link href="#reputation" px={3} py={2} fontSize="sm" fontWeight="medium"
        color="gray.700" borderRadius="md" _hover={{ bg: 'gray.100', textDecoration: 'none' }}
        onClick={() => setMenuOpen(false)}>
        Reputation
      </Link>
    </>
  ) : null;

  const vendorLinks = user?.role === 'vendor' ? (
    <>
      <Link href="#vendor-dashboard" px={3} py={2} fontSize="sm" fontWeight="medium"
        color="gray.700" borderRadius="md" _hover={{ bg: 'gray.100', textDecoration: 'none' }}
        onClick={() => setMenuOpen(false)}>
        Dashboard
      </Link>
      <Link href="#manage-venues" px={3} py={2} fontSize="sm" fontWeight="medium"
        color="gray.700" borderRadius="md" _hover={{ bg: 'gray.100', textDecoration: 'none' }}
        onClick={() => setMenuOpen(false)}>
        Manage Venues
      </Link>
      <Link href="#vendor-analytics" px={3} py={2} fontSize="sm" fontWeight="medium"
        color="gray.700" borderRadius="md" _hover={{ bg: 'gray.100', textDecoration: 'none' }}
        onClick={() => setMenuOpen(false)}>
        Analytics
      </Link>
    </>
  ) : null;

  const authContent = user && (
    <>
      <Box textAlign={{ base: 'left', md: 'right' }}>
        <Text fontSize="sm" fontWeight="semibold" color="gray.700">
          {user.username}
        </Text>
        <Text
          fontSize="xs"
          color="white"
          bg={user.role === 'vendor' ? 'brand.500' : 'green.500'}
          px={2}
          py={0.5}
          borderRadius="full"
          display="inline-block"
          textTransform="capitalize"
        >
          {user.role}
        </Text>
      </Box>
      <Button
        size="sm"
        variant="outline"
        colorScheme="red"
        onClick={handleSignOut}
      >
        Sign Out
      </Button>
    </>
  );

  return (
    <Box
      as="nav"
      bg="rgba(255, 255, 255, 0.85)"
      css={{ backdropFilter: "blur(12px)" }}
      borderBottomWidth="1px"
      borderColor="gray.200"
      position="sticky"
      top={0}
      zIndex={100}
      shadow="sm"
    >
      <Flex
        px={{ base: 4, md: 8 }}
        py={3}
        align="center"
        justify="space-between"
      >
        {/* Site name / breadcrumb anchor */}
        <Text fontSize="sm" color="gray.500" fontWeight="medium">
          Melbourne's Venue Marketplace
        </Text>

        {/* Desktop nav */}
        <Flex
          display={{ base: 'none', md: 'flex' }}
          align="center"
          gap={3}
        >
          {user ? <>{user.role === 'hirer' ? hirerLinks : vendorLinks}{authContent}</> : unauthLinks}
        </Flex>

        {/* Mobile hamburger */}
        <Box display={{ base: 'flex', md: 'none' }}>
          <Button
            variant="ghost"
            size="sm"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
            p={2}
          >
            <HamburgerIcon open={menuOpen} />
          </Button>
        </Box>
      </Flex>

      {/* Mobile dropdown */}
      {menuOpen && (
        <Box
          display={{ base: 'block', md: 'none' }}
          px={4}
          pb={4}
          borderTopWidth="1px"
          borderColor="gray.100"
        >
          <Stack gap={2} pt={3}>
            {user ? <>{user.role === 'hirer' ? hirerLinks : vendorLinks}{authContent}</> : unauthLinks}
          </Stack>
        </Box>
      )}
    </Box>
  );
}
