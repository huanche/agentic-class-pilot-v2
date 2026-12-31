import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { getDb, users } from '@acp/infra/db';
import { hashPassword, verifyPassword } from '@/backend/platform/password';
import {
  AppError,
  assertAllowedOrigin,
  handleApiError,
  jsonOk,
  requireSessionUser,
} from '@/backend/platform/public';

const UpdatePasswordSchema = z.object({
  currentPassword: z.string().min(1, '请输入当前密码'),
  newPassword: z.string().min(8, '新密码至少需要 8 位').max(128, '密码过长'),
});

export async function PATCH(request: Request) {
  try {
    assertAllowedOrigin(request);
    const currentUser = await requireSessionUser();
    const body = UpdatePasswordSchema.parse(await request.json());

    if (body.currentPassword === body.newPassword) {
      throw new AppError('BAD_REQUEST', '新密码不能与当前密码相同');
    }

    const db = getDb();
    const rows = await db
      .select({ id: users.id, hashedPassword: users.hashedPassword })
      .from(users)
      .where(eq(users.id, currentUser.id))
      .limit(1);

    const row = rows[0];
    if (!row) {
      throw new AppError('NOT_FOUND', '用户不存在');
    }

    const { valid } = await verifyPassword(body.currentPassword, row.hashedPassword);
    if (!valid) {
      throw new AppError('BAD_REQUEST', '当前密码不正确');
    }

    const hashedPassword = await hashPassword(body.newPassword);
    await db
      .update(users)
      .set({ hashedPassword, updatedAt: new Date() })
      .where(eq(users.id, currentUser.id));

    return jsonOk({ message: '密码修改成功' });
  } catch (err) {
    return handleApiError(err);
  }
}
