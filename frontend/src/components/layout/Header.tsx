import { Box, Flex, Text } from '@chakra-ui/react';

export function Header() {
  return (
    <Box as="header" bg="white" color="gray.900" borderBottomWidth="1px" borderColor="gray.200" px={{ base: 4, md: 8 }} py={3}>
      <Flex align="center" gap={3}>
        {/* Logo mark */}
        <Box
          as="span"
          display="inline-flex"
          alignItems="center"
          justifyContent="center"
          w={9}
          h={9}
          bg="brand.500"
          borderRadius="md"
          flexShrink={0}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M3 9.5L12 3L21 9.5V20C21 20.55 20.55 21 20 21H15V15H9V21H4C3.45 21 3 20.55 3 20V9.5Z"
              fill="white"
            />
          </svg>
        </Box>

        {/* Wordmark */}
        <Text
          as="span"
          fontSize={{ base: 'xl', md: '2xl' }}
          fontWeight="bold"
          letterSpacing="tight"
        >
          Venue Vendors
        </Text>
      </Flex>
    </Box>
  );
}
