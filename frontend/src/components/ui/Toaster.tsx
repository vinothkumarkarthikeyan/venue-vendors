import { Stack, Toast, Toaster as ChakraToaster } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { toaster } from '../../utils/toaster';

// Minimal shape of a toast item — matches @zag-js/toast Options<ReactNode>
interface ToastItem {
  id: string;
  type?: 'success' | 'error' | 'warning' | 'info' | 'loading';
  title?: ReactNode;
  description?: ReactNode;
}

/**
 * App-wide toast renderer.
 * Chakra UI v3 requires a render-prop children that describes each toast's markup.
 * Place this once at the root (App.tsx) alongside AuthProvider.
 */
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
