import { Stack, Toast, Toaster as ChakraToaster } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { toaster } from '../../utils/toaster';

interface ToastItem {
  id: string;
  type?: 'success' | 'error' | 'warning' | 'info' | 'loading';
  title?: ReactNode;
  description?: ReactNode;
}

export function Toaster() {
  return (
    <ChakraToaster toaster={toaster} insetInline={{ mdDown: '4' }}>
      {(toast: ToastItem) => (
        <Toast.Root width={{ md: 'sm' }} type={toast.type}>
          <Toast.Indicator />
          <Stack gap={1} flex={1} maxWidth="100%">
            {toast.title && <Toast.Title>{toast.title}</Toast.Title>}
            {toast.description && (
              <Toast.Description>{toast.description}</Toast.Description>
            )}
          </Stack>
          <Toast.CloseTrigger />
        </Toast.Root>
      )}
    </ChakraToaster>
  );
}
