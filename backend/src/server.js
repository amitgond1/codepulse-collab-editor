const http = require("http");
const app = require("./app");
const env = require("./config/env");
const { connectRedisClients, disconnectRedisClients } = require("./config/redis");
const { connectDatabase, disconnectDatabase } = require("./config/database");
const { setupSocketServer } = require("./sockets");

const startServer = async () => {
  try {
    await connectRedisClients();
    await connectDatabase();

    const server = http.createServer(app);
    setupSocketServer(server);

    server.listen(env.port, () => {
      // eslint-disable-next-line no-console
      console.log(`Backend running on port ${env.port}`);
    });

    const gracefulShutdown = async () => {
      // eslint-disable-next-line no-console
      console.log("Received shutdown signal, closing resources...");
      server.close(async () => {
        await Promise.all([disconnectRedisClients(), disconnectDatabase()]);
        process.exit(0);
      });
    };

    process.on("SIGINT", gracefulShutdown);
    process.on("SIGTERM", gracefulShutdown);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Failed to start backend", error);
    process.exit(1);
  }
};

startServer();
