import { Box, Flex, Link, Stack, Text } from '@chakra-ui/react';

const footerLinks = {
  Company: ['About', 'Contact'],
  Legal: ['Privacy Policy', 'Terms of Service'],
};

export function Footer() {
  return (
    <Box
      as="footer"
      bg="gray.50"
      borderTopWidth="1px"
      borderColor="gray.200"
      px={{ base: 4, md: 8 }}
      py={8}
      mt="auto"
    >
      <Flex
        direction={{ base: 'column', md: 'row' }}
        justify="space-between"
        align={{ base: 'flex-start', md: 'center' }}
        gap={6}
      >

        {/* Link groups */}
        <Flex gap={8} wrap="wrap">
          {Object.entries(footerLinks).map(([group, links]) => (
            <Stack key={group} gap={1}>
              <Text fontSize="xs" fontWeight="semibold" color="gray.400" textTransform="uppercase" letterSpacing="wide">
                {group}
              </Text>
              {links.map((label) => (
                <Link
                  key={label}
                  href="#"
                  fontSize="sm"
                  color="gray.600"
                  _hover={{ color: 'brand.500', textDecoration: 'underline' }}
                >
                  {label}
                </Link>
              ))}
            </Stack>
          ))}
        </Flex>
      </Flex>
    </Box>
  );
}
