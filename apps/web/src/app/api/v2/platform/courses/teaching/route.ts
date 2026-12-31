import { and, desc, eq, isNull, sql } from 'drizzle-orm';
import { courses, enrollments, getDb } from '@acp/infra/db';
import { handleApiError, jsonOk, requireSessionUser } from '@/backend/platform/public';

/**
 * 平台公共域只读查询：当前登录教师创建的课程列表（含选课人数）
 * admin 可查看全部课程；普通教师仅查看 owner_id = 自己的课程。
 */
export async function GET() {
  try {
    const user = await requireSessionUser();
    const db = getDb();

    const whereClause =
      user.role === 'admin'
        ? isNull(courses.deletedAt)
        : and(eq(courses.ownerId, user.id), isNull(courses.deletedAt));

    const rows = await db
      .select({
        id: courses.id,
        title: courses.title,
        description: courses.description,
        enrollCode: courses.enrollCode,
        status: courses.status,
        createdAt: courses.createdAt,
        enrolledCount: sql<number>`count(${enrollments.id})::int`,
      })
      .from(courses)
      .leftJoin(enrollments, eq(enrollments.courseId, courses.id))
      .where(whereClause)
      .groupBy(courses.id)
      .orderBy(desc(courses.createdAt));

    return jsonOk({ items: rows });
  } catch (err) {
    return handleApiError(err);
  }
}
