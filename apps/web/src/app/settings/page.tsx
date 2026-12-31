import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';
import { SettingsPanel } from '@/frontend/platform/SettingsPanel';

const NAV: AppShellNavItem[] = [
  { label: '教师工作空间', href: '/teacher/courses', icon: 'home' },
  { label: '学生学习空间', href: '/student/courses', icon: 'my-courses' },
];

export default function SettingsPage() {
  return (
    <AppShell title="个人设置" roleLabel="账号" navItems={NAV}>
      <div className="acp-section-gap">
        <div>
          <p className="acp-page-eyebrow">账号与安全</p>
          <h1 className="acp-page-title">个人设置</h1>
          <p className="acp-page-desc">更新你的显示姓名与登录密码。</p>
        </div>
        <SettingsPanel />
      </div>
    </AppShell>
  );
}
