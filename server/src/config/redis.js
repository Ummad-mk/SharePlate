import Redis from 'ioredis';
import { env } from './env.js';

/**
 * Tiny cache facade. Uses Redis when REDIS_URL is set, otherwise falls back to
 * a process-local Map with TTLs so the app works the same in dev/tests.
 */
const memory = new Map();
const MAX_MEMORY_ENTRIES = 500;
let client = null;
let redisReady = false;

if (env.redisUrl) {
  client = new Redis(env.redisUrl, {
    maxRetriesPerRequest: 2,
    enableOfflineQueue: false,
    lazyConnect: false,
    connectTimeout: 5000
  });
  client.on('ready', () => {
    redisReady = true;
    console.log('[redis] connected');
  });
  client.on('end', () => {
    redisReady = false;
  });
  client.on('error', (err) => {
    redisReady = false;
    console.warn('[redis] error:', err.message);
  });
}

const PREFIX = 'shareplate:';

function memGet(key) {
  const hit = memory.get(key);
  if (!hit) return null;
  if (hit.expires < Date.now()) {
    memory.delete(key);
    return null;
  }
  return hit.value;
}

export async function cacheGet(key) {
  try {
    if (client && redisReady) {
      const raw = await client.get(PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    }
  } catch {
    // fall through to memory
  }
  return memGet(key);
}

export async function cacheSet(key, value, ttlSeconds = 60) {
  try {
    if (client && redisReady) {
      await client.set(PREFIX + key, JSON.stringify(value), 'EX', ttlSeconds);
      return;
    }
  } catch {
    // fall through to memory
  }
  if (memory.size >= MAX_MEMORY_ENTRIES && !memory.has(key)) {
    const oldestKey = memory.keys().next().value;
    if (oldestKey !== undefined) memory.delete(oldestKey);
  }
  memory.set(key, { value, expires: Date.now() + ttlSeconds * 1000 });
}

export async function cacheDelPrefix(prefix) {
  for (const key of memory.keys()) {
    if (key.startsWith(prefix)) memory.delete(key);
  }
  try {
    if (client && redisReady) {
      const stream = client.scanStream({ match: `${PREFIX}${prefix}*`, count: 100 });
      for await (const keys of stream) {
        if (keys.length) await client.del(...keys);
      }
    }
  } catch {
    // best effort
  }
}

/** Returns cached JSON for `key`, or computes + stores it. */
export async function cached(key, ttlSeconds, compute) {
  const hit = await cacheGet(key);
  if (hit !== null) return hit;
  const value = await compute();
  await cacheSet(key, value, ttlSeconds);
  return value;
}

export function redisStatus() {
  if (!env.redisUrl) return 'disabled';
  return redisReady ? 'connected' : 'unavailable';
}

export async function closeRedis() {
  if (client) await client.quit().catch(() => {});
}
