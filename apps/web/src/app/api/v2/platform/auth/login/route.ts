import { z } from 'zod';
import { and, eq, isNull } from 'drizzle-orm';
import { getDb, users } from '@acp/infra/db';
import { checkRateLimit } from '@acp/infra/redis';
import { AppError, handleApiError, jsonOk } from '@/backend/platform/http';
import { hashPassword, verifyPassword } from '@/backend/platform/password';
import { assertAllowedOrigin, createBrowserSession } from '@/backend/platform/session';

const LoginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(1, '请输入密码'),
});

export async function POST(request: Request) {
  try {
    assertAllowedOrigin(request);
    const body = LoginSchema.parse(await request.json());
    const email = body.email.trim().toLowerCase();

    try {
      const rl = await checkRateLimit('login', email, 10, 60);
      if (!rl.allowed) {
        throw new AppError('RATE_LIMITED', '登录尝试过于频繁，请稍后再试');
      }
    } catch (err) {
      if (err instanceof AppError) throw err;
    }

    const db = getDb();
    const rows = await db
      .select()
      .from(users)
      .where(and(eq(users.email, email), isNull(users.deletedAt)))
      .limit(1);

    const user = rows[0];
    if (!user) {
      throw new AppError('UNAUTHORIZED', '邮箱或密码错误');
    }

    const { valid, needsRehash } = await verifyPassword(body.password, user.hashedPassword);
    if (!valid) {
      throw new AppError('UNAUTHORIZED', '邮箱或密码错误');
    }
    if (!user.isActive) {
      throw new AppError('FORBIDDEN', '账号已被停用');
    }

    // 老库 bcrypt 密码登录成功自动升级为 Argon2id
    if (needsRehash) {
      const upgradedHash = await hashPassword(body.password);
      await db
        .update(users)
        .set({ hashedPassword: upgradedHash, updatedAt: new Date() })
        .where(eq(users.id, user.id));
    }

    await createBrowserSession(user.id);

    return jsonOk({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName ?? '',
        role: user.role,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
