'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, FileBarChart, KeyRound, Play } from 'lucide-react';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';
import { apiClient } from '@/frontend/components/apiClient';

const STUDENT_NAV: AppShellNavItem[] = [
  { label: '学生首页', href: '/student/courses', icon: 'home' },
  { label: '我的课程', href: '/student/my-courses', icon: 'my-courses' },
  { label: '加入课程', href: '/student/join', icon: 'join' },
];

interface EnrolledCourse {
  id: string;
  title: string;
  description: string | null;
  enrollCode: string | null;
  enrolledAt: string;
}

export default function StudentMyCoursesPage() {
  const [courses, setCourses] = useState<EnrolledCourse[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'guest'>('loading');

  useEffect(() => {
    let active = true;
    apiClient
      .get<{ items: EnrolledCourse[] }>('/api/v2/platform/courses/enrolled', {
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
    <AppShell title="我的课程" roleLabel="学生端" navItems={STUDENT_NAV}>
      <div className="acp-section-gap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <p className="acp-page-eyebrow">学生学习空间</p>
            <h1 className="acp-page-title">我的课程</h1>
            <p className="acp-page-desc">
              {state === 'ready'
                ? `已加入 ${courses.length} 门课程（数据来自平台公共域 /api/v2/platform/courses/enrolled）。`
                : '已加入的课程列表、独立学练播放器与学习报告入口。'}
            </p>
          </div>
          <Link href="/student/join" className="acp-btn acp-btn-primary">
            <KeyRound size={15} />
            <span>加入新课程</span>
          </Link>
        </div>

        <div className="acp-portal-grid">
          {courses.map((course) => (
            <div key={course.id} className="acp-card acp-section-gap">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="acp-role-badge">已选修</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
                  选课码：{course.enrollCode ?? '-'}
                </span>
              </div>
              <div>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 600 }}>{course.title}</h2>
                <p className="acp-page-desc" style={{ fontSize: '0.875rem' }}>
                  {course.description || '暂无课程简介'}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <Link href={`/student/player/${course.id}`} className="acp-btn acp-btn-primary">
                  <Play size={15} />
                  <span>开始学习</span>
                </Link>
                <Link href={`/student/courses/${course.id}`} className="acp-btn acp-btn-ghost">
                  <span>课程详情</span>
                  <ArrowRight size={14} />
                </Link>
                <Link href={`/student/reports/${course.id}`} className="acp-btn acp-btn-ghost">
                  <FileBarChart size={15} />
                  <span>双份报告</span>
                </Link>
              </div>
            </div>
          ))}

          {courses.length === 0 && (
            <div className="acp-card acp-section-gap">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="acp-role-badge">示例骨架课程</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
                  {state === 'loading' ? '加载中…' : state === 'guest' ? '未登录预览' : '暂无已选课程'}
                </span>
              </div>
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>学生学习空间预览</h2>
                <p className="acp-page-desc" style={{ fontSize: '0.875rem' }}>
                  {state === 'ready'
                    ? '你还没有加入课程；迁移完成或通过 8 位选课码加入后会在此显示。'
                    : '可先预览课程详情页、独立播放 + AI 辅导分栏播放器，以及结课/课后双报告界面。'}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <Link href="/student/player/demo" className="acp-btn acp-btn-primary">
                  <Play size={15} />
                  <span>打开学练播放器</span>
                </Link>
                <Link href="/student/courses/demo" className="acp-btn acp-btn-ghost">
                  <span>课程详情</span>
                  <ArrowRight size={14} />
                </Link>
                <Link href="/student/reports/demo" className="acp-btn acp-btn-ghost">
                  <FileBarChart size={15} />
                  <span>双份报告</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
