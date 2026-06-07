import { Box, Button, Card, Flex, Heading, Stack, Text } from '@chakra-ui/react';
import { Venue } from '../../types';

interface VenueCardProps {
  venue: Venue;
  onSelect?: (id: number) => void;
}

export function VenueCard({ venue, onSelect }: VenueCardProps) {
  return (
    <Card.Root
      shadow="sm"
      borderRadius="card"
      overflow="hidden"
      borderWidth="0"
      _hover={{ shadow: 'appleHov', transform: 'translateY(-2px)' }}
      transition="all 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
    >
      <Box position="relative">
        <img
          src={venue.imageUrl ?? undefined}
          alt={venue.name}
          style={{ height: 180, width: '100%', objectFit: 'cover' }}
        />
        {venue.discountPercent > 0 && (
          <Box
            position="absolute"
            top={3}
            right={3}
            bg="red.500"
            color="white"
            fontWeight="bold"
            fontSize="sm"
            px={3}
            py={1}
            borderRadius="full"
            boxShadow="md"
          >
            🔥 {venue.discountPercent}% OFF
          </Box>
        )}
      </Box>
      <Card.Body p={5}>
        <Stack gap={2}>
          <Heading size="sm">{venue.name}</Heading>
          <Text fontSize="sm" color="gray.500">{venue.address}</Text>
          <Text fontSize="sm">Up to {venue.capacity} guests</Text>
          <Flex wrap="wrap" gap={1}>
            {venue.keywords.map((tag) => (
              <Box
                key={tag}
                px={2}
                py={0.5}
                bg="brand.50"
                color="brand.700"
                fontSize="xs"
                borderRadius="full"
                fontWeight="medium"
              >
                {tag}
              </Box>
            ))}
          </Flex>
          <Text
            fontSize="sm"
            color="gray.600"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {venue.description}
          </Text>
          {onSelect && (
            <Button
              size="sm"
              mt={2}
              onClick={() => onSelect(venue.id)}
            >
              View Details
            </Button>
          )}
        </Stack>
      </Card.Body>
    </Card.Root>
  );
}
