import { Box, Flex, Text } from '@chakra-ui/react';
import { useEffect } from 'react';
import { useDiscountSubscription } from '../../hooks/useDiscountSubscription';
import { toaster } from '../../utils/toaster';

/*
 * Real-time flash-sale banner driven by a GraphQL subscription (HD requirement).
 * When an admin publishes `venueOnSale`, every connected hirer and vendor receives
 * the event over a WebSocket and this banner animates in simultaneously. The venue
 * name is shown red + bold with a warning, the banner is dismissible, and a toast
 * is fired so the alert is noticed even if the banner is scrolled out of view.
 */
export function DiscountBanner() {
  const { notification, dismiss } = useDiscountSubscription();

  // Fire a toast the moment a new notification arrives.
  useEffect(() => {
    if (notification) {
      toaster.create({
        title: 'Flash Sale!',
        description: `${notification.venueName} is now ${notification.discountPercent}% OFF`,
        type: 'warning',
      });
    }
  }, [notification]);

  if (!notification) return null;

  return (
    <Box
      bg="red.50"
      border="1px solid"
      borderColor="red.400"
      p={4}
      mb={4}
      borderRadius="lg"
      css={{
        animation: 'discountSlideIn 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
        '@keyframes discountSlideIn': {
          from: { opacity: 0, transform: 'translateY(-8px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      }}
    >
      <Flex justify="space-between" align="center" gap={3}>
        <Flex align="center" gap={3}>
          {/* LIVE pulse dot — signals real-time delivery */}
          <Box
            w="10px"
            h="10px"
            borderRadius="full"
            bg="red.500"
            flexShrink={0}
            css={{
              animation: 'livePulse 1.4s ease-in-out infinite',
              '@keyframes livePulse': {
                '0%, 100%': { opacity: 1, boxShadow: '0 0 0 0 rgba(229,62,62,0.5)' },
                '50%': { opacity: 0.6, boxShadow: '0 0 0 6px rgba(229,62,62,0)' },
              },
            }}
          />
          <Text color="red.700" fontWeight="medium">
            ⚠️ Flash Sale —{' '}
            <Text
              as="span"
              color="red.600"
              fontWeight="bold"
              fontSize="lg"
              textDecoration="underline"
            >
              {notification.venueName}
            </Text>{' '}
            is now {notification.discountPercent}% OFF!
          </Text>
        </Flex>
        <Box
          as="button"
          aria-label="Dismiss"
          onClick={dismiss}
          color="red.500"
          fontSize="lg"
          lineHeight="1"
          px={2}
          _hover={{ color: 'red.700' }}
        >
          ✕
        </Box>
      </Flex>
    </Box>
  );
}
