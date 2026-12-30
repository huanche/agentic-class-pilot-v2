import { handleApiError, jsonOk, requireSessionUser } from '@/backend/platform/public';

export async function GET() {
  try {
    const user = await requireSessionUser();
    return jsonOk({ user });
  } catch (err) {
    return handleApiError(err);
  }
}
