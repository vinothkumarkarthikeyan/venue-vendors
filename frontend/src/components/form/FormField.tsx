import { Box, Text } from '@chakra-ui/react';
import { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  error?: string;
  touched?: boolean;
  children: ReactNode;
}

export function FormField({ label, error, touched, children }: FormFieldProps) {
  return (
    <Box>
      <Text fontSize="sm" fontWeight="medium" color="gray.700" mb={1.5}>
        {label}
      </Text>
      {children}
      {touched && error && (
        <Text fontSize="xs" color="red.500" mt={1}>{error}</Text>
      )}
    </Box>
  );
}
