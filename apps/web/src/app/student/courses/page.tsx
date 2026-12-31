'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Play, PlayCircle } from 'lucide-react';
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

  const displayName = user?.fullName || user?.email?.split('@')[0] || '';

  return (
    <AppShell navItems={STUDENT_NAV}>
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <p className="text-xs font-medium text-[#B00055]">学生学习空间</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">学生首页</h1>
          <p className="mt-1.5 text-xs text-muted-foreground sm:text-sm">
            {displayName ? `${displayName}，` : ''}查看你的课程并开始学习。
          </p>
          <Link
            href="/student/join"
            className="mt-3.5 inline-flex h-9 items-center rounded-md bg-[#B00055] px-4 text-xs font-medium text-white transition-colors hover:bg-[#8F0046]"
          >
            使用选课码加入课程
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {courses.map((course) => (
            <div
              key={course.id}
              className="flex flex-col rounded-xl border border-border/80 bg-card p-5 shadow-sm"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="size-4 shrink-0 text-[#B00055]" />
                <h2 className="truncate text-sm font-semibold">{course.title}</h2>
              </div>
              <p className="mt-2.5 text-xs text-muted-foreground">跟随课堂计划完成学习。</p>

              <div className="mt-3">
                <Link
                  href={`/student/courses/${course.id}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#B00055] px-3.5 text-xs font-medium text-white hover:bg-[#8F0046]"
                >
                  <PlayCircle className="size-3.5" />
                  <span>进入学习</span>
                </Link>
              </div>

              <div className="mt-4 flex-1 rounded-lg border border-border/60 bg-muted/25 p-3">
                <div className="mb-2 text-[11px] font-medium text-foreground">已发布学习资料</div>
                <div className="space-y-1.5">
                  <Link
                    href={`/student/courses/${course.id}`}
                    className="flex items-center gap-2 rounded-md bg-background/80 px-2.5 py-2 text-xs text-foreground/85 transition hover:bg-accent"
                  >
                    <Play className="size-3 shrink-0 fill-current text-foreground/70" />
                    <span className="truncate">{course.title} · 查看已开放课时</span>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {loaded && courses.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-8 text-center text-xs text-muted-foreground">
            还没有加入课程，请点击上方「使用选课码加入课程」。
          </div>
        )}
      </div>
    </AppShell>
  );
}
