'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { SessionUser } from '@acp/contracts/http';
import { apiClient } from '@/frontend/components/apiClient';

/**
 * 根路由自动跳转（1:1 对齐旧项目 routes/_layout.tsx 与 routes/login.tsx 逻辑）
 * - 未登录 → /login
 * - 教师 / 管理员 → /teacher/courses
 * - 学生 → /student/courses
 */
export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    apiClient
      .get<{ user: SessionUser }>('/api/v2/platform/auth/me', {
        redirectOnUnauthorized: false,
      })
      .then((res) => {
        if (!active) return;
        const isTeacher = res.user.role === 'teacher' || res.user.role === 'admin';
        router.replace(isTeacher ? '/teacher/courses' : '/student/courses');
      })
      .catch(() => {
        if (!active) return;
        router.replace('/login');
      });
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="flex min-h-svh items-center justify-center bg-background text-sm text-muted-foreground">
      正在进入 AI 教育平台…
    </div>
  );
}
