import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema/index.ts',
  out: './drizzle',
  dialect: 'postgresql',
  schemaFilter: ['education'],
  dbCredentials: {
    url: process.env.DATABASE_MIGRATE_URL ?? process.env.DATABASE_URL ?? '',
  },
});
