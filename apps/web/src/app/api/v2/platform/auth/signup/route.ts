import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { getDb, users } from '@acp/infra/db';
import { AppError, handleApiError, jsonOk } from '@/backend/platform/http';
import { hashPassword } from '@/backend/platform/password';
import { assertAllowedOrigin, createBrowserSession } from '@/backend/platform/session';
import { consumeVerificationCode } from '@/backend/platform/verification';

const SignupSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(8, '密码至少需要 8 位').max(128, '密码过长'),
  fullName: z.string().trim().min(1, '请输入姓名').max(120),
  role: z.enum(['teacher', 'student']), // 注册接口只开放 teacher / student
  code: z.string().regex(/^\d{6}$/, '请输入 6 位数字验证码'),
});

export async function POST(request: Request) {
  try {
    assertAllowedOrigin(request);
    const body = SignupSchema.parse(await request.json());
    const email = body.email.trim().toLowerCase();
    const db = getDb();

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (existing[0]) {
      throw new AppError('CONFLICT', '该邮箱已被注册');
    }

    await consumeVerificationCode(email, 'register', body.code);

    const hashedPassword = await hashPassword(body.password);
    const inserted = await db
      .insert(users)
      .values({
        email,
        hashedPassword,
        fullName: body.fullName,
        role: body.role,
        isActive: true,
      })
      .returning({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        role: users.role,
      });

    const user = inserted[0];
    if (!user) {
      throw new AppError('INTERNAL_ERROR', '创建账号失败');
    }

    await createBrowserSession(user.id);

    return jsonOk(
      {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName ?? '',
          role: user.role,
        },
      },
      201,
    );
  } catch (err) {
    return handleApiError(err);
  }
}
