import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

const httpLink = createHttpLink({
  uri: process.env.REACT_APP_ADMIN_API_URL || 'http://localhost:5000/graphql',
});

// Attach x-admin-token header to every GraphQL request
const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem('vv_admin_token');
  return {
    headers: {
      ...headers,
      'x-admin-token': token || '',
    },
  };
});

export const apolloClient = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});
