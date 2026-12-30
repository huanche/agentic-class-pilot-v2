import { and, eq, isNull } from 'drizzle-orm';
import { courses, enrollments, getDb } from '@acp/infra/db';
import type { SessionUser } from '@acp/contracts/http';
import { AppError } from './http';
import { getSessionUser } from './session';

/**
 * 平台对外唯一入口（@/backend/platform/public）
 * 教师端和学生端后端只允许从此文件引入平台公共能力（ESLint 自动检查）。
 */

export { AppError, handleApiError, jsonOk } from './http';
export { assertAllowedOrigin } from './session';

/**
 * 守卫 1：校验当前请求是否已登录；未登录直接抛 401
 */
export async function requireSessionUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new AppError('UNAUTHORIZED', '请先登录平台');
  }
  return user;
}

/**
 * 守卫 2：校验是否为该课程主讲老师（或 admin）；否则抛 403
 */
export async function assertTeacherOwnsCourse(
  userId: string,
  courseId: string,
  userRole?: SessionUser['role'],
): Promise<void> {
  if (userRole === 'admin') {
    return;
  }
  const db = getDb();
  const rows = await db
    .select({ id: courses.id, ownerId: courses.ownerId })
    .from(courses)
    .where(and(eq(courses.id, courseId), isNull(courses.deletedAt)))
    .limit(1);

  const course = rows[0];
  if (!course) {
    throw new AppError('NOT_FOUND', '课程不存在');
  }
  if (course.ownerId !== userId) {
    throw new AppError('FORBIDDEN', '你没有权限管理这门课程');
  }
}

/**
 * 守卫 3：校验学生是否已选该课程；否则抛 403
 */
export async function assertStudentEnrolled(
  userId: string,
  courseId: string,
): Promise<void> {
  const db = getDb();
  const rows = await db
    .select({ id: enrollments.id })
    .from(enrollments)
    .where(and(eq(enrollments.courseId, courseId), eq(enrollments.studentId, userId)))
    .limit(1);

  if (!rows[0]) {
    throw new AppError('FORBIDDEN', '你还没有加入这门课程');
  }
}
