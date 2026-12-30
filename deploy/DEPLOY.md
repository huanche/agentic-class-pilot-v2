# 首次部署到测试服务器清单（隔离空库，不碰旧系统）

> 目标：在 `tencent-pilot` 上启动独立的 `acpv2` 容器组（`redis` + `web` + `worker`，端口 `127.0.0.1:8089`），使用独立空库 `education_v2` 和独立空桶 `acp-v2-media`，完全不影响正在运行的旧项目。

## 1. 在现有 PostgreSQL 里新建空库与两个账号

```bash
docker exec -it agentedu-final-database-1 psql -U platform -d postgres
```

执行 SQL（把密码改成强随机密码）：

```sql
CREATE DATABASE education_v2;
CREATE USER acp_v2_migrate WITH PASSWORD '替换成强密码1';
CREATE USER acp_v2_app WITH PASSWORD '替换成强密码2';
GRANT ALL PRIVILEGES ON DATABASE education_v2 TO acp_v2_migrate;
\c education_v2
GRANT ALL ON SCHEMA public TO acp_v2_migrate;
```

> 建表迁移跑完后，再给 `acp_v2_app` 授予 `education` Schema 的读写权限（不给建表/删表权限）：
> ```sql
> GRANT USAGE ON SCHEMA education TO acp_v2_app;
> GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA education TO acp_v2_app;
> ALTER DEFAULT PRIVILEGES IN SCHEMA education GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO acp_v2_app;
> ```

## 2. 在现有 MinIO 里新建空桶

打开 MinIO 控制台（本地 SSH 隧道映射 `59001`）或使用 `mc`，新建空桶：
- Bucket 名称：`acp-v2-media`（保持私有，不开放匿名读写）

## 3. 拉取新仓库并填写 `.env`

```bash
cd /opt
git clone <你的 agentic-class-pilot-v2 仓库地址> agentic-class-pilot-v2
cd /opt/agentic-class-pilot-v2
cp .env.example .env
nano .env
```

> 注意：`.env` 里的 `DATABASE_URL`、`DATABASE_MIGRATE_URL` 和 `MINIO_ENDPOINT`，如果容器里连宿主机服务，请使用 `host.docker.internal`（或实测网关 IP `172.19.0.1`，确认端口可达）。

## 4. 执行 27 张表迁移

```bash
# 在安装了 pnpm 的环境中运行（或在容器内运行）
DATABASE_MIGRATE_URL="postgresql://acp_v2_migrate:你的密码@127.0.0.1:55432/education_v2" \
  pnpm --filter @acp/infra db:migrate
```

确认出现：`数据库迁移完成（Schema: education）。`

## 5. 启动 `acpv2` 三个新容器

```bash
docker compose -f deploy/docker-compose.v2.yml up -d --build
docker compose -f deploy/docker-compose.v2.yml ps
```

## 6. 在自己电脑通过 SSH 隧道验收

```powershell
ssh -L 8089:127.0.0.1:8089 <用户名>@<服务器IP>
```

浏览器打开 `http://127.0.0.1:8089`，依次验收：
1. 注册账号 → 服务端日志看到 `[DEV MAIL]` 验证码 → 填入注册成功自动跳转；
2. 退出登录 → 重新登录 → 刷新页面保持登录；
3. 往 `education.teacher_jobs` 或 `education.student_jobs` 插入一条 `job_type = 'ping_test'`、`status = 'queued'` 的记录，观察 `docker compose -f deploy/docker-compose.v2.yml logs -f worker`，确认几秒内变成 `completed (100%)`。

> **下一步**：手动部署成功 1 次后，再接入 GitHub Actions 自动构建部署。**老数据迁移留到师生端开发完成、准备切流前再做！**
