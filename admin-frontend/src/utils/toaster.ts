import { createToaster } from '@chakra-ui/react';

// Shared toaster instance — import this anywhere you need to fire a toast
export const toaster = createToaster({
  placement: 'top-end',
  pauseOnPageIdle: true,
});
