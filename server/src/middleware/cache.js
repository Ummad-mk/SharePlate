import { cacheGet, cacheSet } from '../config/redis.js';

/**
 * Express middleware that caches successful public GET JSON responses
 * (Redis when REDIS_URL is set, in-memory otherwise).
 */
export function cacheResponse(ttlSeconds = 60, namespace = 'http') {
  return async (req, res, next) => {
    if (req.method !== 'GET' || process.env.NODE_ENV === 'test') return next();
    const key = `${namespace}:${req.originalUrl}`;
    const maxAge = Math.min(ttlSeconds, 30);
    const cacheControl = `public, max-age=${maxAge}, stale-while-revalidate=60`;
    try {
      const hit = await cacheGet(key);
      if (hit) {
        res.set('X-Cache', 'HIT');
        res.set('Cache-Control', cacheControl);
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
        res.set('Cache-Control', cacheControl);
      }
      return originalJson(body);
    };
    next();
  };
}
