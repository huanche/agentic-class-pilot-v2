import { z } from 'zod';
import { and, eq, isNull } from 'drizzle-orm';
import { getDb, users } from '@acp/infra/db';
import { AppError, handleApiError, jsonOk } from '@/backend/platform/http';
import { hashPassword } from '@/backend/platform/password';
import { assertAllowedOrigin, revokeAllSessionsForUser } from '@/backend/platform/session';
import { consumeVerificationCode } from '@/backend/platform/verification';

const ResetPasswordSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  code: z.string().regex(/^\d{6}$/, '请输入 6 位数字验证码'),
  newPassword: z.string().min(8, '新密码至少需要 8 位').max(128, '密码过长'),
});

export async function POST(request: Request) {
  try {
    assertAllowedOrigin(request);
    const body = ResetPasswordSchema.parse(await request.json());
    const email = body.email.trim().toLowerCase();
    const db = getDb();

    await consumeVerificationCode(email, 'reset_password', body.code);

    const rows = await db
      .select({ id: users.id, isActive: users.isActive })
      .from(users)
      .where(and(eq(users.email, email), isNull(users.deletedAt)))
      .limit(1);

    const user = rows[0];
    if (!user || !user.isActive) {
      throw new AppError('BAD_REQUEST', '验证码不存在或已过期，请重新获取');
    }

    const hashedPassword = await hashPassword(body.newPassword);
    await db
      .update(users)
      .set({ hashedPassword, updatedAt: new Date() })
      .where(eq(users.id, user.id));

    // 重置密码后踢掉旧会话
    await revokeAllSessionsForUser(user.id);

    return jsonOk({ message: '密码已重置，请使用新密码登录' });
  } catch (err) {
    return handleApiError(err);
  }
}
