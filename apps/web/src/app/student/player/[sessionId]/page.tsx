'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, FileBarChart, Pause, Play, Send, Sparkles, Volume2 } from 'lucide-react';
import { AppearanceToggle } from '@/frontend/components/AppearanceToggle';

const STAGES = [
  { key: 'video', label: '观看讲解' },
  { key: 'discussion', label: '互动讨论' },
  { key: 'postclass', label: '总结报告' },
] as const;

/**
 * 学生端学练播放器（视觉还原 student_agent/frontend 的 Apple HIG 毛玻璃设计基调）
 * #f5f5f7 底色 + 蓝(#007aff)/紫(#af52de)光晕 + 连续大圆角毛玻璃面板
 */
export default function StudentPlayerPage() {
  const [stage, setStage] = useState<(typeof STAGES)[number]['key']>('video');
  const [playing, setPlaying] = useState(false);
  const [input, setInput] = useState('');

  return (
    <div className="flex h-svh flex-col bg-[#f5f5f7] text-[#1d1d1f] [background-image:radial-gradient(58%_46%_at_18%_8%,rgba(0,122,255,.13),transparent_68%),radial-gradient(52%_44%_at_86%_88%,rgba(175,82,222,.13),transparent_68%)] dark:bg-[#121216] dark:text-slate-100">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-black/[0.06] bg-white/75 px-6 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/70">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/student/courses"
            className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-black/5 dark:hover:bg-white/10"
            aria-label="返回学生首页"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <img src="/brand-mark.png" alt="AI 学习空间" className="size-8 shrink-0 object-contain" />
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold">AI 学习空间</h1>
            <p className="text-[11px] text-[#6e6e73] dark:text-slate-400">
              无 iframe 原生学练播放器
            </p>
          </div>
        </div>

        <nav className="hidden items-center gap-1 rounded-full border border-black/[0.06] bg-white/70 p-1 backdrop-blur-md sm:flex dark:border-white/10 dark:bg-slate-900/70">
          {STAGES.map((item) => {
            const active = stage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setStage(item.key)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-[#007aff] text-white shadow-sm'
                    : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <AppearanceToggle />
          <Link
            href="/student/reports/demo"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/[0.08] bg-white/80 px-3.5 text-xs font-medium hover:bg-white dark:border-white/10 dark:bg-slate-900"
          >
            <FileBarChart className="size-4 text-[#007aff]" />
            <span>学习报告</span>
          </Link>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="flex min-h-0 flex-col gap-3">
          <div className="flex min-h-[360px] flex-1 flex-col items-center justify-center rounded-[28px] border border-black/[0.06] bg-white/75 p-8 text-center shadow-[0_6px_18px_rgba(0,0,0,.05)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
            <span className="rounded-full bg-[#007aff]/10 px-3.5 py-1 text-xs font-medium text-[#007aff]">
              {stage === 'video' ? '观看讲解' : stage === 'discussion' ? '互动讨论' : '总结反馈'}
            </span>
            <h2 className="mt-4 text-2xl font-semibold">互动课件学习舞台</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-[#6e6e73] dark:text-slate-400">
              按旧项目 `student_agent/frontend` 的 Apple HIG 毛玻璃风格还原。接入 `course_publications` 冻结快照与 MinIO 签名直链后，在此完成观看、暂停提问与答题反馈。
            </p>
          </div>

          <div className="flex h-14 shrink-0 items-center gap-4 rounded-[18px] border border-black/[0.06] bg-white/80 px-5 shadow-[0_1px_2px_rgba(0,0,0,.04)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80">
            <button
              type="button"
              aria-label={playing ? '暂停' : '播放'}
              onClick={() => setPlaying((p) => !p)}
              className="grid size-9 shrink-0 place-items-center rounded-full bg-[#007aff] text-white transition hover:brightness-105"
            >
              {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
            </button>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#007aff] to-[#af52de] transition-all duration-300"
                style={{ width: playing ? '38%' : '14%' }}
              />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#6e6e73] dark:text-slate-400">
              <Volume2 className="size-4" />
              <span>00:00 / 12:45</span>
            </div>
          </div>
        </section>

        <aside className="flex min-h-0 flex-col overflow-hidden rounded-[28px] border border-black/[0.06] bg-white/75 shadow-[0_6px_18px_rgba(0,0,0,.05)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
          <div className="flex items-center gap-2 border-b border-black/[0.06] px-5 py-4 text-sm font-semibold dark:border-white/10">
            <Sparkles className="size-4 text-[#af52de]" />
            <span>AI 学习辅导</span>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            <div className="rounded-[18px] bg-white/90 p-4 text-sm leading-6 shadow-[0_1px_2px_rgba(0,0,0,.04)] dark:bg-slate-800/80">
              你好！观看课件时随时可以提问。此处后续通过 `sseClient` 直接对接学生端 `pi-agent` 流式对话与微卡片（`QuestionGroup` / `LessonFeedback`）。
            </div>
          </div>

          <div className="flex items-center gap-2 border-t border-black/[0.06] p-3 dark:border-white/10">
            <input
              type="text"
              placeholder="输入你的问题…（待学生端接入）"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="h-10 flex-1 rounded-full border border-black/[0.08] bg-white px-4 text-sm outline-none focus:border-[#007aff] dark:border-white/10 dark:bg-slate-800"
            />
            <button
              type="button"
              disabled
              aria-label="发送"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-[#007aff] text-white opacity-60"
            >
              <Send className="size-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
