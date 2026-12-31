'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, FileText } from 'lucide-react';
import { apiClient } from '@/frontend/components/apiClient';

interface CourseDetailResponse {
  course: {
    id: string;
    title: string;
    description: string | null;
    status: string;
  };
  classrooms: Array<{
    id: string;
    title: string;
    targetDurationMin: number;
    revision: number;
  }>;
  artifacts: Array<{
    id: string;
    title: string;
    artifactType: string;
    status: string;
  }>;
}

export default function StudentCourseDetailPage() {
  const params = useParams<{ courseId: string }>();
  const courseId = params?.courseId || '';
  const [data, setData] = useState<CourseDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!courseId) return;
    let active = true;
    setLoading(true);
    setError(null);
    apiClient
      .get<CourseDetailResponse>(`/api/v2/platform/courses/${courseId}`, {
        redirectOnUnauthorized: false,
      })
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : '加载课程内容失败');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [courseId]);

  const courseTitle = data?.course.title || '课程学习';
  const classrooms = data?.classrooms ?? [];
  const artifacts = data?.artifacts ?? [];

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_10%_10%,rgba(255,225,237,0.35),transparent_32%),#ffffff] text-foreground dark:bg-[#130f13]">
      <header className="flex h-16 items-center justify-between px-8">
        <Link href="/student/courses" className="flex items-center gap-2.5">
          <img src="/brand-mark.png" alt="AI 学习空间" className="size-7 object-contain" />
          <span className="text-sm font-semibold">
            AI 学习空间 <span className="font-normal text-muted-foreground">· 学生端</span>
          </span>
        </Link>
        <Link
          href="/student/courses"
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-[#B00055] hover:bg-accent"
        >
          <ArrowLeft className="size-3.5" />
          返回首页
        </Link>
      </header>

      <section className="mx-auto max-w-5xl px-8 py-8">
        <p className="text-xs font-medium text-[#B00055]">我的课时</p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
          {courseTitle} <span className="text-muted-foreground/70">· 选择课时</span>
        </h1>
        <p className="mt-2 text-xs text-muted-foreground">
          {data?.course.description || '选择已开放的课时，开始学习或回顾课程。'}
        </p>

        {loading && (
          <div className="mt-6 rounded-xl border border-border bg-card p-8 text-center text-xs text-muted-foreground">
            正在加载该课程的真实课时…
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-xs text-destructive">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="mt-5 rounded-xl border border-[#B00055]/15 bg-[#B00055]/[0.06] px-4 py-3 text-xs font-medium text-[#B00055]">
              已迁移 {classrooms.length} 节互动课堂 · {artifacts.length} 份学习资料
            </div>

            {classrooms.length > 0 ? (
              <div className="mt-6 grid gap-5 md:grid-cols-3">
                {classrooms.map((item, idx) => (
                  <Link
                    key={item.id}
                    href={`/student/player/${item.id}`}
                    className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#B00055]/40 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#B00055]">
                          课时 {idx + 1} · 约 {item.targetDurationMin} 分钟
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            idx === 0
                              ? 'bg-[#B00055]/10 text-[#B00055]'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {idx === 0 ? '最新开放' : '已开放'}
                        </span>
                      </div>
                      <h2 className="mt-3 line-clamp-2 text-base font-semibold group-hover:text-[#B00055]">
                        {item.title}
                      </h2>
                    </div>

                    <div className="mt-8 border-t border-border/60 pt-3">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#B00055]">
                        进入学习
                        <ArrowRight className="size-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-border bg-card p-8 text-center text-xs text-muted-foreground">
                该课程目前还没有已发布的互动课堂。
              </div>
            )}

            {artifacts.length > 0 && (
              <div className="mt-8">
                <h2 className="mb-3 text-sm font-semibold">课程学习资料</h2>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {artifacts.map((art) => (
                    <div
                      key={art.id}
                      className="flex items-center justify-between rounded-xl border border-border/70 bg-card px-4 py-3 text-xs"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <FileText className="size-4 shrink-0 text-[#B00055]" />
                        <span className="truncate font-medium">{art.title}</span>
                      </span>
                      <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                        {art.artifactType}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
