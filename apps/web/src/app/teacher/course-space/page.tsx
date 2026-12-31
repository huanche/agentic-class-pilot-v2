'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  FolderPlus,
  Layers3,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react';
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
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_12%_0%,rgba(220,233,255,0.45),transparent_32%),radial-gradient(circle_at_90%_100%,rgba(255,225,237,0.4),transparent_36%),#fafafc] text-foreground dark:bg-[#130f13]">
      <header className="flex h-14 items-center justify-between border-b border-border/60 bg-white/85 px-6 backdrop-blur-xl dark:bg-slate-950/70">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="grid size-8 place-items-center rounded-full hover:bg-muted"
            aria-label="返回管理平台"
            onClick={() => router.push('/teacher/courses')}
          >
            <ArrowLeft className="size-4" />
          </button>
          <img src="/brand-mark.png" alt="Agentic Class Pilot" className="size-7 object-contain" />
          <div className="leading-tight">
            <h1 className="text-sm font-semibold">课程中心</h1>
            <p className="text-[11px] text-muted-foreground">管理完整课程体系与教师智能体工作区</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/settings"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs text-foreground hover:bg-accent"
          >
            <Settings className="size-3.5" />
            <span>设置</span>
          </Link>
          <div className="rounded-full border border-border bg-background px-3.5 py-1.5 text-xs text-muted-foreground">
            教师 · {courses.length} 门课程
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-[1200px] px-6 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight">我的课程</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            新课程按三步引导完成准备，已建课程直接进入工作区。
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((course) => {
            const published = course.status === 'published' || course.status === 'active';
            return (
              <article
                key={course.id}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="h-[3px] w-full bg-gradient-to-r from-[#B00055] via-[#d34b87] to-[#2563eb]" />
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="grid size-9 place-items-center rounded-lg bg-[#B00055]/10 text-[#B00055]">
                      <Layers3 className="size-4" />
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        published
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                      }`}
                    >
                      {published ? '已发布' : '建设中'}
                    </span>
                  </div>

                  <h3 className="mt-3.5 truncate text-sm font-semibold">{course.title}</h3>
                  <p className="mt-1 truncate text-[11px] text-muted-foreground">
                    课程的完整教学资源与智能体工作空间
                  </p>

                  <div className="mt-3.5 grid grid-cols-3 gap-1.5 text-center">
                    <div className="rounded-lg bg-muted/60 px-1 py-2">
                      <div className="text-xs font-semibold">—</div>
                      <div className="text-[10px] text-muted-foreground">模块</div>
                    </div>
                    <div className="rounded-lg bg-muted/60 px-1 py-2">
                      <div className="text-xs font-semibold">—</div>
                      <div className="text-[10px] text-muted-foreground">课时</div>
                    </div>
                    <div className="rounded-lg bg-muted/60 px-1 py-2">
                      <div className="text-xs font-semibold">{course.enrolledCount}</div>
                      <div className="text-[10px] text-muted-foreground">选课人数</div>
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between text-[11px]">
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Upload className="size-3" />
                      已有课程材料
                    </span>
                    <Link
                      href={`/teacher/course-space/${course.id}`}
                      className="inline-flex items-center gap-0.5 font-medium text-[#B00055] hover:underline"
                    >
                      打开课程
                      <ArrowRight className="size-3" />
                    </Link>
                  </div>
                </div>

                <div className="flex justify-end border-t border-border/60 px-4 py-2">
                  <button
                    type="button"
                    disabled
                    title="待教师端接入删除接口"
                    className="inline-flex items-center gap-1 text-[11px] text-rose-600/70"
                  >
                    <Trash2 className="size-3" />
                    删除课程
                  </button>
                </div>
              </article>
            );
          })}

          <div className="flex min-h-[220px] flex-col justify-between rounded-xl border border-dashed border-[#B00055]/35 bg-card/70 p-4 shadow-sm">
            <div>
              <div className="flex items-start gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#B00055]/10 text-[#B00055]">
                  <FolderPlus className="size-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold">添加新课程</h3>
                  <p className="text-[11px] text-muted-foreground">创建独立的课程空间</p>
                </div>
              </div>
            </div>
            <div className="mt-6 space-y-2">
              <input
                type="text"
                placeholder="输入课程名称"
                className="h-9 w-full rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-[#B00055]"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
          </div>
        </div>

        {loading && (
          <p className="mt-6 text-center text-xs text-muted-foreground">正在读取课程列表…</p>
        )}
      </section>
    </main>
  );
}
