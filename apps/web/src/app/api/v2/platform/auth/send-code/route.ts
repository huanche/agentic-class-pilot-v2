import { z } from 'zod';
import { eq, isNull, and } from 'drizzle-orm';
import { getDb, users } from '@acp/infra/db';
import { AppError, handleApiError, jsonOk } from '@/backend/platform/http';
import { assertAllowedOrigin } from '@/backend/platform/session';
import { issueVerificationCode } from '@/backend/platform/verification';

const SendCodeSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  purpose: z.enum(['register', 'reset_password']),
});

export async function POST(request: Request) {
  try {
    assertAllowedOrigin(request);
    const body = SendCodeSchema.parse(await request.json());
    const email = body.email.trim().toLowerCase();
    const db = getDb();

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.email, email), isNull(users.deletedAt)))
      .limit(1);

    if (body.purpose === 'register') {
      if (existing[0]) {
        throw new AppError('CONFLICT', '该邮箱已被注册');
      }
      await issueVerificationCode(email, 'register');
      return jsonOk({ message: '验证码已发送，请查收邮件' });
    }

    // 找回密码：防邮箱枚举，无论邮箱是否存在都返回相同文案
    if (existing[0]) {
      await issueVerificationCode(email, 'reset_password');
    }
    return jsonOk({ message: '如果该邮箱已注册，我们已发送重置密码验证码' });
  } catch (err) {
    return handleApiError(err);
  }
}
