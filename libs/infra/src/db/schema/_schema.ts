import { pgSchema } from 'drizzle-orm/pg-core';

/**
 * PostgreSQL 唯一物理 Schema：education
 * 数据库名：education_v2
 * 全库 27 张业务表统一放在此 Schema 下，不再使用默认 public Schema。
 */
export const educationSchema = pgSchema('education');
