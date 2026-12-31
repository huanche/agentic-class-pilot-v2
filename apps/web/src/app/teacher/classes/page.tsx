import Link from 'next/link';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';

const TEACHER_NAV: AppShellNavItem[] = [
  { label: '产品首页', href: '/teacher/courses', icon: 'home' },
  { label: '课程建设', href: '/teacher/course-space', icon: 'course-space' },
  { label: '授课管理', href: '/teacher/classes', icon: 'classes' },
];

export default function TeacherClassesPage() {
  return (
    <AppShell title="授课管理" roleLabel="教师端" navItems={TEACHER_NAV}>
      <div className="acp-section-gap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <p style={{ color: '#1d4ed8', fontSize: '0.875rem', fontWeight: 500 }}>教师工作空间</p>
            <h1 className="acp-page-title">授课管理</h1>
            <p className="acp-page-desc">管理班级花名册、查看全班掌握度统计与学生学习记录。</p>
          </div>
          <Link href="/teacher/courses" className="acp-btn acp-btn-ghost">
            返回产品首页
          </Link>
        </div>

        <div className="acp-card-dashed">
          当前为静态外壳占位：教师端同学接手后在此接入花名册表格、PDF 名单导入与学情看板（调用学生端跨端只读契约）。
        </div>
      </div>
    </AppShell>
  );
}
