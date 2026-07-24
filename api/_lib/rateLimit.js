import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

const redis = Redis.fromEnv();

// Brute-force login protection: 8 attempts / minute per IP.
export const loginRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(8, '1 m'),
  prefix: 'ratelimit:login',
});

// Verification spam protection: 20 attempts / minute per IP.
export const verifyRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(20, '1 m'),
  prefix: 'ratelimit:verify',
});

// Status-lookup guessing protection: 15 attempts / minute per IP.
export const statusRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(15, '1 m'),
  prefix: 'ratelimit:status',
});

/** Returns true (and 429s the response) if the request should be blocked. */
export async function enforceRateLimit(res, limiter, key) {
  const { success, reset } = await limiter.limit(key);
  if (!success) {
    res.setHeader('Retry-After', Math.ceil((reset - Date.now()) / 1000));
    res.status(429).json({ error: 'RATE_LIMITED', message: 'Too many attempts. Please try again shortly.' });
    return true;
  }
  return false;
}
