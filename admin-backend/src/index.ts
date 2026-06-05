import 'reflect-metadata';
import http from 'http';
import express from 'express';
import { ApolloServer } from 'apollo-server-express';
import { makeExecutableSchema } from '@graphql-tools/schema';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { useServer } = require('graphql-ws/dist/use/ws.cjs') as { useServer: Function };
import { WebSocketServer } from 'ws';
import { typeDefs } from './schema/typeDefs';
import { resolvers } from './schema/resolvers';
import { AppDataSource } from './data-source';

async function start() {
  await AppDataSource.initialize();
  console.log('Admin backend DB connected');

  const app = express();
  const httpServer = http.createServer(app);
  const schema = makeExecutableSchema({ typeDefs, resolvers });

  // WebSocket server for GraphQL subscriptions
  const wsServer = new WebSocketServer({ server: httpServer, path: '/graphql' });
  useServer({ schema }, wsServer);

  const server = new ApolloServer({
    schema,
    context: ({ req }) => ({
      adminToken: req.headers['x-admin-token'] as string | undefined,
    }),
  });

  await server.start();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  server.applyMiddleware({ app: app as any, path: '/graphql' });

  const PORT = process.env.PORT || 5000;
  httpServer.listen(PORT, () => {
    console.log(`Admin backend running at http://localhost:${PORT}/graphql`);
    console.log(`Subscriptions at      ws://localhost:${PORT}/graphql`);
  });
}

start().catch((err) => {
  console.error('Admin backend failed to start:', err);
  process.exit(1);
});
