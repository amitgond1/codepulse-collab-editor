const dotenv = require("dotenv");

dotenv.config();

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 4000),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  redisUrl: process.env.REDIS_URL || "redis://127.0.0.1:6379",
  allowInMemoryRedis:
    String(process.env.ALLOW_IN_MEMORY_REDIS || "true").toLowerCase() === "true",
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/collab_editor",
  useMongo: String(process.env.USE_MONGO || "false").toLowerCase() === "true",
  roomTtlSeconds: Number(process.env.ROOM_TTL_SECONDS || 86400),
  defaultLanguage: process.env.DEFAULT_LANGUAGE || "javascript"
};

module.exports = env;
