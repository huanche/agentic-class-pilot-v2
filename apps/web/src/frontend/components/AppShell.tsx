'use client';

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BookOpenCheck,
  GraduationCap,
  Home,
  KeyRound,
  LogOut,
  Presentation,
  Settings,
} from 'lucide-react';
import type { SessionUser } from '@acp/contracts/http';
import { apiClient } from './apiClient';
import { AppearanceToggle } from './AppearanceToggle';

export type NavIconKey = 'home' | 'course-space' | 'classes' | 'my-courses' | 'join';

export interface AppShellNavItem {
  label: string;
  href: string;
  icon?: NavIconKey;
}

export interface AppShellProps {
  title: string;
  roleLabel: string;
  navItems: AppShellNavItem[];
  children: ReactNode;
}

function NavIcon({ icon }: { icon?: NavIconKey }) {
  switch (icon) {
    case 'course-space':
      return <BookOpenCheck size={17} />;
    case 'classes':
      return <Presentation size={17} />;
    case 'my-courses':
      return <GraduationCap size={17} />;
    case 'join':
      return <KeyRound size={17} />;
    case 'home':
    default:
      return <Home size={17} />;
  }
}

/**
 * 公共前端外壳（侧栏 + 顶栏 + Lucide 图标 + 暗色模式切换）
 */
export function AppShell({ title, roleLabel, navItems, children }: AppShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authState, setAuthState] = useState<'loading' | 'authed' | 'guest'>('loading');
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    apiClient
      .get<{ user: SessionUser }>('/api/v2/platform/auth/me', {
        redirectOnUnauthorized: false,
      })
      .then((res) => {
        if (!active) return;
        setUser(res.user);
        setAuthState('authed');
      })
      .catch(() => {
        if (!active) return;
        setAuthState('guest');
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await apiClient.post('/api/v2/platform/auth/logout', undefined, {
        redirectOnUnauthorized: false,
      });
    } catch {
      // 忽略本地未连库时的登出错误
    } finally {
      router.push('/login');
    }
  };

  return (
    <div className="acp-app">
      <aside className="acp-sidebar">
        <div className="acp-sidebar-brand">
          <Link href="/" className="acp-logo">
            <span className="acp-logo-mark">
              <img src="/brand-mark.png" alt="AI 教育平台" />
            </span>
            <span>
              <span className="acp-logo-title">AI 教育平台</span>
              <span className="acp-logo-sub">Agentic Class Pilot</span>
            </span>
          </Link>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? 'acp-nav-item acp-nav-item-active' : 'acp-nav-item'}
              >
                <NavIcon icon={item.icon} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="acp-main-col">
        <header className="acp-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <strong style={{ fontSize: '0.98rem' }}>{title}</strong>
            <span className="acp-role-badge">{roleLabel}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <AppearanceToggle />
            <Link
              href="/settings"
              className="acp-btn acp-btn-ghost acp-icon-btn"
              title="个人设置"
              aria-label="个人设置"
            >
              <Settings size={16} />
            </Link>
            {authState === 'authed' && user ? (
              <>
                <span style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>
                  {user.fullName || user.email}
                </span>
                <button
                  type="button"
                  className="acp-btn acp-btn-ghost"
                  style={{ height: 34, padding: '0 0.75rem', fontSize: '0.85rem' }}
                  disabled={loggingOut}
                  onClick={handleLogout}
                >
                  <LogOut size={14} />
                  <span>{loggingOut ? '退出中…' : '退出登录'}</span>
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="acp-btn acp-btn-ghost"
                style={{ height: 34, padding: '0 0.75rem', fontSize: '0.85rem' }}
              >
                {authState === 'loading' ? '检测中…' : '未登录 · 去登录'}
              </Link>
            )}
          </div>
        </header>

        <main className="acp-content">{children}</main>
      </div>
    </div>
  );
}
