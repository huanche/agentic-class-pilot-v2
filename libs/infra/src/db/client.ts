import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema/index';

const { Pool } = pg;

function getPoolMax(): number {
  const raw = process.env.DB_POOL_MAX ?? '10';
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 10;
}

const globalForDb = globalThis as unknown as {
  __acpPgPool?: pg.Pool;
};

/**
 * 统一 PostgreSQL 连接池（在 Next.js 开发热更新时复用单例，避免爆连接）
 */
export function getPgPool(): pg.Pool {
  if (!globalForDb.__acpPgPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('缺少环境变量 DATABASE_URL');
    }
    globalForDb.__acpPgPool = new Pool({
      connectionString,
      max: getPoolMax(),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return globalForDb.__acpPgPool;
}

export function createDb(pool: pg.Pool = getPgPool()) {
  return drizzle(pool, { schema });
}

export type AcpDatabase = ReturnType<typeof createDb>;

/**
 * 按需懒初始化的默认 db 对象（首次访问时再读取 DATABASE_URL，避免构建期报错）
 */
let _db: AcpDatabase | undefined;
export function getDb(): AcpDatabase {
  if (!_db) {
    _db = createDb(getPgPool());
  }
  return _db;
}

export async function closePgPool(): Promise<void> {
  if (globalForDb.__acpPgPool) {
    await globalForDb.__acpPgPool.end();
    globalForDb.__acpPgPool = undefined;
    _db = undefined;
  }
}
