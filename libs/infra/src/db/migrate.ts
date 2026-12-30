import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';

const { Pool } = pg;

/**
 * 数据库迁移入口（使用高权限 DATABASE_MIGRATE_URL）
 * 1. 先确保唯一物理 Schema "education" 存在
 * 2. 再执行 Drizzle 生成的迁移 SQL
 */
async function main() {
  const connectionString = process.env.DATABASE_MIGRATE_URL ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('缺少环境变量 DATABASE_MIGRATE_URL 或 DATABASE_URL');
  }

  const pool = new Pool({ connectionString, max: 1 });
  try {
    const db = drizzle(pool);
    await migrate(db, { migrationsFolder: './drizzle' });
    console.log('数据库迁移完成（Schema: education）。');
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('数据库迁移失败：', err);
  process.exit(1);
});
