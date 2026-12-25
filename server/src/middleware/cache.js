import { cacheGet, cacheSet } from '../config/redis.js';

/**
 * Express middleware that caches successful public GET JSON responses
 * (Redis when REDIS_URL is set, in-memory otherwise).
 */
export function cacheResponse(ttlSeconds = 60, namespace = 'http') {
  return async (req, res, next) => {
    if (req.method !== 'GET' || process.env.NODE_ENV === 'test') return next();
    const key = `${namespace}:${req.originalUrl}`;
    try {
      const hit = await cacheGet(key);
      if (hit) {
        res.set('X-Cache', 'HIT');
        res.set('Cache-Control', `public, max-age=${Math.min(ttlSeconds, 30)}`);
        return res.json(hit);
      }
    } catch {
      // cache is best effort
    }

    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode === 200) {
        cacheSet(key, body, ttlSeconds).catch(() => {});
        res.set('X-Cache', 'MISS');
      }
      return originalJson(body);
    };
    next();
  };
}
