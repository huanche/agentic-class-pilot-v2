'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';

const STUDENT_NAV: AppShellNavItem[] = [
  { label: '学生首页', href: '/student/courses', icon: 'home' },
  { label: '我的课程', href: '/student/my-courses', icon: 'my-courses' },
  { label: '加入课程', href: '/student/join', icon: 'join' },
];

type ReportTab = 'classroom' | 'after_class';

export default function StudentReportsPage() {
  const [tab, setTab] = useState<ReportTab>('classroom');

  return (
    <AppShell title="学习报告" roleLabel="学生端" navItems={STUDENT_NAV}>
      <div className="acp-section-gap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <p className="acp-page-eyebrow">学习报告（双份）</p>
            <h1 className="acp-page-title">结课与课后报告</h1>
            <p className="acp-page-desc">
              对应 `education.student_reports`：`classroom` 结课冻结、`after_class` 课后动态更新。
            </p>
          </div>
          <Link href="/student/player/demo" className="acp-btn acp-btn-ghost">
            返回播放器
          </Link>
        </div>

        <div className="acp-tabs">
          <button
            type="button"
            className={tab === 'classroom' ? 'acp-tab acp-tab-active' : 'acp-tab'}
            onClick={() => setTab('classroom')}
          >
            课堂结课报告（冻结）
          </button>
          <button
            type="button"
            className={tab === 'after_class' ? 'acp-tab acp-tab-active' : 'acp-tab'}
            onClick={() => setTab('after_class')}
          >
            课后动态报告
          </button>
        </div>

        <div className="acp-card-dashed">
          {tab === 'classroom'
            ? '课堂结课报告骨架：展示本节课完成时的知识点掌握星级（0~4 星只升不降）、课堂表现摘要与教师评语。'
            : '课后动态报告骨架：随学生课后巩固与追问持续刷新薄弱点清单与复习建议。'}
        </div>
      </div>
    </AppShell>
  );
}
