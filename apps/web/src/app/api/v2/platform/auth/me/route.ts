import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { getDb, users } from '@acp/infra/db';
import {
  assertAllowedOrigin,
  handleApiError,
  jsonOk,
  requireSessionUser,
} from '@/backend/platform/public';

const UpdateProfileSchema = z.object({
  fullName: z.string().trim().min(1, '姓名不能为空').max(120, '姓名过长'),
});

export async function GET() {
  try {
    const user = await requireSessionUser();
    return jsonOk({ user });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    assertAllowedOrigin(request);
    const currentUser = await requireSessionUser();
    const body = UpdateProfileSchema.parse(await request.json());

    const db = getDb();
    await db
      .update(users)
      .set({ fullName: body.fullName, updatedAt: new Date() })
      .where(eq(users.id, currentUser.id));

    return jsonOk({
      user: {
        ...currentUser,
        fullName: body.fullName,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
