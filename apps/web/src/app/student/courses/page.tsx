import Link from 'next/link';
import { KeyRound } from 'lucide-react';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';

const STUDENT_NAV: AppShellNavItem[] = [
  { label: '学生首页', href: '/student/courses', icon: 'home' },
  { label: '我的课程', href: '/student/my-courses', icon: 'my-courses' },
  { label: '加入课程', href: '/student/join', icon: 'join' },
];

export default function StudentHomePage() {
  return (
    <AppShell title="学生首页" roleLabel="学生端" navItems={STUDENT_NAV}>
      <div className="acp-section-gap">
        <div>
          <p className="acp-page-eyebrow">学生学习空间</p>
          <h1 className="acp-page-title">学生首页</h1>
          <p className="acp-page-desc">查看你的课程并开始学习。</p>
          <div style={{ marginTop: '1rem' }}>
            <Link href="/student/join" className="acp-btn acp-btn-primary">
              <KeyRound size={16} />
              <span>使用选课码加入课程</span>
            </Link>
          </div>
        </div>

        <div className="acp-card-dashed">
          还没有加入课程，请点击上方按钮或到左侧「加入课程」使用 8 位选课码入课。
          <br />
          <span style={{ fontSize: '0.82rem', display: 'inline-block', marginTop: '0.5rem' }}>
            （当前为静态外壳占位，后续由学生端开发同学接入 `/api/v2/student/*` 数据）
          </span>
        </div>
      </div>
    </AppShell>
  );
}
