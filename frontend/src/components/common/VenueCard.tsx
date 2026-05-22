/*
 * A card component that shows one venue with its details, shortlist toggle, and apply button.
 * Each card displays the venue image, name, location, capacity, price, suitability tags,
 * and a short description. Hirers can add or remove the venue from their shortlist.
 */
import { Box, Button, Card, Flex, Heading, Stack, Text } from '@chakra-ui/react';
import { Venue } from '../../types';

interface VenueCardProps {
  venue: Venue;
  isShortlisted: boolean;
  onToggleShortlist: (id: string) => void;
}

export function VenueCard({ venue, isShortlisted, onToggleShortlist }: VenueCardProps) {
  return (
    <Card.Root 
      shadow="sm" 
      borderRadius="card" 
      overflow="hidden" 
      borderWidth="0"
      _hover={{ shadow: 'appleHov', transform: 'translateY(-2px)' }}
      transition="all 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
    >
      <img
        src={venue.imageUrl}
        alt={venue.name}
        style={{ height: 180, width: '100%', objectFit: 'cover' }}
      />
      <Card.Body p={5}>
        <Stack gap={2}>
          <Heading size="sm">{venue.name}</Heading>
          <Text fontSize="sm" color="gray.500">{venue.location}</Text>
          <Flex gap={4}>
            <Text fontSize="sm">Up to {venue.capacity} guests</Text>
            <Text fontSize="sm" fontWeight="semibold" color="brand.500">
              ${venue.pricePerHour}/hr
            </Text>
          </Flex>
          <Flex wrap="wrap" gap={1}>
            {venue.suitability.map(tag => (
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
          <Flex gap={2} mt={2}>
            <Button
              size="sm"
              flex={1}
              variant={isShortlisted ? 'outline' : 'solid'}
              bg={isShortlisted ? undefined : 'brand.500'}
              color={isShortlisted ? 'brand.500' : 'white'}
              borderColor={isShortlisted ? 'brand.500' : undefined}
              _hover={{ bg: isShortlisted ? 'brand.50' : 'brand.600' }}
              onClick={() => onToggleShortlist(venue.id)}
            >
              {isShortlisted ? 'In Shortlist' : 'Add to Shortlist'}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => { window.location.hash = `#apply?venueId=${venue.id}`; }}
            >
              Apply
            </Button>
          </Flex>
        </Stack>
      </Card.Body>
    </Card.Root>
  );
}
