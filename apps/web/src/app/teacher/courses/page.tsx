'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Presentation,
  Sparkles,
} from 'lucide-react';
import type { SessionUser } from '@acp/contracts/http';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';
import { apiClient } from '@/frontend/components/apiClient';

const TEACHER_NAV: AppShellNavItem[] = [
  { label: '产品首页', href: '/teacher/courses', icon: 'home' },
  { label: '课程建设', href: '/teacher/course-space', icon: 'course-space', badge: '教师工作区' },
  { label: '授课管理', href: '/teacher/classes', icon: 'classes' },
];

type ProductCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  features: string[];
  href: string;
  icon: typeof BookOpen;
  accent: 'primary' | 'blue';
};

function ProductCard({
  eyebrow,
  title,
  description,
  features,
  href,
  icon: Icon,
  accent,
}: ProductCardProps) {
  const primary = accent === 'primary';
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border/80 bg-card shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <div className={`h-1 w-full ${primary ? 'bg-[#B00055]' : 'bg-[#0b57d0]'}`} />
      <div className="space-y-4 p-7 pb-4">
        <div className="flex items-start justify-between gap-4">
          <div
            className={`grid size-11 place-items-center rounded-xl ${
              primary ? 'bg-[#B00055]/10 text-[#B00055]' : 'bg-blue-600/10 text-[#0b57d0]'
            }`}
          >
            <Icon className="size-5" />
          </div>
          <span className="rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] text-muted-foreground">
            教师 Agent
          </span>
        </div>
        <div>
          <p
            className={`text-[11px] font-semibold tracking-[0.14em] ${
              primary ? 'text-[#B00055]' : 'text-[#0b57d0]'
            }`}
          >
            {eyebrow}
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-2 min-h-10 text-xs leading-5 text-muted-foreground">{description}</p>
        </div>
      </div>

      <div className="space-y-5 p-7 pt-2">
        <ul className="grid gap-2 text-xs text-foreground/80 sm:grid-cols-2">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-1.5">
              <CheckCircle2
                className={`size-3.5 shrink-0 ${primary ? 'text-[#B00055]' : 'text-[#0b57d0]'}`}
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        <Link
          href={href}
          className={`flex h-9 w-full items-center justify-between rounded-md px-3.5 text-xs font-medium text-white transition-colors ${
            primary ? 'bg-[#B00055] hover:bg-[#8F0046]' : 'bg-[#0b57d0] hover:bg-[#0846ab]'
          }`}
        >
          <span>进入{title}</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}

export default function TeacherHomePage() {
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    let active = true;
    apiClient
      .get<{ user: SessionUser }>('/api/v2/platform/auth/me', { redirectOnUnauthorized: false })
      .then((res) => {
        if (active) setUser(res.user);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const displayName = user?.fullName || user?.email?.split('@')[0] || '老师';

  return (
    <AppShell navItems={TEACHER_NAV}>
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="overflow-hidden rounded-2xl border border-border/60 bg-[linear-gradient(125deg,rgba(247,225,237,0.55)_0%,rgba(255,255,255,0.95)_48%,rgba(225,236,255,0.55)_100%)] px-8 py-10 text-center shadow-sm dark:bg-[linear-gradient(125deg,rgba(176,0,85,0.16)_0%,rgba(24,20,26,0.96)_50%,rgba(11,87,208,0.14)_100%)]">
          <div className="flex items-center justify-center gap-4">
            <img src="/brand-mark.png" alt="Agentic Class Pilot" className="h-16 w-auto object-contain" />
            <span className="text-3xl font-extrabold tracking-[0.06em] text-foreground sm:text-4xl">
              AGENTIC CLASS PILOT
            </span>
          </div>

          <div className="mx-auto my-7 h-px w-full max-w-3xl bg-border/70" />

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {displayName}，欢迎回来
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-xs leading-6 text-muted-foreground sm:text-sm">
            从课程建设开始组织材料、完成 AI 辅助备课和内容发布；进入授课管理查看已发布课程、教学资料与学生学习状态。
          </p>
        </section>

        <section className="grid gap-5 md:grid-cols-2">
          <ProductCard
            eyebrow="COURSE DEVELOPMENT"
            title="课程建设"
            description="围绕课程目标组织教学材料，通过教师 Agent 完成备课、生成、审核与发布。"
            features={['创建课程与课程结构', '上传并解析教学材料', 'AI 辅助备课与内容生成', '审核并发布教学内容']}
            href="/teacher/course-space"
            icon={BookOpen}
            accent="primary"
          />
          <ProductCard
            eyebrow="TEACHING MANAGEMENT"
            title="授课管理"
            description="集中查看正在授课的课程、已发布资料、播放器内容以及学生学习状态。"
            features={['已发布课程与 Class', '授课资料与产物', '播放器与课堂预览', '学生名单与学习进度']}
            href="/teacher/classes"
            icon={Presentation}
            accent="blue"
          />
        </section>

        <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
          <Sparkles className="size-3.5 shrink-0 text-[#B00055]" />
          <span>
            课程、成员和学习数据仍由平台统一鉴权与管理；此页面只提供教师产品入口，不重复实现教师 Agent 的业务功能。
          </span>
        </div>
      </div>
    </AppShell>
  );
}
