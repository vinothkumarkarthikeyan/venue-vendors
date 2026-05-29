"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const express_1 = __importDefault(require("express"));
const apollo_server_express_1 = require("apollo-server-express");
const typeDefs_1 = require("./schema/typeDefs");
const resolvers_1 = require("./schema/resolvers");
const data_source_1 = require("./data-source");
async function start() {
    await data_source_1.AppDataSource.initialize();
    console.log('Admin backend DB connected');
    const app = (0, express_1.default)();
    const server = new apollo_server_express_1.ApolloServer({
        typeDefs: typeDefs_1.typeDefs,
        resolvers: resolvers_1.resolvers,
        // Extract x-admin-token header and pass as context to all resolvers
        context: ({ req }) => ({
            adminToken: req.headers['x-admin-token'],
        }),
    });
    await server.start();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    server.applyMiddleware({ app: app, path: '/graphql' });
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Admin backend running at http://localhost:${PORT}/graphql`);
    });
}
start().catch((err) => {
    console.error('Admin backend failed to start:', err);
    process.exit(1);
});
