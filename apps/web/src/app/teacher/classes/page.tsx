'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BarChart3, Upload, Users } from 'lucide-react';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';

const TEACHER_NAV: AppShellNavItem[] = [
  { label: '产品首页', href: '/teacher/courses', icon: 'home' },
  { label: '课程建设', href: '/teacher/course-space', icon: 'course-space' },
  { label: '授课管理', href: '/teacher/classes', icon: 'classes' },
];

type TabKey = 'roster' | 'analytics';

export default function TeacherClassesPage() {
  const [tab, setTab] = useState<TabKey>('roster');

  return (
    <AppShell title="授课管理" roleLabel="教师端" navItems={TEACHER_NAV}>
      <div className="acp-section-gap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <p style={{ color: '#1d4ed8', fontSize: '0.875rem', fontWeight: 500 }}>教师工作空间</p>
            <h1 className="acp-page-title">授课管理</h1>
            <p className="acp-page-desc">管理班级花名册与 PDF 名单导入，只读查看全班掌握度与单生学习报告。</p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button type="button" className="acp-btn acp-btn-blue" disabled>
              <Upload size={15} />
              <span>导入 PDF 花名册（待接接口）</span>
            </button>
            <Link href="/teacher/courses" className="acp-btn acp-btn-ghost">
              返回产品首页
            </Link>
          </div>
        </div>

        <div className="acp-tabs">
          <button
            type="button"
            className={tab === 'roster' ? 'acp-tab acp-tab-active' : 'acp-tab'}
            onClick={() => setTab('roster')}
          >
            <Users size={15} style={{ display: 'inline', marginRight: 6, verticalAlign: -2 }} />
            班级花名册
          </button>
          <button
            type="button"
            className={tab === 'analytics' ? 'acp-tab acp-tab-active' : 'acp-tab'}
            onClick={() => setTab('analytics')}
          >
            <BarChart3 size={15} style={{ display: 'inline', marginRight: 6, verticalAlign: -2 }} />
            全班学情统计
          </button>
        </div>

        {tab === 'roster' && (
          <div className="acp-table-wrap">
            <table className="acp-table">
              <thead>
                <tr>
                  <th>学号</th>
                  <th>姓名</th>
                  <th>专业 / 年级</th>
                  <th>账号绑定状态</th>
                  <th>版本</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted-foreground)', padding: '2rem' }}>
                    暂无花名册数据（对应 `education.course_roster`，支持乐观锁 `version` 防多人覆盖）
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {tab === 'analytics' && (
          <div className="acp-card-dashed">
            学情看板骨架：后续直接调用学生端跨端只读契约 `getClassLearningSummary` / `getStudentSessionDetail` 渲染掌握度热力图与单生双报告。
          </div>
        )}
      </div>
    </AppShell>
  );
}
