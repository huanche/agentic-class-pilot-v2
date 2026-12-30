# Agentic Class Pilot v2 — 开发与 AI 协作硬规矩

本仓库为 **TypeScript pnpm Monorepo**（Next.js App Router + PostgreSQL 16 + Redis 7.4 + MinIO），旧仓库仅作只读参考，严禁把旧代码直接复制进根目录。

## 1. 目录与职责边界

- **基座**：`libs/*`、`deploy/*`、`apps/web/src/frontend/{components,platform}`、`apps/web/src/backend/platform`、`apps/worker/src/main.ts`
- **教师端**：`apps/web/src/frontend/teacher`、`apps/web/src/backend/teacher`、`apps/worker/src/jobs/teacher`、`libs/contracts/courseware.ts`
- **学生端**：`apps/web/src/frontend/student`、`apps/web/src/backend/student`、`apps/worker/src/jobs/student`
- **改公共文件规矩**：修改 `libs/infra/db/schema` 或 `libs/contracts`（`courseware.ts` 除外）前须先对齐，由基座统一合入 `main`。

## 2. 五条硬规矩（禁止违反）

1. **前后端分离**：`frontend/` 严禁引用 `backend/` 或 `libs/infra/`；只通过 `fetch` 调 `/api/v2/*`，严禁使用 `"use server"` / Server Actions。
2. **三端互不乱引用**：`backend/teacher` 与 `backend/student` 互不直接 `import`；引用平台公共能力只能从 `backend/platform/public.ts` 引入。
3. **Worker 与 `libs/` 隔离**：`libs/*` 与 `apps/worker` 严禁引用 `next/*` 或 `apps/web`。
4. **数据库操作底线**：
   - 物理 Schema 唯一为 `education`（数据库 `education_v2`），禁止新建业务表在默认 `public` Schema。
   - 每个接口第一行先鉴权，再直接用 `db` 查**自己的表**；严禁改他人表，严禁跨模块传事务对象 `tx`。
   - 禁止在数据库事务内调大模型、TTS 或传 MinIO 文件；`GET` 查询禁止加行锁；并发编辑须带 `version` 防覆盖（冲突返回 `409`）。
5. **AI 与 `.env` 自治**：
   - 教师端和学生端各自维护自己的 `pi-agent` 与 `.env`（已加入 `.gitignore`），后台批量造课/提取知识点不套用 `pi-agent` 循环。

## 3. 提交前检查

- 禁止直推 `main`；开 `feat/<端>-<功能>` 分支提 PR 合并。
- 提交前必须通过：`pnpm typecheck && pnpm lint && pnpm test`。
