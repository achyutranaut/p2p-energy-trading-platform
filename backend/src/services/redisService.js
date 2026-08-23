const Redis = require('ioredis');

let redisClient = null;
let isConnected = false;

function initRedis() {
  const redisUrl = process.env.REDIS_URI || 'redis://127.0.0.1:6379';
  try {
    redisClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 1,
      retryStrategy: (times) => {
        if (times > 3) {
          console.warn('[Redis] Connection failed, continuing without cache.');
          return null;
        }
        return Math.min(times * 100, 2000);
      },
    });

    redisClient.on('connect', () => {
      isConnected = true;
      console.log('[Redis] Connected successfully.');
    });

    redisClient.on('error', (err) => {
      isConnected = false;
    });
  } catch (err) {
    console.warn('[Redis] Initialization skipped:', err.message);
  }
}

async function getCache(key) {
  if (!isConnected || !redisClient) return null;
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

async function setCache(key, value, ttlSeconds = 60) {
  if (!isConnected || !redisClient) return;
  try {
    await redisClient.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  } catch {}
}

async function invalidateCache(pattern) {
  if (!isConnected || !redisClient) return;
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(...keys);
    }
  } catch {}
}

module.exports = {
  initRedis,
  getCache,
  setCache,
  invalidateCache,
};
