import { ApolloClient, InMemoryCache, createHttpLink, split } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { createClient } from 'graphql-ws';
import { getMainDefinition } from '@apollo/client/utilities';

const HTTP_URL = process.env.REACT_APP_ADMIN_API_URL || 'http://localhost:5000/graphql';
const WS_URL   = HTTP_URL.replace(/^http/, 'ws');

const httpLink = createHttpLink({ uri: HTTP_URL });

const authLink = setContext((_, { headers }) => ({
  headers: { ...headers, 'x-admin-token': localStorage.getItem('vv_admin_token') || '' },
}));

const wsLink = new GraphQLWsLink(
  createClient({
    url: WS_URL,
    connectionParams: () => ({ 'x-admin-token': localStorage.getItem('vv_admin_token') || '' }),
  })
);

const splitLink = split(
  ({ query }) => {
    const def = getMainDefinition(query);
    return def.kind === 'OperationDefinition' && def.operation === 'subscription';
  },
  wsLink,
  authLink.concat(httpLink)
);

export const apolloClient = new ApolloClient({ link: splitLink, cache: new InMemoryCache() });
