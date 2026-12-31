'use client';

import { useEffect, useState } from 'react';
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
  Sparkles,
  Upload,
} from 'lucide-react';
import { apiClient } from '@/frontend/components/apiClient';

interface CourseDetailResponse {
  course: {
    id: string;
    title: string;
    description: string | null;
    enrollCode: string | null;
    status: string;
  };
  classrooms: Array<{ id: string; title: string }>;
  materials: Array<{ id: string; fileName: string; parseStatus: string }>;
  artifacts: Array<{ id: string; title: string; artifactType: string; status: string }>;
  nodes: Array<{ id: string; title: string; nodeType: string; isPublished: boolean }>;
}

export default function TeacherCourseWorkspacePage() {
  const router = useRouter();
  const params = useParams<{ courseId: string }>();
  const courseId = params?.courseId || '';
  const [data, setData] = useState<CourseDetailResponse | null>(null);
  const [bottomTab, setBottomTab] = useState<'ops' | 'history'>('ops');
  const [bottomOpen, setBottomOpen] = useState(true);
  const [selectedTitle, setSelectedTitle] = useState('课时目标');
  const [prompt, setPrompt] = useState('');

  useEffect(() => {
    if (!courseId) return;
    let active = true;
    apiClient
      .get<CourseDetailResponse>(`/api/v2/platform/courses/${courseId}`, {
        redirectOnUnauthorized: false,
      })
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [courseId]);

  const courseTitle = data?.course.title || `课程工作区`;
  const materials = data?.materials ?? [];
  const artifacts = data?.artifacts ?? [];
  const classrooms = data?.classrooms ?? [];

  return (
    <main className="flex min-h-screen flex-col bg-[radial-gradient(circle_at_15%_10%,rgba(225,235,255,0.45),transparent_35%),radial-gradient(circle_at_85%_85%,rgba(255,225,237,0.35),transparent_38%),#f8f9fc] text-foreground dark:bg-[#130f13]">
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
          {data?.course.enrollCode && (
            <span className="rounded-full border border-[#B00055]/25 bg-[#B00055]/5 px-2.5 py-1 text-[11px] text-[#B00055]">
              选课码：{data.course.enrollCode}
            </span>
          )}
          <span className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] text-muted-foreground">
            教师端
          </span>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-3 px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold">{courseTitle}</h1>
          <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-border/70 bg-card/80 px-3 py-1.5 text-[11px] text-muted-foreground">
            <ChevronDown className="size-3.5" />
            <span>
              课程概况：教材 {materials.length} 份 · 产物 {artifacts.length} 份 · 互动课堂{' '}
              {classrooms.length} 节
            </span>
          </div>
        </div>

        <section className="grid min-h-[460px] flex-1 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="flex flex-col border-r border-border/70 bg-card p-3">
            <div className="flex items-center justify-between rounded-xl bg-[#B00055] px-3 py-2.5 text-white">
              <div className="flex min-w-0 items-center gap-2">
                <BookOpen className="size-4 shrink-0" />
                <span className="truncate text-xs font-semibold">{courseTitle}</span>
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
              <div>
                <div className="flex items-center justify-between px-1.5 py-1">
                  <span className="flex items-center gap-1 font-medium text-foreground">
                    <ChevronRight className="size-3" />
                    <Folder className="size-3 text-[#B00055]" />
                    课程资料
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="text-muted-foreground">{materials.length}</span>
                    <span className="inline-flex items-center gap-0.5 text-[#B00055]">
                      <Upload className="size-2.5" />
                      资料上传
                    </span>
                  </span>
                </div>
                {materials.slice(0, 6).map((mat) => (
                  <button
                    key={mat.id}
                    type="button"
                    onClick={() => setSelectedTitle(mat.fileName)}
                    className="flex w-full items-center justify-between rounded px-5 py-1 text-left text-muted-foreground hover:bg-muted/60"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <FileText className="size-3 shrink-0 text-blue-500" />
                      <span className="truncate">{mat.fileName}</span>
                    </span>
                  </button>
                ))}
              </div>

              <div>
                <div className="flex items-center justify-between px-1.5 py-1">
                  <span className="flex items-center gap-1 font-medium">
                    <ChevronDown className="size-3" />
                    <Folder className="size-3 text-[#B00055]" />
                    课程产物 / 大纲
                  </span>
                  <span className="text-muted-foreground">{artifacts.length}</span>
                </div>
                <div className="space-y-1 pl-5 text-muted-foreground">
                  {artifacts.length > 0 ? (
                    artifacts.slice(0, 12).map((art) => (
                      <button
                        key={art.id}
                        type="button"
                        onClick={() => setSelectedTitle(art.title)}
                        className="flex w-full items-center justify-between rounded px-1.5 py-1 text-left hover:bg-muted/60"
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <FileText className="size-3 shrink-0 text-blue-500" />
                          <span className="truncate">{art.title}</span>
                        </span>
                        <MoreHorizontal className="size-3 shrink-0" />
                      </button>
                    ))
                  ) : (
                    <div className="px-1.5 py-1 text-[10px] text-muted-foreground/70">暂无产物</div>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between px-1.5 py-1">
                  <span className="flex items-center gap-1 font-medium">
                    <ChevronDown className="size-3" />
                    <Folder className="size-3 text-[#B00055]" />
                    AI 互动课件
                  </span>
                  <button
                    type="button"
                    className="grid size-4 place-items-center rounded text-[#B00055] hover:bg-[#B00055]/10"
                  >
                    <Plus className="size-3" />
                  </button>
                </div>
                <div className="space-y-1 pl-5">
                  {classrooms.length > 0 ? (
                    classrooms.slice(0, 10).map((cls) => (
                      <Link
                        key={cls.id}
                        href={`/teacher/player/${cls.id}`}
                        className="block rounded px-1.5 py-1 hover:bg-muted/60"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="flex items-center gap-1.5 truncate">
                            <FileText className="size-3 shrink-0 text-blue-500" />
                            <span className="truncate">{cls.title}</span>
                          </span>
                        </div>
                        <div className="mt-1 flex gap-1 pl-4">
                          <span className="rounded bg-[#B00055]/10 px-1 text-[9px] text-[#B00055]">
                            AI生成
                          </span>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="px-1.5 py-1 text-[10px] text-muted-foreground/70">
                      暂无互动课堂
                    </div>
                  )}
                </div>
              </div>
            </div>
          </aside>

          <div className="flex flex-col bg-background/60">
            <div className="flex items-center justify-between border-b border-border/70 bg-card px-4 py-2">
              <span className="truncate text-xs font-medium text-muted-foreground">
                {selectedTitle}
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/teacher/player/${classrooms[0]?.id || courseId}`}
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
                <button
                  type="button"
                  className="grid size-7 place-items-center rounded-md hover:bg-muted"
                >
                  <MoreHorizontal className="size-4 text-muted-foreground" />
                </button>
              </div>
            </div>

            <div className="flex-1 p-5">
              <h2 className="text-base font-semibold">{selectedTitle}</h2>
              <p className="mt-1 text-[11px] text-muted-foreground">
                审核顺序：课程目标 → 课程知识点 → 课件。可修改下方内容，保存草稿或审核通过后继续下一项。
              </p>
              <div className="mt-3 h-[340px] rounded-xl border border-border/70 bg-card p-4 text-xs text-muted-foreground">
                此处为教师课程内容编辑区（待教师端同学接入 `/api/v2/teacher/courses/[courseId]/*`
                编辑保存接口）。
              </div>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
          <button
            type="button"
            onClick={() => setBottomOpen((o) => !o)}
            className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-medium hover:bg-muted/40"
          >
            <span>补充要求与更多操作</span>
            <ChevronDown
              className={`size-4 transition-transform ${bottomOpen ? '' : 'rotate-180'}`}
            />
          </button>

          {bottomOpen && (
            <div className="border-t border-border/70 px-4 pb-4 pt-3">
              <div className="flex items-center justify-between gap-3 pb-3">
                <div className="flex items-center gap-1 rounded-full bg-muted/70 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setBottomTab('ops')}
                    className={`rounded-full px-3 py-1 ${
                      bottomTab === 'ops'
                        ? 'bg-card font-medium text-[#B00055] shadow-sm'
                        : 'text-muted-foreground'
                    }`}
                  >
                    补充要求与操作
                  </button>
                  <button
                    type="button"
                    onClick={() => setBottomTab('history')}
                    className={`rounded-full px-3 py-1 ${
                      bottomTab === 'history'
                        ? 'bg-card font-medium text-[#B00055] shadow-sm'
                        : 'text-muted-foreground'
                    }`}
                  >
                    历史课件与文件
                  </button>
                </div>
                <span className="truncate text-[11px] text-[#B00055]">
                  当前工作位置 {courseTitle} / {selectedTitle}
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
                        <button
                          type="button"
                          className="grid size-6 place-items-center rounded-full hover:bg-muted"
                        >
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
