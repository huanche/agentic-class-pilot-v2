/**
 * 教师端与学生端跨端 3 个接口契约（同进程直接调用，不走 HTTP，不传数据库事务对象 tx）
 *
 * 约定：
 * - 实现方在各自后端目录下实现对应函数；
 * - 调用方只依赖这里的类型签名，不直接 import 对方的内部文件。
 */

import type { CoursewareSnapshot } from './courseware';

/** 1. 学生端读取教师端冻结的已发布课件快照（实现方：教师端 / 调用方：学生端） */
export interface PublicationSnapshotDTO {
  publicationId: string;
  courseId: string;
  lessonNodeId: string;
  version: number;
  title: string;
  publishedAt: string;
  courseware: CoursewareSnapshot;
  knowledgePoints: Array<{
    key: string;
    title: string;
    summary: string;
  }>;
}

export type GetPublicationSnapshotFn = (
  publicationId: string,
) => Promise<PublicationSnapshotDTO | null>;

/** 2. 教师端只读查询某门课全班学情统计（实现方：学生端 / 调用方：教师端） */
export interface LessonMasteryBucket {
  lessonNodeId: string;
  lessonTitle: string;
  enrolledCount: number;
  startedCount: number;
  completedCount: number;
  averageMastery: number; // 0 ~ 100
}

export interface ClassLearningSummaryDTO {
  courseId: string;
  totalStudents: number;
  activeStudents: number;
  lessons: LessonMasteryBucket[];
  updatedAt: string;
}

export type GetClassLearningSummaryFn = (
  courseId: string,
) => Promise<ClassLearningSummaryDTO>;

/** 3. 教师端只读回溯单个学生在某门课的会话详情（实现方：学生端 / 调用方：教师端） */
export interface StudentSessionDetailDTO {
  courseId: string;
  studentId: string;
  sessions: Array<{
    sessionId: string;
    lessonNodeId: string;
    startedAt: string;
    lastActiveAt: string;
    messages: Array<{
      role: 'student' | 'assistant' | 'system';
      content: string;
      createdAt: string;
    }>;
  }>;
  mastery: Array<{
    knowledgeKey: string;
    score: number; // 0 ~ 100
  }>;
  reports: Array<{
    reportId: string;
    reportType: 'after_class' | 'summary';
    contentMarkdown: string;
    createdAt: string;
  }>;
}

export type GetStudentSessionDetailFn = (
  courseId: string,
  studentId: string,
) => Promise<StudentSessionDetailDTO | null>;
