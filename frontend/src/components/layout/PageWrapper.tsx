import { Box, Flex } from '@chakra-ui/react';
import { ReactNode } from 'react';

interface PageWrapperProps {
  children: ReactNode;
  maxW?: string;
  centered?: boolean;
}

export function PageWrapper({ children, maxW = '1100px', centered = false }: PageWrapperProps) {
  if (centered) {
    return (
      <Flex align="center" justify="center" minH="calc(100vh - 160px)" px={4} py={12}>
        {children}
      </Flex>
    );
  }
  return (
    <Box px={{ base: 4, md: 8 }} py={8} maxW={maxW} mx="auto">
      {children}
    </Box>
  );
}
