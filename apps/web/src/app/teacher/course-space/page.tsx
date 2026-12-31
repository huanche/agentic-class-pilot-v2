'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Plus, Sparkles, Users } from 'lucide-react';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';
import { apiClient } from '@/frontend/components/apiClient';

const TEACHER_NAV: AppShellNavItem[] = [
  { label: '产品首页', href: '/teacher/courses', icon: 'home' },
  { label: '课程建设', href: '/teacher/course-space', icon: 'course-space' },
  { label: '授课管理', href: '/teacher/classes', icon: 'classes' },
];

interface TeachingCourse {
  id: string;
  title: string;
  description: string | null;
  enrollCode: string | null;
  status: string;
  enrolledCount: number;
}

export default function TeacherCourseSpacePage() {
  const [courses, setCourses] = useState<TeachingCourse[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'guest'>('loading');

  useEffect(() => {
    let active = true;
    apiClient
      .get<{ items: TeachingCourse[] }>('/api/v2/platform/courses/teaching', {
        redirectOnUnauthorized: false,
      })
      .then((res) => {
        if (!active) return;
        setCourses(res.items);
        setState('ready');
      })
      .catch(() => {
        if (!active) return;
        setState('guest');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell title="课程建设" roleLabel="教师端" navItems={TEACHER_NAV}>
      <div className="acp-section-gap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <p className="acp-page-eyebrow">教师工作空间</p>
            <h1 className="acp-page-title">课程建设</h1>
            <p className="acp-page-desc">
              {state === 'ready'
                ? `共 ${courses.length} 门课程（数据来自平台公共域 /api/v2/platform/courses/teaching）。`
                : '新建课程、生成 8 位选课码、上传教材与编辑互动课件。'}
            </p>
          </div>
          <button type="button" className="acp-btn acp-btn-primary" disabled>
            <Plus size={16} />
            <span>新建课程（待教师端接入）</span>
          </button>
        </div>

        <div className="acp-portal-grid">
          {courses.map((course) => (
            <div key={course.id} className="acp-card acp-section-gap">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span className="acp-role-badge">选课码：{course.enrollCode ?? '未设置'}</span>
                <span style={{ fontSize: '0.82rem', color: 'var(--muted-foreground)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Users size={14} />
                  {course.enrolledCount} 名学生
                </span>
              </div>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 600 }}>{course.title}</h2>
                <p className="acp-page-desc" style={{ fontSize: '0.875rem' }}>
                  {course.description || '暂无课程简介'}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <Link href={`/teacher/course-space/${course.id}`} className="acp-btn acp-btn-primary">
                  <Sparkles size={15} />
                  <span>进入工作台</span>
                  <ArrowRight size={15} />
                </Link>
                <Link href={`/teacher/player/${course.id}`} className="acp-btn acp-btn-ghost">
                  课件播放器
                </Link>
              </div>
            </div>
          ))}

          {courses.length === 0 && (
            <div className="acp-card acp-section-gap">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="acp-role-badge">示例骨架课程</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
                  {state === 'loading' ? '加载中…' : state === 'guest' ? '未登录预览' : '暂无课程'}
                </span>
              </div>
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>课程工作台预览</h2>
                <p className="acp-page-desc" style={{ fontSize: '0.875rem' }}>
                  {state === 'ready'
                    ? '当前账号名下暂无课程；数据迁移完成或创建课程后会在此自动显示。'
                    : '点击进入可预览完整的「目录树 / 教材 / 备课文档 / 课件」四栏工作台与独立播放器界面。'}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <Link href="/teacher/course-space/demo" className="acp-btn acp-btn-primary">
                  <Sparkles size={15} />
                  <span>进入课程工作台</span>
                  <ArrowRight size={15} />
                </Link>
                <Link href="/teacher/player/demo" className="acp-btn acp-btn-ghost">
                  打开课件播放器预览
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
