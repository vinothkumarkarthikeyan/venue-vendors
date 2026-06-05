/*
 * AVATAR APPROACH (PG requirement — COSC2938):
 * The avatar is stored as a URL string (VARCHAR 500) in users.avatarUrl, not as binary
 * or base64. This keeps the DB lightweight, avoids payload bloat on every API response,
 * and leverages browser image caching. The user sources URLs from uifaces.co (royalty-free).
 * PATCH /api/users/profile updates avatarUrl and returns the updated user, which is
 * immediately reflected in the UI via AuthContext.updateUser().
 */
import { Box, Button, Flex, Heading, Input, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/authApi';

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-AU', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function ProfilePage() {
  const { user, updateUser } = useAuth();

  // Username update state
  const [usernameInput, setUsernameInput] = useState('');
  const [savingUsername, setSavingUsername] = useState(false);
  const [usernameMsg, setUsernameMsg] = useState('');

  // Avatar update state
  const [avatarInput, setAvatarInput] = useState('');
  const [preview, setPreview] = useState('');
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState('');

  if (!user) return null;

  const handleSaveUsername = async () => {
    if (!usernameInput.trim()) return;
    setSavingUsername(true);
    setUsernameMsg('');
    try {
      const res = await authApi.updateProfile({ username: usernameInput.trim() });
      updateUser({ username: res.data.username });
      setUsernameMsg('Username updated successfully');
      setUsernameInput('');
    } catch {
      setUsernameMsg('Failed to save. Please try again.');
    } finally {
      setSavingUsername(false);
    }
  };

  const handleSaveAvatar = async () => {
    if (!avatarInput.trim()) return;
    setSavingAvatar(true);
    setAvatarMsg('');
    try {
      const res = await authApi.updateProfile({ avatarUrl: avatarInput.trim() });
      updateUser({ avatarUrl: res.data.avatarUrl });
      setAvatarMsg('Avatar updated successfully');
      setAvatarInput('');
      setPreview('');
    } catch {
      setAvatarMsg('Failed to save. Please try again.');
    } finally {
      setSavingAvatar(false);
    }
  };

  return (
    <Flex justify="center" px={4} py={12}>
      <Box w="full" maxW="560px">
        <Heading size="lg" mb={8} color="gray.800">My Profile</Heading>
        <Box bg="white" p={8} borderRadius="xl" shadow="apple">
          <Stack gap={6}>

            {/* Avatar + name header */}
            <Flex align="center" gap={5}>
              <Box w="72px" h="72px" borderRadius="full" overflow="hidden" bg="brand.50"
                border="2px solid" borderColor="brand.200" flexShrink={0}>
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.username}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <Flex w="full" h="full" align="center" justify="center">
                    <Text fontSize="2xl" color="brand.400">{user.username.charAt(0).toUpperCase()}</Text>
                  </Flex>
                )}
              </Box>
              <Box>
                <Text fontWeight="semibold" fontSize="lg" color="gray.800">{user.username}</Text>
                <Text fontSize="sm" color="gray.500">{user.email}</Text>
              </Box>
            </Flex>

            {/* Read-only info */}
            <Box borderTopWidth="1px" borderColor="gray.100" pt={5}>
              <Stack gap={3}>
                <Flex justify="space-between">
                  <Text fontSize="sm" color="gray.500">Role</Text>
                  <Box px={3} py={0.5} bg={user.role === 'vendor' ? 'brand.50' : 'green.50'}
                    color={user.role === 'vendor' ? 'brand.600' : 'green.600'}
                    fontSize="sm" fontWeight="medium" borderRadius="full" textTransform="capitalize">
                    {user.role}
                  </Box>
                </Flex>
                <Flex justify="space-between">
                  <Text fontSize="sm" color="gray.500">Member since</Text>
                  <Text fontSize="sm" color="gray.700" fontWeight="medium">{formatDate(user.createdAt)}</Text>
                </Flex>
              </Stack>
            </Box>

            {/* Username update */}
            <Box borderTopWidth="1px" borderColor="gray.100" pt={5}>
              <Text fontWeight="semibold" color="gray.700" mb={3}>Change Username</Text>
              <Stack gap={3}>
                <Input
                  placeholder={`Current: ${user.username}`}
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                />
                <Button bg="brand.500" color="white" _hover={{ bg: 'brand.600' }}
                  onClick={handleSaveUsername} loading={savingUsername}
                  loadingText="Saving..." disabled={!usernameInput.trim()}>
                  Save Username
                </Button>
                {usernameMsg && (
                  <Text fontSize="sm" color={usernameMsg.includes('Failed') ? 'red.500' : 'green.600'}>
                    {usernameMsg}
                  </Text>
                )}
              </Stack>
            </Box>

            {/* Avatar update — PG requirement */}
            <Box borderTopWidth="1px" borderColor="gray.100" pt={5}>
              <Text fontWeight="semibold" color="gray.700" mb={1}>Change Avatar</Text>
              <Text fontSize="xs" color="gray.400" mb={3}>
                Paste a URL from{' '}
                <a href="https://uifaces.co" target="_blank" rel="noreferrer" style={{ color: '#007AFF' }}>
                  uifaces.co
                </a>
              </Text>
              <Stack gap={3}>
                <Input
                  placeholder="https://api.uifaces.co/..."
                  value={avatarInput}
                  onChange={(e) => setAvatarInput(e.target.value)}
                />
                {avatarInput && (
                  <Button size="sm" variant="outline" type="button"
                    onClick={() => {
                      try { new URL(avatarInput.trim()); setPreview(avatarInput.trim()); }
                      catch { setAvatarMsg("Please enter a valid URL before previewing"); }
                    }}>
                    Preview
                  </Button>
                )}
                {preview && (
                  <Box w="56px" h="56px" borderRadius="full" overflow="hidden"
                    border="2px solid" borderColor="brand.300">
                    <img src={preview} alt="Preview"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </Box>
                )}
                <Button bg="brand.500" color="white" _hover={{ bg: 'brand.600' }}
                  onClick={handleSaveAvatar} loading={savingAvatar}
                  loadingText="Saving..." disabled={!avatarInput.trim()}>
                  Save Avatar
                </Button>
                {avatarMsg && (
                  <Text fontSize="sm" color={avatarMsg.includes('Failed') ? 'red.500' : 'green.600'}>
                    {avatarMsg}
                  </Text>
                )}
              </Stack>
            </Box>

          </Stack>
        </Box>
      </Box>
    </Flex>
  );
}
