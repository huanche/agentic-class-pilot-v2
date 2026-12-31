'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Maximize2,
  MessageSquare,
  Pause,
  PenLine,
} from 'lucide-react';

const STEPS = [
  { num: 1, title: '教学视频', status: '进行中', desc: '观看本课内容' },
  { num: 2, title: '初始复述', status: '待开始', desc: '逐个回顾知识点' },
  { num: 3, title: '加强复述', status: '待开始', desc: '补强未掌握的内容' },
  { num: 4, title: '深入讨论', status: '待开始', desc: '应用与思考' },
  { num: 5, title: '课堂总结', status: '待开始', desc: '查看个人学习反馈' },
];

/**
 * 1:1 还原原版学生播放器视觉（纯白底色 + 玫红 #B00055 主题 + 左侧 5 步学习进度栏 + 底部操作条）
 */
export default function StudentPlayerPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeStep, setActiveStep] = useState(1);

  return (
    <main className="flex min-h-screen flex-col bg-[#fbfbfc] text-foreground dark:bg-[#130f13]">
      {/* 顶栏 */}
      <header className="flex h-14 shrink-0 items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold tracking-tight">课程互动播放器</h1>
        </div>
        <span className="rounded-full bg-[#B00055]/10 px-3 py-1 text-[11px] font-medium text-[#B00055]">
          {STEPS.find((s) => s.num === activeStep)?.title || '教学视频'}
        </span>
      </header>

      {/* 主体：左侧进度栏 + 右侧课件舞台 */}
      <div className="flex flex-1 gap-4 px-5 pb-5">
        {/* 最左侧极简工具按钮 */}
        <div className="hidden flex-col items-center pt-1 sm:flex">
          <Link
            href="/student/courses"
            title="返回学生首页"
            className="grid size-9 place-items-center rounded-xl border border-border/70 bg-card text-[#B00055] shadow-sm hover:bg-accent"
          >
            <FileText className="size-4" />
          </Link>
        </div>

        {/* 5 步学习进度卡片 */}
        {sidebarOpen ? (
          <aside className="relative flex w-48 shrink-0 flex-col justify-between self-start rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="收起进度栏"
              className="absolute -right-3 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full border border-border bg-card text-muted-foreground shadow-sm hover:text-foreground"
            >
              <ChevronLeft className="size-3.5" />
            </button>

            <div>
              <h2 className="mb-4 text-xs font-semibold">本课学习进度</h2>
              <ol className="relative space-y-4">
                <div className="absolute bottom-3 left-[11px] top-3 w-px bg-border" />
                {STEPS.map((step) => {
                  const active = activeStep === step.num;
                  return (
                    <li key={step.num} className="relative">
                      <button
                        type="button"
                        onClick={() => setActiveStep(step.num)}
                        className="flex w-full items-start gap-2.5 text-left"
                      >
                        <span
                          className={`relative z-10 grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${
                            active
                              ? 'bg-[#B00055] text-white'
                              : 'border border-border bg-background text-muted-foreground'
                          }`}
                        >
                          {step.num}
                        </span>
                        <div className="min-w-0 leading-tight">
                          <div
                            className={`text-xs font-medium ${
                              active ? 'text-[#B00055]' : 'text-foreground/80'
                            }`}
                          >
                            {step.title}
                          </div>
                          <div className="mt-0.5 text-[10px] text-muted-foreground">
                            {active ? '进行中' : '待开始'}
                          </div>
                          <div
                            className={`mt-0.5 text-[10px] ${
                              active ? 'text-[#B00055]/80' : 'text-muted-foreground/80'
                            }`}
                          >
                            {step.desc}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <p className="mt-5 border-t border-border/60 pt-3 text-[10px] leading-4 text-muted-foreground">
              按当前阶段学习，AI 会提示下一阶段。
            </p>
          </aside>
        ) : (
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="展开进度栏"
            className="grid size-8 shrink-0 place-items-center self-start rounded-full border border-border bg-card shadow-sm"
          >
            <ChevronRight className="size-4" />
          </button>
        )}

        {/* 右侧舞台 + 底部操作栏 */}
        <section className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="relative flex min-h-[480px] flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
            {/* 顶部悬浮计时条 */}
            <div className="pointer-events-none flex justify-center pt-3">
              <span className="rounded-full bg-slate-800/90 px-3.5 py-1 text-[11px] font-medium text-white shadow">
                本页约 00:19
              </span>
            </div>

            {/* 幻灯片/课件内容区 */}
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-8 py-6">
              <div className="rounded-2xl border border-border/60 bg-background p-8 shadow-[0_8px_30px_rgba(15,23,42,0.05)]">
                <h2 className="border-b-2 border-sky-500/70 pb-3 text-2xl font-bold tracking-tight">
                  导入：互动课件学习舞台
                </h2>
                <p className="mt-6 text-sm text-muted-foreground">
                  此处为无 iframe 原生课件播放区（已 1:1 还原原版玫红主题与 5 步学习进度栏），接入冻结快照与 MinIO 签名直链后即可同步播放 PPT 与配音。
                </p>
                <div className="mt-6 rounded-r-md border-l-4 border-amber-500 bg-amber-50/70 p-4 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                  提示：真实课时播放与 AI 复述/讨论交互将在学生端接入 `/api/v2/student/*` 后启用。
                </div>
              </div>
            </div>

            {/* 底部悬浮微工具栏 */}
            <div className="flex items-center justify-between border-t border-border/60 px-4 py-2 text-[11px] text-muted-foreground">
              <span>1 / 1</span>
              <div className="flex items-center gap-3">
                <Clock className="size-3.5" />
                <Pause className="size-3.5 text-[#B00055]" />
                <PenLine className="size-3.5" />
              </div>
              <div className="flex items-center gap-2.5">
                <Maximize2 className="size-3.5" />
                <MessageSquare className="size-3.5" />
              </div>
            </div>
          </div>

          {/* 底部主操作栏 */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card px-6 py-4 shadow-sm">
            <span className="text-xs text-muted-foreground">
              视频尚未播放完，提前进入下一阶段时会再次确认。
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveStep((s) => (s < 5 ? s + 1 : 1))}
                className="h-10 rounded-full bg-[#B00055] px-7 text-xs font-semibold text-white shadow-sm transition hover:bg-[#8F0046]"
              >
                {activeStep < 5 ? '进入下一阶段' : '返回第 1 阶段'}
              </button>
              <Link
                href="/student/reports/demo"
                className="text-xs text-muted-foreground hover:text-[#B00055]"
              >
                查看课堂总结
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
