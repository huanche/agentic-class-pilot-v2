import type { ReactNode } from 'react';
import { AppearanceToggle } from '@/frontend/components/AppearanceToggle';
import { Logo } from './Logo';

export interface AuthLayoutProps {
  children: ReactNode;
}

/**
 * 登录 / 注册 / 找回密码双栏布局（1:1 还原旧项目 AuthLayout.tsx，含暗色模式开关）
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  const year = new Date().getFullYear();

  return (
    <div className="auth-bg">
      <div className="auth-shell">
        <div className="auth-brand-panel">
          <div className="auth-brand-glow" />
          <div style={{ position: 'relative' }}>
            <Logo inverted asLink={false} />
          </div>
          <div className="auth-brand-copy">
            <p className="auth-brand-eyebrow">AI EDUCATION PLATFORM</p>
            <h1 className="auth-brand-headline">让备课、教学与学习在同一空间发生。</h1>
            <p className="auth-brand-desc">
              教师智能体帮助组织课程内容；学生智能体将陪伴每一次学习。
            </p>
          </div>
          <p className="auth-brand-footer">统一身份 · 统一课程 · 统一数据</p>
        </div>

        <div className="auth-form-panel">
          <div className="auth-topbar">
            <div className="auth-mobile-logo">
              <Logo asLink={false} />
            </div>
            <AppearanceToggle />
          </div>
          <div className="auth-form-center">
            <div className="auth-form-inner">{children}</div>
          </div>
          <footer className="auth-footer">© {year} AI 教育平台</footer>
        </div>
      </div>
    </div>
  );
}
