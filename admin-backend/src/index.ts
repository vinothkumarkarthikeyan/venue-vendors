import 'reflect-metadata';
import express from 'express';
import { ApolloServer } from 'apollo-server-express';
import { typeDefs } from './schema/typeDefs';
import { resolvers } from './schema/resolvers';
import { AppDataSource } from './data-source';

async function start() {
  await AppDataSource.initialize();
  console.log('Admin backend DB connected');

  const app = express();

  const server = new ApolloServer({
    typeDefs,
    resolvers,
    // Extract x-admin-token header and pass as context to all resolvers
    context: ({ req }) => ({
      adminToken: req.headers['x-admin-token'] as string | undefined,
    }),
  });

  await server.start();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  server.applyMiddleware({ app: app as any, path: '/graphql' });

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Admin backend running at http://localhost:${PORT}/graphql`);
  });
}

start().catch((err) => {
  console.error('Admin backend failed to start:', err);
  process.exit(1);
});
