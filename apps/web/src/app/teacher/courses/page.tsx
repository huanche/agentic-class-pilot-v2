import Link from 'next/link';
import { AppShell } from '@/frontend/components/AppShell';

const TEACHER_NAV = [
  { label: '产品首页', href: '/teacher/courses' },
  { label: '课程建设', href: '/teacher/course-space' },
  { label: '授课管理', href: '/teacher/classes' },
];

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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p className="acp-page-eyebrow" style={{ letterSpacing: '0.14em', fontSize: '0.75rem', fontWeight: 600 }}>
              COURSE BUILDING
            </p>
            <span className="acp-portal-badge">教师 Agent</span>
          </div>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>课程建设</h2>
            <p className="acp-page-desc">上传教材并组织课程目录，借助教师智能体生成备课文档与互动课件。</p>
          </div>
          <ul className="acp-feature-list">
            <li>• 课程创建与选课码</li>
            <li>• 教材解析与切分</li>
            <li>• 备课文档与产物</li>
            <li>• 互动课件生成与发布</li>
          </ul>
          <Link href="/teacher/course-space" className="acp-btn acp-btn-primary" style={{ justifyContent: 'space-between' }}>
            <span>进入课程建设</span>
            <span>→</span>
          </Link>
        </div>

        <div className="acp-portal-card">
          <div className="acp-portal-stripe acp-stripe-blue" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ color: '#1d4ed8', letterSpacing: '0.14em', fontSize: '0.75rem', fontWeight: 600 }}>
              CLASS TEACHING
            </p>
            <span className="acp-portal-badge">教师 Agent</span>
          </div>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>授课管理</h2>
            <p className="acp-page-desc">管理班级花名册与 PDF 名单导入，只读查看全班掌握度与单生学习报告。</p>
          </div>
          <ul className="acp-feature-list">
            <li>• 班级花名册维护</li>
            <li>• PDF 名单导入</li>
            <li>• 课时掌握度热力图</li>
            <li>• 学生会话与双报告</li>
          </ul>
          <Link href="/teacher/classes" className="acp-btn acp-btn-blue" style={{ justifyContent: 'space-between' }}>
            <span>进入授课管理</span>
            <span>→</span>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
