import { Box, Flex } from '@chakra-ui/react';

interface StarRatingProps {
  rating: number;
}

export function StarRating({ rating }: StarRatingProps) {
  return (
    <Flex gap={0.5}>
      {[1, 2, 3, 4, 5].map(s => (
        <Box key={s} as="span" color={s <= rating ? 'yellow.400' : 'gray.200'} fontSize="lg">
          ★
        </Box>
      ))}
    </Flex>
  );
}
