import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { browserSessions, getDb, users } from '@acp/infra/db';
import type { SessionUser, UserRole } from '@acp/contracts/http';
import { AppError } from './http';

/**
 * 浏览器会话管理（对照旧项目 platform/backend/app/services/browser_sessions.py）
 * - Cookie 名沿用 agentedu_session，12 小时有效，HttpOnly + SameSite=Lax
 * - 数据库只存 token 的 SHA-256 哈希，不存明文
 * - 同一账号新登录会替换旧会话（单点互踢）
 */

export const SESSION_COOKIE_NAME = 'agentedu_session';
export const SESSION_TTL_SECONDS = 12 * 60 * 60; // 12 小时

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function getAllowedOrigins(): string[] {
  const configured = process.env.APP_ORIGIN ?? 'http://127.0.0.1:8089';
  const extras = (process.env.BROWSER_ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return [configured, ...extras];
}

function isLoopbackEquivalent(origin: string, allowed: string): boolean {
  try {
    const o = new URL(origin);
    const a = new URL(allowed);
    if (o.protocol !== a.protocol || o.port !== a.port) return false;
    return (
      LOOPBACK_HOSTS.has(o.hostname.toLowerCase()) &&
      LOOPBACK_HOSTS.has(a.hostname.toLowerCase())
    );
  } catch {
    return false;
  }
}

/**
 * 写操作 Origin 来源校验（防跨站请求伪造）
 * 本机开发时 localhost / 127.0.0.1 / [::1] 同协议同端口视为等价来源
 */
export function assertAllowedOrigin(request: Request): void {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return;
  }
  const origin = request.headers.get('origin');
  if (!origin) {
    return; // 允许 curl / 同源服务端探活等无 Origin 头请求
  }
  const allowed = getAllowedOrigins();
  if (allowed.includes(origin) || allowed.some((a) => isLoopbackEquivalent(origin, a))) {
    return;
  }
  throw new AppError('FORBIDDEN', '请求来源不被允许');
}

function isSecureCookie(): boolean {
  const origin = process.env.APP_ORIGIN ?? '';
  return origin.startsWith('https:');
}

/**
 * 创建新会话（互踢旧会话）并写入 HttpOnly Cookie
 */
export async function createBrowserSession(userId: string): Promise<string> {
  const db = getDb();
  const rawToken = randomBytes(48).toString('base64url');
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  await db.transaction(async (tx) => {
    await tx.delete(browserSessions).where(eq(browserSessions.userId, userId));
    await tx.insert(browserSessions).values({
      tokenHash,
      userId,
      expiresAt,
    });
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookie(),
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });

  return tokenHash;
}

/**
 * 撤销指定用户的所有会话（重置密码、注销等场景）
 */
export async function revokeAllSessionsForUser(userId: string): Promise<void> {
  const db = getDb();
  await db.delete(browserSessions).where(eq(browserSessions.userId, userId));
}

/**
 * 退出登录：删除当前 Cookie 对应会话并清除浏览器 Cookie
 */
export async function revokeCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const db = getDb();
    await db
      .delete(browserSessions)
      .where(eq(browserSessions.tokenHash, hashSessionToken(token)));
  }
  cookieStore.delete({ name: SESSION_COOKIE_NAME, path: '/' });
}

/**
 * 读取当前登录用户；未登录、会话过期或账号停用返回 null
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const db = getDb();
  const tokenHash = hashSessionToken(token);
  const now = new Date();

  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      role: users.role,
      isActive: users.isActive,
      deletedAt: users.deletedAt,
    })
    .from(browserSessions)
    .innerJoin(users, eq(browserSessions.userId, users.id))
    .where(
      and(
        eq(browserSessions.tokenHash, tokenHash),
        isNull(browserSessions.revokedAt),
        gt(browserSessions.expiresAt, now),
      ),
    )
    .limit(1);

  const row = rows[0];
  if (!row || !row.isActive || row.deletedAt !== null) {
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    fullName: row.fullName ?? '',
    role: row.role as UserRole,
  };
}
