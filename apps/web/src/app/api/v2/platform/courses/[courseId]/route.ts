import { and, asc, desc, eq, isNull } from 'drizzle-orm';
import {
  classrooms,
  courseArtifacts,
  courseMaterials,
  courseNodes,
  courses,
  enrollments,
  getDb,
} from '@acp/infra/db';
import { AppError, handleApiError, jsonOk, requireSessionUser } from '@/backend/platform/public';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * 平台公共域只读查询：单门课程的基础信息、真实教材、大纲产物、目录节点与互动课堂列表
 * - 校验登录态及访问权限（本课主讲教师 / admin / 已选课学生）
 * - 严格只读，不改动任何数据
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ courseId: string }> },
) {
  try {
    const user = await requireSessionUser();
    const { courseId } = await context.params;

    if (!UUID_RE.test(courseId)) {
      throw new AppError('BAD_REQUEST', '无效的课程 ID');
    }

    const db = getDb();

    const [course] = await db
      .select({
        id: courses.id,
        ownerId: courses.ownerId,
        title: courses.title,
        description: courses.description,
        enrollCode: courses.enrollCode,
        status: courses.status,
      })
      .from(courses)
      .where(and(eq(courses.id, courseId), isNull(courses.deletedAt)))
      .limit(1);

    if (!course) {
      throw new AppError('NOT_FOUND', '课程不存在');
    }

    const isOwnerOrAdmin = user.role === 'admin' || course.ownerId === user.id;
    if (!isOwnerOrAdmin) {
      const [enrollment] = await db
        .select({ id: enrollments.id })
        .from(enrollments)
        .where(and(eq(enrollments.courseId, courseId), eq(enrollments.studentId, user.id)))
        .limit(1);
      if (!enrollment) {
        throw new AppError('FORBIDDEN', '你没有权限查看这门课程');
      }
    }

    const [classroomRows, materialRows, artifactRows, nodeRows] = await Promise.all([
      db
        .select({
          id: classrooms.id,
          title: classrooms.title,
          targetDurationMin: classrooms.targetDurationMin,
          revision: classrooms.revision,
          createdAt: classrooms.createdAt,
        })
        .from(classrooms)
        .where(eq(classrooms.courseId, courseId))
        .orderBy(desc(classrooms.createdAt)),
      db
        .select({
          id: courseMaterials.id,
          fileName: courseMaterials.fileName,
          parseStatus: courseMaterials.parseStatus,
        })
        .from(courseMaterials)
        .where(eq(courseMaterials.courseId, courseId))
        .orderBy(asc(courseMaterials.createdAt)),
      db
        .select({
          id: courseArtifacts.id,
          title: courseArtifacts.title,
          artifactType: courseArtifacts.artifactType,
          status: courseArtifacts.status,
        })
        .from(courseArtifacts)
        .where(eq(courseArtifacts.courseId, courseId))
        .orderBy(desc(courseArtifacts.createdAt)),
      db
        .select({
          id: courseNodes.id,
          title: courseNodes.title,
          nodeType: courseNodes.nodeType,
          sortOrder: courseNodes.sortOrder,
          isPublished: courseNodes.isPublished,
        })
        .from(courseNodes)
        .where(eq(courseNodes.courseId, courseId))
        .orderBy(asc(courseNodes.sortOrder)),
    ]);

    return jsonOk({
      course: {
        id: course.id,
        title: course.title,
        description: course.description,
        enrollCode: isOwnerOrAdmin ? course.enrollCode : null,
        status: course.status,
      },
      classrooms: classroomRows,
      materials: materialRows,
      artifacts: artifactRows,
      nodes: nodeRows,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
