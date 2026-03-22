const { Server } = require("socket.io");
const { createAdapter } = require("@socket.io/redis-adapter");
const { isOriginAllowed } = require("../config/cors");
const { pubClient, subClient, isRedisAvailable } = require("../config/redis");
const { registerCollabHandlers } = require("./collabHandler");
const { SOCKET_EVENTS } = require("../utils/events");

const setupSocketServer = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (isOriginAllowed(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error(`CORS blocked origin: ${origin}`));
      },
      methods: ["GET", "POST"],
      credentials: true
    },
    transports: ["websocket"]
  });

  if (isRedisAvailable()) {
    // Redis adapter enables cross-instance room broadcasts for horizontal scaling.
    io.adapter(createAdapter(pubClient, subClient));
  } else {
    // eslint-disable-next-line no-console
    console.warn("Socket.io Redis adapter disabled (in-memory local mode).");
  }

  io.on(SOCKET_EVENTS.CONNECTION, (socket) => {
    registerCollabHandlers(io, socket);
  });

  return io;
};

module.exports = { setupSocketServer };
