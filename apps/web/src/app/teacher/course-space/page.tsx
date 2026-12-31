'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, FolderPlus, Layers3, Plus, Users } from 'lucide-react';
import { AppearanceToggle } from '@/frontend/components/AppearanceToggle';
import { apiClient } from '@/frontend/components/apiClient';

interface TeachingCourse {
  id: string;
  title: string;
  description: string | null;
  enrollCode: string | null;
  status: string;
  enrolledCount: number;
  createdAt: string;
}

/**
 * 原版迁移自 teacher_agent/components/course-space/course-center.tsx
 * 视觉布局 100% 保持原样；数据接入 /api/v2/platform/courses/teaching
 */
export default function TeacherCourseSpacePage() {
  const router = useRouter();
  const [courses, setCourses] = useState<TeachingCourse[]>([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiClient
      .get<{ items: TeachingCourse[] }>('/api/v2/platform/courses/teaching', {
        redirectOnUnauthorized: false,
      })
      .then((res) => {
        if (active) setCourses(res.items);
      })
      .catch(() => {
        // 未登录预览时不强踢
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_22%_5%,rgba(59,130,246,0.12),transparent_30%),radial-gradient(circle_at_80%_90%,rgba(176,0,85,0.10),transparent_34%),#f7f9fc] text-slate-900 dark:bg-[#130f13] dark:text-slate-100">
      <header className="flex items-center justify-between border-b border-white/80 bg-white/75 px-7 py-4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="grid size-9 place-items-center rounded-full hover:bg-slate-100 dark:hover:bg-white/10"
            aria-label="返回管理平台"
            onClick={() => router.push('/teacher/courses')}
          >
            <ArrowLeft className="size-5" />
          </button>
          <img src="/brand-mark.png" alt="MENTRA" className="size-10 object-contain" />
          <div>
            <h1 className="text-xl font-semibold">课程中心</h1>
            <p className="text-xs text-muted-foreground">管理完整课程体系与教师智能体工作区</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <AppearanceToggle />
          <div className="rounded-full border bg-white px-4 py-2 text-xs text-muted-foreground dark:border-white/10 dark:bg-slate-900">
            教师课程 · {courses.length} 门课程
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-[1440px] px-7 py-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">我的课程</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              新课程按三步引导完成准备，已建课程直接进入工作区。
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {courses.map((course) => (
            <article
              key={course.id}
              className="group relative flex min-h-56 flex-col justify-between overflow-hidden rounded-2xl border border-white/80 bg-white/90 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#B00055]/30 hover:shadow-lg dark:border-white/10 dark:bg-slate-900/80"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#B00055] via-pink-400 to-blue-400" />
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="grid size-10 place-items-center rounded-xl bg-[#B00055]/10 text-[#B00055]">
                    <Layers3 className="size-5" />
                  </span>
                  <span className="rounded-full border bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-slate-800 dark:text-slate-300">
                    选课码 {course.enrollCode ?? '—'}
                  </span>
                </div>
                <h3 className="mt-4 truncate text-lg font-semibold group-hover:text-[#B00055]">
                  {course.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted-foreground">
                  {course.description || '点击进入工作区管理课程目录、教材与互动课件。'}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t pt-3.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Users className="size-3.5" />
                  {course.enrolledCount} 名学生
                </span>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/teacher/player/${course.id}`}
                    className="font-medium text-slate-600 hover:text-[#B00055] dark:text-slate-300"
                  >
                    播放器
                  </Link>
                  <Link
                    href={`/teacher/course-space/${course.id}`}
                    className="font-semibold text-[#B00055] hover:underline"
                  >
                    进入工作区 →
                  </Link>
                </div>
              </div>
            </article>
          ))}

          <div className="flex min-h-56 flex-col justify-between rounded-2xl border border-dashed border-[#B00055]/35 bg-white/75 p-5 shadow-sm dark:bg-slate-900/50">
            <div>
              <span className="grid size-10 place-items-center rounded-xl bg-[#B00055]/10 text-[#B00055]">
                <FolderPlus className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">新建课程</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                输入课程名称（新建接口待教师端同学接入 `/api/v2/teacher/courses`）
              </p>
            </div>
            <div className="mt-4 space-y-2.5">
              <input
                type="text"
                placeholder="例如：计算机网络基础"
                className="acp-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <button
                type="button"
                disabled
                className="acp-btn acp-btn-primary w-full"
              >
                <Plus className="size-4" />
                <span>创建课程（待接接口）</span>
              </button>
            </div>
          </div>
        </div>

        {loading && (
          <p className="mt-6 text-center text-sm text-muted-foreground">正在读取课程列表…</p>
        )}
      </section>
    </main>
  );
}
