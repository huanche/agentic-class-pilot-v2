import Link from 'next/link';
import { ArrowRight, Plus, Sparkles } from 'lucide-react';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';

const TEACHER_NAV: AppShellNavItem[] = [
  { label: '产品首页', href: '/teacher/courses', icon: 'home' },
  { label: '课程建设', href: '/teacher/course-space', icon: 'course-space' },
  { label: '授课管理', href: '/teacher/classes', icon: 'classes' },
];

export default function TeacherCourseSpacePage() {
  return (
    <AppShell title="课程建设" roleLabel="教师端" navItems={TEACHER_NAV}>
      <div className="acp-section-gap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <p className="acp-page-eyebrow">教师工作空间</p>
            <h1 className="acp-page-title">课程建设</h1>
            <p className="acp-page-desc">新建课程、生成 8 位选课码、上传教材与编辑互动课件。</p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button type="button" className="acp-btn acp-btn-primary" disabled>
              <Plus size={16} />
              <span>新建课程（待接接口）</span>
            </button>
          </div>
        </div>

        <div className="acp-portal-grid">
          <div className="acp-card acp-section-gap">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="acp-role-badge">示例骨架课程</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>选课码：待生成</span>
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>课程工作台预览</h2>
              <p className="acp-page-desc" style={{ fontSize: '0.875rem' }}>
                点击进入可预览完整的「目录树 / 教材 / 备课文档 / 课件」四栏工作台与独立播放器界面。
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <Link href="/teacher/course-space/demo" className="acp-btn acp-btn-primary">
                <Sparkles size={15} />
                <span>进入课程工作台</span>
                <ArrowRight size={15} />
              </Link>
              <Link href="/teacher/player/demo" className="acp-btn acp-btn-ghost">
                打开课件播放器预览
              </Link>
            </div>
          </div>

          <div className="acp-card-dashed" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '0.5rem' }}>
            <strong>暂无已接线的课程数据</strong>
            <span>教师端后端接口 `/api/v2/teacher/courses` 就绪后，此处自动渲染真实课程卡片列表。</span>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
