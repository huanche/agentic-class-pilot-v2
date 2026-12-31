import Link from 'next/link';
import { ArrowRight, FileBarChart, KeyRound, Play } from 'lucide-react';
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <p className="acp-page-eyebrow">学生学习空间</p>
            <h1 className="acp-page-title">我的课程</h1>
            <p className="acp-page-desc">已加入的课程列表、独立学练播放器与学习报告入口。</p>
          </div>
          <Link href="/student/join" className="acp-btn acp-btn-primary">
            <KeyRound size={15} />
            <span>加入新课程</span>
          </Link>
        </div>

        <div className="acp-portal-grid">
          <div className="acp-card acp-section-gap">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="acp-role-badge">示例骨架课程</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>无 iframe 学练</span>
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>学生学习空间预览</h2>
              <p className="acp-page-desc" style={{ fontSize: '0.875rem' }}>
                可先预览课程详情页、独立播放 + AI 辅导分栏播放器，以及结课/课后双报告界面。
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <Link href="/student/player/demo" className="acp-btn acp-btn-primary">
                <Play size={15} />
                <span>打开学练播放器</span>
              </Link>
              <Link href="/student/courses/demo" className="acp-btn acp-btn-ghost">
                <span>课程详情</span>
                <ArrowRight size={14} />
              </Link>
              <Link href="/student/reports/demo" className="acp-btn acp-btn-ghost">
                <FileBarChart size={15} />
                <span>双份报告</span>
              </Link>
            </div>
          </div>

          <div className="acp-card-dashed" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.5rem' }}>
            <strong>暂无已选课程数据</strong>
            <span>学生端接口 `/api/v2/student/courses` 就绪后，此处自动渲染真实已选课程卡片。</span>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
