/**
 * 互动课件数据结构契约（格式说明书）
 *
 * 维护归属：教师端负责维护本文件；学生端只读消费。
 * 第一阶段先放置最小占位结构，教师端迁移旧 teacher_agent/lib/course-space/types.ts 时再细化补齐。
 */

export interface CoursewareSlide {
  id: string;
  title: string;
  order: number;
  contentType: 'slide' | 'video' | 'audio' | 'quiz' | 'interactive';
  payload: Record<string, unknown>;
}

export interface CoursewareSnapshot {
  schemaVersion: 1;
  classroomId: string;
  title: string;
  slides: CoursewareSlide[];
  mediaRefs?: Array<{
    assetId: string;
    objectKey: string;
    mimeType: string;
  }>;
}
