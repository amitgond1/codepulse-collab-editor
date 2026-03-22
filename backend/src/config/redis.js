const Redis = require("ioredis");
const env = require("./env");

const createInMemoryRedis = (sharedState) => {
  const state = sharedState || {
    hashes: new Map(),
    expirations: new Map()
  };

  const cleanupExpiredKey = (key) => {
    const expiresAt = state.expirations.get(key);
    if (expiresAt && Date.now() >= expiresAt) {
      state.expirations.delete(key);
      state.hashes.delete(key);
    }
  };

  const ensureHash = (key) => {
    cleanupExpiredKey(key);
    if (!state.hashes.has(key)) {
      state.hashes.set(key, new Map());
    }
    return state.hashes.get(key);
  };

  const client = {
    connect: async () => client,
    quit: async () => "OK",
    duplicate: () => createInMemoryRedis(state),
    exists: async (key) => {
      cleanupExpiredKey(key);
      return state.hashes.has(key) ? 1 : 0;
    },
    hset: async (key, fieldOrObject, value) => {
      const hash = ensureHash(key);
      let changed = 0;

      if (typeof fieldOrObject === "object" && fieldOrObject !== null) {
        for (const [field, fieldValue] of Object.entries(fieldOrObject)) {
          if (!hash.has(field)) {
            changed += 1;
          }
          hash.set(field, String(fieldValue));
        }
        return changed;
      }

      if (!hash.has(fieldOrObject)) {
        changed += 1;
      }
      hash.set(fieldOrObject, String(value));
      return changed;
    },
    hgetall: async (key) => {
      cleanupExpiredKey(key);
      const hash = state.hashes.get(key);
      if (!hash) {
        return {};
      }
      return Object.fromEntries(hash.entries());
    },
    hget: async (key, field) => {
      cleanupExpiredKey(key);
      const hash = state.hashes.get(key);
      if (!hash) {
        return null;
      }
      return hash.has(field) ? hash.get(field) : null;
    },
    hincrby: async (key, field, increment) => {
      const hash = ensureHash(key);
      const currentValue = Number(hash.get(field) || 0);
      const nextValue = currentValue + Number(increment);
      hash.set(field, String(nextValue));
      return nextValue;
    },
    hdel: async (key, field) => {
      cleanupExpiredKey(key);
      const hash = state.hashes.get(key);
      if (!hash) {
        return 0;
      }
      return hash.delete(field) ? 1 : 0;
    },
    expire: async (key, ttlSeconds) => {
      cleanupExpiredKey(key);
      if (!state.hashes.has(key)) {
        return 0;
      }
      state.expirations.set(key, Date.now() + Number(ttlSeconds) * 1000);
      return 1;
    },
    multi: () => {
      const operations = [];
      const pipeline = {};

      const chain = (method) => (...args) => {
        operations.push([method, args]);
        return pipeline;
      };

      pipeline.hset = chain("hset");
      pipeline.hincrby = chain("hincrby");
      pipeline.hdel = chain("hdel");
      pipeline.expire = chain("expire");
      pipeline.exec = async () => {
        const results = [];
        for (const [method, args] of operations) {
          try {
            const result = await client[method](...args);
            results.push([null, result]);
          } catch (error) {
            results.push([error, null]);
          }
        }
        return results;
      };

      return pipeline;
    }
  };

  return client;
};

const buildRedisClient = () =>
  new Redis(env.redisUrl, {
    maxRetriesPerRequest: 1,
    enableReadyCheck: true,
    lazyConnect: true,
    retryStrategy: () => null
  });

const realClients = {
  redis: buildRedisClient(),
  pubClient: buildRedisClient(),
  subClient: buildRedisClient()
};

const fallbackClients = {
  redis: createInMemoryRedis(),
  pubClient: createInMemoryRedis(),
  subClient: createInMemoryRedis()
};

let redisAvailable = false;

const redisRef = { current: fallbackClients.redis };
const pubRef = { current: fallbackClients.pubClient };
const subRef = { current: fallbackClients.subClient };

const buildProxyClient = (ref) =>
  new Proxy(
    {},
    {
      get(_target, property) {
        const value = ref.current[property];
        if (typeof value === "function") {
          return value.bind(ref.current);
        }
        return value;
      }
    }
  );

const setActiveClients = (clients) => {
  redisRef.current = clients.redis;
  pubRef.current = clients.pubClient;
  subRef.current = clients.subClient;
};

setActiveClients(fallbackClients);

const onRedisError = (channel) => (error) => {
  if (env.nodeEnv !== "test") {
    // eslint-disable-next-line no-console
    console.warn(`[redis:${channel}] ${error.message}`);
  }
};

realClients.redis.on("error", onRedisError("main"));
realClients.pubClient.on("error", onRedisError("pub"));
realClients.subClient.on("error", onRedisError("sub"));

const connectRedisClients = async () => {
  try {
    await Promise.all([
      realClients.redis.connect(),
      realClients.pubClient.connect(),
      realClients.subClient.connect()
    ]);
    redisAvailable = true;
    setActiveClients(realClients);
  } catch (error) {
    redisAvailable = false;
    await Promise.allSettled([
      realClients.redis.disconnect(),
      realClients.pubClient.disconnect(),
      realClients.subClient.disconnect()
    ]);

    if (!env.allowInMemoryRedis) {
      throw error;
    }

    setActiveClients(fallbackClients);
    if (env.nodeEnv !== "test") {
      // eslint-disable-next-line no-console
      console.warn(
        `Redis unavailable (${error.message}). Running in local in-memory mode (single-instance only).`
      );
    }
  }
};

const disconnectRedisClients = async () => {
  await Promise.allSettled([
    redisRef.current.quit?.(),
    pubRef.current.quit?.(),
    subRef.current.quit?.()
  ]);
};

const isRedisAvailable = () => redisAvailable;

module.exports = {
  redis: buildProxyClient(redisRef),
  pubClient: buildProxyClient(pubRef),
  subClient: buildProxyClient(subRef),
  connectRedisClients,
  disconnectRedisClients,
  isRedisAvailable
};
