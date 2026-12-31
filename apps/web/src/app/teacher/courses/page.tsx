import Link from 'next/link';
import { ArrowRight, BookOpenCheck, CheckCircle2, Presentation } from 'lucide-react';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';

const TEACHER_NAV: AppShellNavItem[] = [
  { label: '产品首页', href: '/teacher/courses', icon: 'home' },
  { label: '课程建设', href: '/teacher/course-space', icon: 'course-space' },
  { label: '授课管理', href: '/teacher/classes', icon: 'classes' },
];

const BUILD_FEATURES = ['课程创建与选课码', '教材解析与切分', '备课文档与产物', '互动课件生成与发布'];
const TEACH_FEATURES = ['班级花名册维护', 'PDF 名单导入', '课时掌握度热力图', '学生会话与双报告'];

export default function TeacherHomePage() {
  return (
    <AppShell title="教师工作空间" roleLabel="教师端" navItems={TEACHER_NAV}>
      <div>
        <p className="acp-page-eyebrow">教师工作空间</p>
        <h1 className="acp-page-title">产品首页</h1>
        <p className="acp-page-desc">选择课程建设或授课管理，进入对应教师工作区。</p>
      </div>

      <div className="acp-portal-grid">
        <div className="acp-portal-card">
          <div className="acp-portal-stripe acp-stripe-primary" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="acp-portal-icon acp-portal-icon-primary">
              <BookOpenCheck size={24} />
            </div>
            <span className="acp-portal-badge">教师 Agent</span>
          </div>
          <div>
            <p className="acp-page-eyebrow" style={{ letterSpacing: '0.14em', fontSize: '0.75rem', fontWeight: 600 }}>
              COURSE BUILDING
            </p>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: '0.35rem' }}>课程建设</h2>
            <p className="acp-page-desc">上传教材并组织课程目录，借助教师智能体生成备课文档与互动课件。</p>
          </div>
          <ul className="acp-feature-list">
            {BUILD_FEATURES.map((item) => (
              <li key={item} className="acp-feature-item">
                <CheckCircle2 size={16} color="#b00055" style={{ flexShrink: 0 }} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <Link href="/teacher/course-space" className="acp-btn acp-btn-primary" style={{ justifyContent: 'space-between' }}>
            <span>进入课程建设</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="acp-portal-card">
          <div className="acp-portal-stripe acp-stripe-blue" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="acp-portal-icon acp-portal-icon-blue">
              <Presentation size={24} />
            </div>
            <span className="acp-portal-badge">教师 Agent</span>
          </div>
          <div>
            <p style={{ color: '#1d4ed8', letterSpacing: '0.14em', fontSize: '0.75rem', fontWeight: 600 }}>
              CLASS TEACHING
            </p>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginTop: '0.35rem' }}>授课管理</h2>
            <p className="acp-page-desc">管理班级花名册与 PDF 名单导入，只读查看全班掌握度与单生学习报告。</p>
          </div>
          <ul className="acp-feature-list">
            {TEACH_FEATURES.map((item) => (
              <li key={item} className="acp-feature-item">
                <CheckCircle2 size={16} color="#2563eb" style={{ flexShrink: 0 }} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <Link href="/teacher/classes" className="acp-btn acp-btn-blue" style={{ justifyContent: 'space-between' }}>
            <span>进入授课管理</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
