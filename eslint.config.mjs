import js from '@eslint/js';
import tseslint from 'typescript-eslint';

/**
 * 全仓 ESLint 边界检查（ESLint 9 Flat Config）
 * 对应《3-三端协作与接入规范》中的核心硬规矩：
 * 1. 前端严禁引用后端或基础设施包，全仓禁用 Server Actions ("use server")
 * 2. 教师端与学生端后端互不直接 import，引用平台只能从 backend/platform/public 引入
 * 3. libs/* 与 apps/worker 严禁引用 next/* 或 apps/web
 */

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/.next/**',
      '**/dist/**',
      '**/build/**',
      '**/out/**',
      '**/*.d.ts',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx,js,mjs}'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  // 规则 1：全仓禁用 Server Actions ("use server")
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ExpressionStatement > Literal[value="use server"]',
          message: '禁止使用 "use server" / Server Actions，请通过 /api/v2/* Route Handler 通信。',
        },
      ],
    },
  },
  // 规则 2：前后端分离（frontend 严禁引用 backend 或 @acp/infra）
  {
    files: ['apps/web/src/frontend/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/backend/*', '**/backend/**', '@acp/infra', '@acp/infra/*'],
              message: 'frontend/ 严禁引用 backend/ 或 @acp/infra，请通过 fetch 调用 /api/v2/*。',
            },
            {
              group: ['pg', 'ioredis', 'minio', 'drizzle-orm', 'drizzle-orm/*'],
              message: 'frontend/ 严禁直接引入数据库、Redis 或 MinIO 客户端。',
            },
          ],
        },
      ],
    },
  },
  // 规则 3a：教师端后端禁止引用学生端，引用平台只能走 public 入口
  {
    files: ['apps/web/src/backend/teacher/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/backend/student', '@/backend/student/*', '**/backend/student/**'],
              message: 'backend/teacher 严禁直接引用 backend/student，请通过 @acp/contracts/cross-end 约定接口。',
            },
            {
              group: ['@/backend/platform/*', '!@/backend/platform/public'],
              message: '引用平台公共能力只能从 @/backend/platform/public 引入。',
            },
          ],
        },
      ],
    },
  },
  // 规则 3b：学生端后端禁止引用教师端，引用平台只能走 public 入口
  {
    files: ['apps/web/src/backend/student/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/backend/teacher', '@/backend/teacher/*', '**/backend/teacher/**'],
              message: 'backend/student 严禁直接引用 backend/teacher，请通过 @acp/contracts/cross-end 约定接口。',
            },
            {
              group: ['@/backend/platform/*', '!@/backend/platform/public'],
              message: '引用平台公共能力只能从 @/backend/platform/public 引入。',
            },
          ],
        },
      ],
    },
  },
  // 规则 4：libs/* 与 apps/worker 严禁引用 next/* 或 apps/web
  {
    files: ['libs/**/*.{ts,tsx}', 'apps/worker/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['next', 'next/*', '@/app/*', '@/frontend/*', '@/backend/*', '**/apps/web/**'],
              message: 'libs/* 与 apps/worker 严禁引用 next/* 或 apps/web 内部代码。',
            },
          ],
        },
      ],
    },
  },
);
