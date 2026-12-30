import { createHash, randomInt } from 'node:crypto';
import nodemailer from 'nodemailer';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { emailVerifications, getDb } from '@acp/infra/db';
import { checkRateLimit } from '@acp/infra/redis';
import { AppError } from './http';

/**
 * 邮箱验证码服务（对照旧项目 platform/backend/app/api/routes/users.py）
 * - 6 位数字验证码，10 分钟有效
 * - 加盐哈希：sha256("${email.toLowerCase()}:${code}")
 * - 60 秒重发冷却 + 每天最多 10 次（走 Redis checkRateLimit，Redis 不可用时降级放行）
 * - 最多错 5 次失效，验证成功后立即标记 used_at
 */

export type VerificationPurpose = 'register' | 'reset_password';

const CODE_TTL_MINUTES = 10;
const RESEND_COOLDOWN_SEC = 60;
const DAILY_SEND_LIMIT = 10;
const MAX_ATTEMPTS = 5;

function hashCode(email: string, code: string): string {
  return createHash('sha256')
    .update(`${email.trim().toLowerCase()}:${code.trim()}`)
    .digest('hex');
}

async function safeRateLimit(
  scope: string,
  identifier: string,
  max: number,
  windowSec: number,
  message: string,
): Promise<void> {
  try {
    const res = await checkRateLimit(scope, identifier, max, windowSec);
    if (!res.allowed) {
      throw new AppError('RATE_LIMITED', message);
    }
  } catch (err) {
    if (err instanceof AppError) throw err;
    // 本地未启动 Redis 时不阻塞开发测试
  }
}

async function sendMail(to: string, subject: string, text: string): Promise<void> {
  const host = process.env.SMTP_HOST;
  const from = process.env.EMAILS_FROM ?? 'noreply@example.com';

  if (!host || process.env.NODE_ENV !== 'production') {
    console.log(`[DEV MAIL] To: ${to} | Subject: ${subject} | ${text}`);
    if (!host) return;
  }

  const port = Number.parseInt(process.env.SMTP_PORT ?? '1025', 10);
  const transporter = nodemailer.createTransport({
    host,
    port: Number.isFinite(port) ? port : 1025,
    secure: port === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD ?? '' }
      : undefined,
  });

  await transporter.sendMail({ from, to, subject, text });
}

export async function issueVerificationCode(
  rawEmail: string,
  purpose: VerificationPurpose,
): Promise<void> {
  const email = rawEmail.trim().toLowerCase();

  await safeRateLimit(
    `email_code_cd_${purpose}`,
    email,
    1,
    RESEND_COOLDOWN_SEC,
    '发送过于频繁，请 60 秒后再试',
  );
  await safeRateLimit(
    `email_code_daily_${purpose}`,
    email,
    DAILY_SEND_LIMIT,
    24 * 60 * 60,
    '今天发送验证码次数已达上限，请明天再试',
  );

  const db = getDb();
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60 * 1000);

  await db
    .delete(emailVerifications)
    .where(and(eq(emailVerifications.email, email), eq(emailVerifications.purpose, purpose)));

  await db.insert(emailVerifications).values({
    email,
    purpose,
    codeHash: hashCode(email, code),
    expiresAt,
  });

  const actionLabel = purpose === 'register' ? '注册账号' : '重置密码';
  await sendMail(
    email,
    `【Agentic Class Pilot】${actionLabel}验证码`,
    `您的验证码是：${code}（${CODE_TTL_MINUTES} 分钟内有效，请勿泄露给他人）`,
  );
}

export async function consumeVerificationCode(
  rawEmail: string,
  purpose: VerificationPurpose,
  code: string,
): Promise<void> {
  const email = rawEmail.trim().toLowerCase();
  const db = getDb();

  const rows = await db
    .select()
    .from(emailVerifications)
    .where(
      and(
        eq(emailVerifications.email, email),
        eq(emailVerifications.purpose, purpose),
        isNull(emailVerifications.usedAt),
      ),
    )
    .orderBy(desc(emailVerifications.createdAt))
    .limit(1);

  const record = rows[0];
  if (!record || record.expiresAt.getTime() < Date.now()) {
    throw new AppError('BAD_REQUEST', '验证码不存在或已过期，请重新获取');
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    throw new AppError('BAD_REQUEST', '验证码错误次数过多，请重新获取');
  }

  if (record.codeHash !== hashCode(email, code)) {
    await db
      .update(emailVerifications)
      .set({ attempts: record.attempts + 1 })
      .where(eq(emailVerifications.id, record.id));
    throw new AppError('BAD_REQUEST', '验证码错误');
  }

  await db
    .update(emailVerifications)
    .set({ usedAt: new Date() })
    .where(eq(emailVerifications.id, record.id));
}
