import Link from 'next/link';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';

const STUDENT_NAV: AppShellNavItem[] = [
  { label: '学生首页', href: '/student/courses', icon: 'home' },
  { label: '我的课程', href: '/student/my-courses', icon: 'my-courses' },
  { label: '加入课程', href: '/student/join', icon: 'join' },
];

export default function StudentMyCoursesPage() {
  return (
    <AppShell title="我的课程" roleLabel="学生端" navItems={STUDENT_NAV}>
      <div className="acp-section-gap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <p className="acp-page-eyebrow">学生学习空间</p>
            <h1 className="acp-page-title">我的课程</h1>
            <p className="acp-page-desc">已加入的课程列表与学习进度入口。</p>
          </div>
          <Link href="/student/join" className="acp-btn acp-btn-primary">
            加入新课程
          </Link>
        </div>

        <div className="acp-card-dashed">
          当前为静态外壳占位：学生端同学接手后在此展示已选课程卡片、学练入口与学习报告。
        </div>
      </div>
    </AppShell>
  );
}
