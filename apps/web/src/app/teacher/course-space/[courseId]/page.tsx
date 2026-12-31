'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  MessageSquarePlus,
  Mic,
  MoreHorizontal,
  Plus,
  Send,
  Settings,
  Sparkles,
  Upload,
} from 'lucide-react';

const MOCK_WEEKS = [
  { id: 'w1', title: '第1周', count: 9 },
  { id: 'w2', title: '第2周', count: 5 },
  { id: 'w3', title: '第3周', count: 5 },
  { id: 'w4', title: '第4周', count: 5 },
  { id: 'w5', title: '第5周', count: 4 },
  { id: 'w6', title: '第6周', count: 4 },
  { id: 'w7', title: '第7周', count: 4 },
];

const MOCK_AI_ITEMS = [
  '讲稿与配音',
  '模块教学计划',
  '模块教学计划',
  '课时 PPT / 互动课件',
];

export default function TeacherCourseWorkspacePage() {
  const router = useRouter();
  const params = useParams<{ courseId: string }>();
  const courseId = params?.courseId || 'course';
  const [bottomTab, setBottomTab] = useState<'ops' | 'history'>('ops');
  const [selectedWeek, setSelectedWeek] = useState('w3');
  const [bottomOpen, setBottomOpen] = useState(true);
  const [prompt, setPrompt] = useState('');

  return (
    <main className="flex min-h-screen flex-col bg-[radial-gradient(circle_at_15%_10%,rgba(225,235,255,0.45),transparent_35%),radial-gradient(circle_at_85%_85%,rgba(255,225,237,0.35),transparent_38%),#f8f9fc] text-foreground dark:bg-[#130f13]">
      {/* 极简顶栏 */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border/60 bg-white/85 px-5 backdrop-blur-xl dark:bg-slate-950/70">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => router.push('/teacher/course-space')}
            className="grid size-7 place-items-center rounded-full hover:bg-muted"
            aria-label="返回课程中心"
          >
            <ArrowLeft className="size-4" />
          </button>
          <img src="/brand-mark.png" alt="Agentic Class Pilot" className="size-6 object-contain" />
          <span className="text-xs font-semibold">教师课程工作区</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/settings"
            className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-background px-2.5 text-[11px] hover:bg-accent"
          >
            <Settings className="size-3" />
            设置
          </Link>
          <span className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] text-muted-foreground">
            教师端
          </span>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-3 px-6 py-4">
        {/* 课程标题与折叠概况条 */}
        <div>
          <h1 className="text-lg font-semibold">课程工作区（{courseId.slice(0, 8)}）</h1>
          <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-border/70 bg-card/80 px-3 py-1.5 text-[11px] text-muted-foreground">
            <ChevronDown className="size-3.5" />
            <span>课程概况与待办</span>
          </div>
        </div>

        {/* 主分栏卡片：左侧课程目录树 + 右侧编辑画布 */}
        <section className="grid min-h-[460px] flex-1 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* 左目录树 */}
          <aside className="flex flex-col border-r border-border/70 bg-card p-3">
            <div className="flex items-center justify-between rounded-xl bg-[#B00055] px-3 py-2.5 text-white">
              <div className="flex min-w-0 items-center gap-2">
                <BookOpen className="size-4 shrink-0" />
                <span className="truncate text-xs font-semibold">课程目录</span>
              </div>
              <button
                type="button"
                aria-label="AI 助手"
                className="grid size-6 place-items-center rounded-md bg-white/15 hover:bg-white/25"
              >
                <Sparkles className="size-3.5" />
              </button>
            </div>

            <div className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1 text-[11px]">
              <div className="flex items-center justify-between px-1.5 py-1 text-muted-foreground">
                <span className="flex items-center gap-1 font-medium text-foreground">
                  <ChevronRight className="size-3" />
                  <Folder className="size-3 text-[#B00055]" />
                  课程资料
                </span>
                <span className="flex items-center gap-1.5">
                  <span>12</span>
                  <span className="inline-flex items-center gap-0.5 text-[#B00055]">
                    <Upload className="size-2.5" />
                    资料上传
                  </span>
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between px-1.5 py-1">
                  <span className="flex items-center gap-1 font-medium">
                    <ChevronDown className="size-3" />
                    <Folder className="size-3 text-[#B00055]" />
                    课程大纲
                  </span>
                  <span className="text-muted-foreground">3</span>
                </div>
                <div className="space-y-1 pl-5 text-muted-foreground">
                  {['课程教学大纲', '课程教学大纲', '课程教学大纲'].map((label, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded px-1.5 py-1 hover:bg-muted/60"
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <FileText className="size-3 text-blue-500" />
                        {label}
                      </span>
                      <MoreHorizontal className="size-3 shrink-0" />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between px-1.5 py-1">
                  <span className="flex items-center gap-1 font-medium">
                    <ChevronDown className="size-3" />
                    <Folder className="size-3 text-[#B00055]" />
                    AI课件
                  </span>
                  <button
                    type="button"
                    className="grid size-4 place-items-center rounded text-[#B00055] hover:bg-[#B00055]/10"
                  >
                    <Plus className="size-3" />
                  </button>
                </div>
                <div className="space-y-1 pl-5">
                  {MOCK_AI_ITEMS.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded px-1.5 py-1 hover:bg-muted/60"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="flex items-center gap-1.5 truncate">
                          <FileText className="size-3 shrink-0 text-blue-500" />
                          {item}
                        </span>
                        <MoreHorizontal className="size-3 shrink-0 text-muted-foreground" />
                      </div>
                      <div className="mt-1 flex gap-1 pl-4">
                        <span className="rounded bg-[#B00055]/10 px-1 py-0.2 text-[9px] text-[#B00055]">
                          AI生成
                        </span>
                        <span className="rounded bg-muted px-1 py-0.2 text-[9px] text-muted-foreground">
                          未发布
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-0.5 pt-1">
                {MOCK_WEEKS.map((w) => {
                  const active = selectedWeek === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setSelectedWeek(w.id)}
                      className={`flex w-full items-center justify-between rounded-md px-1.5 py-1.5 text-left ${
                        active ? 'bg-[#B00055]/10 text-[#B00055]' : 'hover:bg-muted/60'
                      }`}
                    >
                      <span className="flex items-center gap-1 font-medium">
                        <ChevronRight className="size-3" />
                        <Folder className="size-3" />
                        {w.title}
                      </span>
                      <span className="flex items-center gap-1.5 text-[10px]">
                        <span className="text-muted-foreground">{w.count}</span>
                        <span className="text-[#B00055]">上传资料</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* 右侧编辑器 */}
          <div className="flex flex-col bg-background/60">
            <div className="flex items-center justify-between border-b border-border/70 bg-card px-4 py-2">
              <span className="text-xs font-medium text-muted-foreground">课时目标</span>
              <div className="flex items-center gap-2">
                <Link
                  href={`/teacher/player/${courseId}`}
                  className="inline-flex h-7 items-center gap-1 rounded-md bg-[#B00055] px-2.5 text-[11px] font-medium text-white hover:bg-[#8F0046]"
                >
                  <Sparkles className="size-3" />
                  生成课件
                </Link>
                <button
                  type="button"
                  className="h-7 rounded-md border border-border bg-background px-2.5 text-[11px] hover:bg-accent"
                >
                  保存修改
                </button>
                <button
                  type="button"
                  className="h-7 rounded-md bg-[#B00055] px-2.5 text-[11px] font-medium text-white hover:bg-[#8F0046]"
                >
                  审核通过，下一项
                </button>
                <button type="button" className="grid size-7 place-items-center rounded-md hover:bg-muted">
                  <MoreHorizontal className="size-4 text-muted-foreground" />
                </button>
              </div>
            </div>

            <div className="flex-1 p-5">
              <h2 className="text-base font-semibold">课时目标</h2>
              <p className="mt-1 text-[11px] text-muted-foreground">
                审核顺序：课程目标 → 课程知识点 → 课件。可修改下方内容，保存草稿或审核通过后继续下一项。
              </p>
              <div className="mt-3 h-[340px] rounded-xl border border-border/70 bg-card p-4 text-xs text-muted-foreground">
                此处为教师课程内容编辑区（待教师端同学接入 `/api/v2/teacher/courses/[courseId]/*` 数据与富文本编辑器）。
              </div>
            </div>
          </div>
        </section>

        {/* 底部折叠 AI 对话工作区 */}
        <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
          <button
            type="button"
            onClick={() => setBottomOpen((o) => !o)}
            className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-medium hover:bg-muted/40"
          >
            <span>补充要求与更多操作</span>
            <ChevronDown className={`size-4 transition-transform ${bottomOpen ? '' : 'rotate-180'}`} />
          </button>

          {bottomOpen && (
            <div className="border-t border-border/70 px-4 pb-4 pt-3">
              <div className="flex items-center justify-between gap-3 pb-3">
                <div className="flex items-center gap-1 rounded-full bg-muted/70 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setBottomTab('ops')}
                    className={`rounded-full px-3 py-1 ${
                      bottomTab === 'ops' ? 'bg-card font-medium text-[#B00055] shadow-sm' : 'text-muted-foreground'
                    }`}
                  >
                    补充要求与操作
                  </button>
                  <button
                    type="button"
                    onClick={() => setBottomTab('history')}
                    className={`rounded-full px-3 py-1 ${
                      bottomTab === 'history' ? 'bg-card font-medium text-[#B00055] shadow-sm' : 'text-muted-foreground'
                    }`}
                  >
                    历史课件与文件
                  </button>
                </div>
                <span className="text-[11px] text-[#B00055]">
                  当前工作位置 课程工作区 / 课件生成 / {MOCK_WEEKS.find((w) => w.id === selectedWeek)?.title}
                </span>
              </div>

              <div className="grid gap-3 md:grid-cols-[170px_minmax(0,1fr)]">
                <div className="space-y-3 border-r border-border/60 pr-3">
                  <button
                    type="button"
                    className="flex h-8 w-full items-center gap-1.5 rounded-lg border border-border px-2.5 text-[11px] hover:bg-muted/60"
                  >
                    <MessageSquarePlus className="size-3.5 text-[#B00055]" />
                    新对话
                  </button>
                  <div className="space-y-1 text-[11px] text-muted-foreground">
                    <div className="font-medium">历史会话</div>
                    <div className="pt-1 text-muted-foreground/70">暂无对话</div>
                  </div>
                </div>

                <div className="flex min-h-[150px] flex-col justify-between gap-3">
                  <div className="flex-1 text-xs text-muted-foreground" />
                  <div className="rounded-xl border border-border/80 bg-background p-2.5">
                    <input
                      type="text"
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="例如：把第一周内容移到第二周、删除空课时文件夹，或生成本周课件…"
                      className="w-full bg-transparent px-1 text-xs outline-none placeholder:text-muted-foreground/70"
                    />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-[#B00055]/10 px-2.5 py-0.5 text-[10px] font-medium text-[#B00055]">
                        deepseek-v4-pro
                      </span>
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span className="rounded-full border border-[#B00055]/30 px-2.5 py-0.5 text-[#B00055]">
                          讲师 PPT
                        </span>
                        <span className="rounded-full border border-[#B00055]/30 px-2.5 py-0.5 text-[#B00055]">
                          知识图谱
                        </span>
                        <span className="rounded-full border border-teal-500/40 bg-teal-50 px-2.5 py-0.5 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300">
                          深度交互
                        </span>
                        <button type="button" className="grid size-6 place-items-center rounded-full hover:bg-muted">
                          <Mic className="size-3.5 text-muted-foreground" />
                        </button>
                        <button
                          type="button"
                          disabled
                          className="grid size-7 place-items-center rounded-full bg-[#d34b87] text-white opacity-80"
                        >
                          <Send className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
