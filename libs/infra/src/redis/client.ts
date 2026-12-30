import Redis from 'ioredis';

const globalForRedis = globalThis as unknown as {
  __acpRedis?: Redis;
};

/**
 * 统一 Redis 客户端（懒连接单例）
 * 第一阶段用途：已发布课件读缓存、验证码/登录防刷计数
 */
export function getRedis(): Redis {
  if (!globalForRedis.__acpRedis) {
    const url = process.env.REDIS_URL;
    if (!url) {
      throw new Error('缺少环境变量 REDIS_URL');
    }
    globalForRedis.__acpRedis = new Redis(url, {
      maxRetriesPerRequest: 2,
      lazyConnect: true,
      enableOfflineQueue: false,
    });
  }
  return globalForRedis.__acpRedis;
}

export async function closeRedis(): Promise<void> {
  if (globalForRedis.__acpRedis) {
    await globalForRedis.__acpRedis.quit();
    globalForRedis.__acpRedis = undefined;
  }
}
