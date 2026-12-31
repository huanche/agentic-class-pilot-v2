import { and, desc, eq, isNull } from 'drizzle-orm';
import { courses, enrollments, getDb } from '@acp/infra/db';
import { handleApiError, jsonOk, requireSessionUser } from '@/backend/platform/public';

/**
 * 平台公共域只读查询：当前登录学生已加入的课程列表
 */
export async function GET() {
  try {
    const user = await requireSessionUser();
    const db = getDb();

    const rows = await db
      .select({
        id: courses.id,
        title: courses.title,
        description: courses.description,
        enrollCode: courses.enrollCode,
        enrolledAt: enrollments.createdAt,
      })
      .from(enrollments)
      .innerJoin(courses, eq(enrollments.courseId, courses.id))
      .where(and(eq(enrollments.studentId, user.id), isNull(courses.deletedAt)))
      .orderBy(desc(enrollments.createdAt));

    return jsonOk({ items: rows });
  } catch (err) {
    return handleApiError(err);
  }
}
