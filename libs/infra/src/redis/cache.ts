import { getRedis } from './client';

const DEFAULT_COURSE_CACHE_TTL_SEC = 600; // 10 分钟

/**
 * 已发布课件读缓存（Cache-Aside）
 * 解决大量学生同时打开同一门课反复查询数据库的问题。
 * Redis 临时不可用时自动降级回源 loader，不影响上课主流程。
 */
export async function getOrSetCourseCache<T>(
  key: string,
  loader: () => Promise<T>,
  ttlSeconds: number = DEFAULT_COURSE_CACHE_TTL_SEC,
): Promise<T> {
  const redisKey = `acp:course_cache:${key}`;
  try {
    const redis = getRedis();
    const cached = await redis.get(redisKey);
    if (cached !== null) {
      return JSON.parse(cached) as T;
    }
  } catch {
    // 缓存读取失败直接回源查库，不阻塞业务
  }

  const value = await loader();

  try {
    const redis = getRedis();
    await redis.set(redisKey, JSON.stringify(value), 'EX', ttlSeconds);
  } catch {
    // 缓存写入失败忽略
  }

  return value;
}

/**
 * 教师重新发布或修改课程公开内容时主动失效缓存
 */
export async function invalidateCourseCache(key: string): Promise<void> {
  try {
    const redis = getRedis();
    await redis.del(`acp:course_cache:${key}`);
  } catch {
    // 缓存删除失败忽略（依赖 TTL 自动过期）
  }
}
