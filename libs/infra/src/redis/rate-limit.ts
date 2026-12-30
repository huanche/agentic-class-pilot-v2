import { getRedis } from './client';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

/**
 * 轻量固定窗口限流计数（验证码重发冷却、登录防爆破）
 */
export async function checkRateLimit(
  scope: string,
  identifier: string,
  maxAttempts: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const redis = getRedis();
  const key = `acp:rl:${scope}:${identifier}`;

  const count = await redis.incr(key);
  if (count === 1) {
    await redis.expire(key, windowSeconds);
  }

  const ttl = await redis.ttl(key);
  const retryAfterSec = ttl > 0 ? ttl : windowSeconds;
  const remaining = Math.max(0, maxAttempts - count);

  return {
    allowed: count <= maxAttempts,
    remaining,
    retryAfterSec: count <= maxAttempts ? 0 : retryAfterSec,
  };
}
