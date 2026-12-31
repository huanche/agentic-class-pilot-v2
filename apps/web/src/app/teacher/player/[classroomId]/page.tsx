'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ListVideo,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import { AppearanceToggle } from '@/frontend/components/AppearanceToggle';

const DEMO_SCENES = [
  { id: '1', title: '开场导入：课程目标与学习路线', duration: '02:30' },
  { id: '2', title: '核心概念讲解与互动示例', duration: '06:15' },
  { id: '3', title: '随堂思考题与课堂小结', duration: '04:00' },
];

/**
 * 教师端课件预览播放器（视觉对齐 teacher_agent 的毛玻璃顶栏 + 舞台 + 场景列表）
 */
export default function TeacherPlayerPreviewPage() {
  const [playing, setPlaying] = useState(false);
  const [activeScene, setActiveScene] = useState(DEMO_SCENES[0]!.id);
  const current = DEMO_SCENES.find((s) => s.id === activeScene) ?? DEMO_SCENES[0]!;

  return (
    <div className="flex h-svh flex-col bg-[radial-gradient(circle_at_15%_5%,rgba(59,130,246,0.10),transparent_30%),radial-gradient(circle_at_85%_90%,rgba(176,0,85,0.08),transparent_32%),#f7f9fc] text-slate-900 dark:bg-[#130f13] dark:text-slate-100">
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-white/80 bg-white/80 px-6 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/70">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/teacher/course-space"
            className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-slate-100 dark:hover:bg-white/10"
            aria-label="返回课程中心"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <img src="/brand-mark.png" alt="MENTRA" className="size-8 shrink-0 object-contain" />
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold">互动课件播放器</h1>
            <p className="text-[11px] text-muted-foreground">教师端预览模式 · 无 iframe 架构</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <AppearanceToggle />
          <button
            type="button"
            disabled
            className="inline-flex h-9 items-center rounded-full bg-[#B00055] px-4 text-xs font-medium text-white opacity-70"
          >
            发布快照（待接接口）
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="flex min-h-0 flex-col gap-3 p-5">
          <div className="relative flex min-h-[360px] flex-1 flex-col items-center justify-center overflow-hidden rounded-[22px] border border-white/70 bg-[#141118] p-8 text-center text-white shadow-[0_24px_60px_-30px_rgba(15,23,42,.5)]">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-pink-200">
              场景 {current.id} / {DEMO_SCENES.length}
            </span>
            <h2 className="mt-4 text-2xl font-semibold">{current.title}</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/70">
              此处用于挂载教师端原版 `teacher_agent` 课件舞台与 MinIO 签名视频/音频直链。
            </p>
          </div>

          <div className="flex h-14 shrink-0 items-center justify-between gap-4 rounded-2xl border border-white/80 bg-white/85 px-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="上一场景"
                className="grid size-8 place-items-center rounded-full border border-border hover:bg-accent"
                onClick={() => {
                  const idx = DEMO_SCENES.findIndex((s) => s.id === activeScene);
                  const prev = DEMO_SCENES[Math.max(0, idx - 1)];
                  if (prev) setActiveScene(prev.id);
                }}
              >
                <SkipBack className="size-4" />
              </button>
              <button
                type="button"
                aria-label={playing ? '暂停' : '播放'}
                className="grid size-9 place-items-center rounded-full bg-[#B00055] text-white hover:bg-[#8F0046]"
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
              </button>
              <button
                type="button"
                aria-label="下一场景"
                className="grid size-8 place-items-center rounded-full border border-border hover:bg-accent"
                onClick={() => {
                  const idx = DEMO_SCENES.findIndex((s) => s.id === activeScene);
                  const next = DEMO_SCENES[Math.min(DEMO_SCENES.length - 1, idx + 1)];
                  if (next) setActiveScene(next.id);
                }}
              >
                <SkipForward className="size-4" />
              </button>
            </div>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-[#B00055] transition-all duration-300"
                style={{ width: playing ? '42%' : '18%' }}
              />
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Volume2 className="size-4" />
              <span>{current.duration}</span>
            </div>
          </div>
        </section>

        <aside className="flex min-h-0 flex-col border-l border-white/80 bg-white/75 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
          <div className="flex items-center gap-2 border-b px-5 py-4 text-sm font-semibold dark:border-white/10">
            <ListVideo className="size-4 text-[#B00055]" />
            <span>场景目录</span>
          </div>
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
            {DEMO_SCENES.map((scene) => {
              const selected = scene.id === activeScene;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => setActiveScene(scene.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    selected
                      ? 'border-[#B00055]/40 bg-[#B00055]/8 shadow-sm'
                      : 'border-border/60 bg-white/80 hover:border-[#B00055]/25 dark:bg-slate-900/60'
                  }`}
                >
                  <div className="text-sm font-semibold">{scene.title}</div>
                  <div className="mt-1 text-xs text-muted-foreground">时长 {scene.duration}</div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
