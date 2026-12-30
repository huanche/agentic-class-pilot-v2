'use client';

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { SessionUser } from '@acp/contracts/http';
import { apiClient } from './apiClient';

export interface AppShellNavItem {
  label: string;
  href: string;
}

export interface AppShellProps {
  title: string;
  roleLabel: string;
  navItems: AppShellNavItem[];
  children: ReactNode;
}

/**
 * 公共前端外壳（侧栏 + 顶栏，酒红 #B00055 主题对齐旧项目）
 * 本地未连数据库/未登录时只提示“去登录”，不强制踢走，方便直接预览界面布局。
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
                {item.label}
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

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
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
                  {loggingOut ? '退出中…' : '退出登录'}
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
