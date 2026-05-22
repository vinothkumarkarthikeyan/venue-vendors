import { render, screen } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import { system } from '../theme';
import App from '../App';

test('renders the Venue Vendors heading', () => {
  render(
    <ChakraProvider value={system}>
      <App />
    </ChakraProvider>
  );
  const matches = screen.getAllByText(/venue vendors/i);
  expect(matches.length).toBeGreaterThan(0);
});
