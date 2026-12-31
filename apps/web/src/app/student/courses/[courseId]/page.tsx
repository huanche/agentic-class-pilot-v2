import Link from 'next/link';
import { FileBarChart, Play } from 'lucide-react';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';

const STUDENT_NAV: AppShellNavItem[] = [
  { label: '学生首页', href: '/student/courses', icon: 'home' },
  { label: '我的课程', href: '/student/my-courses', icon: 'my-courses' },
  { label: '加入课程', href: '/student/join', icon: 'join' },
];

export default function StudentCourseDetailPage() {
  return (
    <AppShell title="课程详情" roleLabel="学生端" navItems={STUDENT_NAV}>
      <div className="acp-section-gap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <p className="acp-page-eyebrow">我的课程 / 详情</p>
            <h1 className="acp-page-title">课程学习详情</h1>
            <p className="acp-page-desc">查看已发布课时列表、知识点掌握星级与学习报告。</p>
          </div>
          <Link href="/student/my-courses" className="acp-btn acp-btn-ghost">
            返回我的课程
          </Link>
        </div>

        <div className="acp-table-wrap">
          <table className="acp-table">
            <thead>
              <tr>
                <th>课时名称</th>
                <th>发布版本</th>
                <th>掌握进度</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>第 1 讲（示例骨架课时）</td>
                <td>v1</td>
                <td>待接入</td>
                <td style={{ display: 'flex', gap: '0.5rem' }}>
                  <Link href="/student/player/demo" className="acp-btn acp-btn-primary" style={{ height: 32, fontSize: '0.82rem' }}>
                    <Play size={13} />
                    <span>开始学习</span>
                  </Link>
                  <Link href="/student/reports/demo" className="acp-btn acp-btn-ghost" style={{ height: 32, fontSize: '0.82rem' }}>
                    <FileBarChart size={13} />
                    <span>查看报告</span>
                  </Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
