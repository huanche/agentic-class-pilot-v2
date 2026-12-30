import { handleApiError, jsonOk } from '@/backend/platform/http';
import { assertAllowedOrigin, revokeCurrentSession } from '@/backend/platform/session';

export async function POST(request: Request) {
  try {
    assertAllowedOrigin(request);
    await revokeCurrentSession();
    return jsonOk({ message: '已退出登录' });
  } catch (err) {
    return handleApiError(err);
  }
}
