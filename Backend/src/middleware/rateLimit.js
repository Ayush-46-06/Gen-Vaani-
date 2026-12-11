/**
 * Lightweight sliding-window in-memory rate limiter for public booking endpoints.
 * Designed for low-overhead bot and flood protection behind Render/Cloudflare proxies.
 */

const stores = new Map();

export function createRateLimiter({
  id = 'default',
  windowMs = 15 * 60 * 1000,
  max = 6,
  message = 'Too many requests. Please wait a few minutes before trying again.',
} = {}) {
  const buckets = new Map();
  stores.set(id, buckets);

  // Periodic cleanup of expired timestamps
  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, timestamps] of buckets.entries()) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        buckets.delete(key);
      } else {
        buckets.set(key, fresh);
      }
    }
  }, Math.max(windowMs, 60_000));

  if (typeof cleanupTimer.unref === 'function') {
    cleanupTimer.unref();
  }

  return (req, res, next) => {
    const rawIp =
      req.ip ||
      req.headers['cf-connecting-ip'] ||
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      'unknown';

    const now = Date.now();
    const cutoff = now - windowMs;
    const recent = (buckets.get(rawIp) || []).filter((ts) => ts > cutoff);

    if (recent.length >= max) {
      const retryAfterSec = Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000));
      res.set('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        message,
      });
    }

    recent.push(now);
    buckets.set(rawIp, recent);
    return next();
  };
}
