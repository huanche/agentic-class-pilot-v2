'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, KeyRound, PlayCircle } from 'lucide-react';
import type { SessionUser } from '@acp/contracts/http';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';
import { apiClient } from '@/frontend/components/apiClient';

const STUDENT_NAV: AppShellNavItem[] = [
  { label: '学生首页', href: '/student/courses', icon: 'home' },
  { label: '我的课程', href: '/student/my-courses', icon: 'my-courses' },
  { label: '加入课程', href: '/student/join', icon: 'join' },
];

type EnrolledCourse = {
  id: string;
  title: string;
  description: string | null;
  enrollCode: string | null;
};

/**
 * 原版迁移自 platform/frontend/src/routes/_layout/student.tsx
 * 仅将路由替换为 Next.js App Router，数据接入 /api/v2/platform/courses/enrolled
 */
export default function StudentHomePage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [courses, setCourses] = useState<EnrolledCourse[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiClient
        .get<{ user: SessionUser }>('/api/v2/platform/auth/me', { redirectOnUnauthorized: false })
        .catch(() => null),
      apiClient
        .get<{ items: EnrolledCourse[] }>('/api/v2/platform/courses/enrolled', {
          redirectOnUnauthorized: false,
        })
        .catch(() => null),
    ]).then(([meRes, courseRes]) => {
      if (!active) return;
      if (meRes) setUser(meRes.user);
      if (courseRes) setCourses(courseRes.items);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell title="学生首页" roleLabel="学生端" navItems={STUDENT_NAV}>
      <div className="space-y-6">
        <div>
          <p className="text-sm font-medium text-[#B00055]">学生学习空间</p>
          <h1 className="text-3xl font-semibold tracking-tight">学生首页</h1>
          <p className="mt-2 text-muted-foreground">
            {user ? `${user.fullName || user.email}，` : ''}查看你的课程并开始学习。
          </p>
          <Link
            href="/student/join"
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-md bg-[#B00055] px-4 text-sm font-medium text-white transition-colors hover:bg-[#8F0046]"
          >
            <KeyRound className="size-4" />
            使用选课码加入课程
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {courses.map((course) => (
            <div
              key={course.id}
              className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#B00055]/10 text-[#B00055]">
                  <BookOpen className="size-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold">{course.title}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {course.description || '暂无课程简介'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/student/player/${course.id}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#B00055] px-3.5 text-sm font-medium text-white hover:bg-[#8F0046]"
                >
                  <PlayCircle className="size-4" />
                  开始学习
                </Link>
                <Link
                  href={`/student/courses/${course.id}`}
                  className="inline-flex h-9 items-center rounded-md border border-border px-3.5 text-sm font-medium hover:bg-accent"
                >
                  课程详情
                </Link>
              </div>
            </div>
          ))}
        </div>

        {loaded && courses.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground">
            还没有加入课程，请到「加入课程」使用选课码。
          </div>
        )}
      </div>
    </AppShell>
  );
}
