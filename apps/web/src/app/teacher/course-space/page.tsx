import Link from 'next/link';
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <p className="acp-page-eyebrow">教师工作空间</p>
            <h1 className="acp-page-title">课程建设</h1>
            <p className="acp-page-desc">新建课程、生成 8 位选课码、上传教材与编辑互动课件。</p>
          </div>
          <Link href="/teacher/courses" className="acp-btn acp-btn-ghost">
            返回产品首页
          </Link>
        </div>

        <div className="acp-card-dashed">
          当前为静态外壳占位：教师端同学接手后在此接入课程列表、建课弹窗与教材/课件工作台（`/api/v2/teacher/*`）。
        </div>
      </div>
    </AppShell>
  );
}
