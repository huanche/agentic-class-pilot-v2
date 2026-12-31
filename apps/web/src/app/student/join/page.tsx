import Link from 'next/link';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';

const STUDENT_NAV: AppShellNavItem[] = [
  { label: '学生首页', href: '/student/courses', icon: 'home' },
  { label: '我的课程', href: '/student/my-courses', icon: 'my-courses' },
  { label: '加入课程', href: '/student/join', icon: 'join' },
];

export default function StudentJoinCoursePage() {
  return (
    <AppShell title="加入课程" roleLabel="学生端" navItems={STUDENT_NAV}>
      <div className="acp-section-gap" style={{ maxWidth: 520 }}>
        <div>
          <p className="acp-page-eyebrow">学生学习空间</p>
          <h1 className="acp-page-title">加入课程</h1>
          <p className="acp-page-desc">输入老师提供的 8 位选课码加入课程。</p>
        </div>

        <div className="acp-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="acp-field">
            <label className="acp-label" htmlFor="enroll-code">
              8 位选课码
            </label>
            <input
              id="enroll-code"
              type="text"
              className="acp-input"
              placeholder="例如：AB12CD34"
              maxLength={8}
              disabled
            />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="button" className="acp-btn acp-btn-primary" disabled>
              加入课程（待学生端接入）
            </button>
            <Link href="/student/courses" className="acp-btn acp-btn-ghost">
              返回首页
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
