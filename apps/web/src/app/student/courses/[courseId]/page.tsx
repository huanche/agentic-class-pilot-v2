'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const MOCK_LESSONS = [
  { id: 'l1', week: '第 1 周 · 第 1 次课', title: '课程绪论', badge: '继续学习', action: '继续本课', primary: false },
  { id: 'l2', week: '第 2 周 · 第 1 次课', title: '核心原理与方法', badge: '已开放', action: '选择课时', primary: false },
  { id: 'l3', week: '第 3 周 · 第 1 次课', title: '系统基础与应用', badge: '最新开放', action: '选择课时', primary: true },
];

export default function StudentCourseDetailPage() {
  const params = useParams<{ courseId: string }>();
  const courseId = params?.courseId || 'demo';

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
          课程学习 <span className="text-muted-foreground/70">· 选择课时</span>
        </h1>
        <p className="mt-2 text-xs text-muted-foreground">选择已开放的课时，开始学习或回顾课程。</p>

        <div className="mt-5 rounded-xl border border-[#B00055]/15 bg-[#B00055]/[0.06] px-4 py-3 text-xs font-medium text-[#B00055]">
          已开放 {MOCK_LESSONS.length} 节课 · 按教学周次排列（真实课时列表待学生端接入 `/api/v2/student/courses/{courseId.slice(0, 8)}`）
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {MOCK_LESSONS.map((lesson) => (
            <Link
              key={lesson.id}
              href={`/student/player/${lesson.id}`}
              className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#B00055]/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#B00055]">{lesson.week}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      lesson.primary
                        ? 'bg-[#B00055]/10 text-[#B00055]'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {lesson.badge}
                  </span>
                </div>
                <h2 className="mt-3 text-base font-semibold group-hover:text-[#B00055]">
                  {lesson.title}
                </h2>
              </div>

              <div className="mt-8 border-t border-border/60 pt-3">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#B00055]">
                  {lesson.action}
                  <ArrowRight className="size-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
