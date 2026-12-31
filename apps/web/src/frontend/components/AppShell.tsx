'use client';

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BookOpen,
  ChevronsUpDown,
  ExternalLink,
  GraduationCap,
  Home,
  KeyRound,
  LogOut,
  PanelLeft,
  Presentation,
  Settings,
  SlidersHorizontal,
} from 'lucide-react';
import type { SessionUser } from '@acp/contracts/http';
import { apiClient } from './apiClient';
import { AppearanceToggle } from './AppearanceToggle';

export type NavIconKey =
  | 'home'
  | 'course-space'
  | 'classes'
  | 'my-courses'
  | 'join'
  | 'settings';

export interface AppShellNavItem {
  label: string;
  href: string;
  icon?: NavIconKey;
  badge?: string;
}

export interface AppShellProps {
  title?: string;
  roleLabel?: string;
  navItems: AppShellNavItem[];
  children: ReactNode;
}

function NavIcon({ icon }: { icon?: NavIconKey }) {
  switch (icon) {
    case 'course-space':
      return <BookOpen className="size-4 shrink-0" />;
    case 'classes':
      return <Presentation className="size-4 shrink-0" />;
    case 'my-courses':
      return <GraduationCap className="size-4 shrink-0" />;
    case 'join':
      return <KeyRound className="size-4 shrink-0" />;
    case 'settings':
      return <SlidersHorizontal className="size-4 shrink-0" />;
    case 'home':
    default:
      return <Home className="size-4 shrink-0" />;
  }
}

/**
 * 1:1 还原原版 platform/frontend 的侧栏布局：
 * - 顶部品牌 Logo（AI 教育平台 / Agentic Class Pilot）
 * - 导航列表（含「模型配置」入口及可选右侧角标）
 * - 底部 Appearance 切换 + 用户头像菜单（含个人设置、退出登录）
 * - 右侧极简顶栏（仅侧栏折叠图标）
 */
export function AppShell({ navItems, children }: AppShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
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
      })
      .catch(() => {
        // 未登录预览时不强踢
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
      // 忽略登出错误
    } finally {
      router.push('/login');
    }
  };

  const displayName = user?.fullName || user?.email?.split('@')[0] || '未登录';
  const displayEmail = user?.email || '点击登录或配置';
  const initial = (displayName.trim()[0] || 'U').toUpperCase();

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      <aside
        className={`flex shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        <div className="flex h-16 items-center gap-2.5 px-3.5">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <img
              src="/brand-mark.png"
              alt="AI 教育平台"
              className="size-8 shrink-0 rounded-md object-contain"
            />
            {!collapsed && (
              <div className="min-w-0 leading-tight">
                <div className="truncate text-sm font-semibold text-foreground">AI 教育平台</div>
                <div className="truncate text-[11px] text-muted-foreground">
                  Agentic Class Pilot
                </div>
              </div>
            )}
          </Link>
        </div>

        <nav className="flex flex-1 flex-col gap-1 px-2.5 py-2">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className={`flex h-9 items-center justify-between gap-2 rounded-md px-2.5 text-[13px] transition-colors ${
                  active
                    ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                    : 'text-foreground/80 hover:bg-sidebar-accent/70 hover:text-foreground'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <NavIcon icon={item.icon} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && item.badge && (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-[#B00055]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#B00055]">
                    {item.badge}
                    <ExternalLink className="size-2.5" />
                  </span>
                )}
              </Link>
            );
          })}
          <Link
            href="/settings"
            title="模型配置"
            className={`flex h-9 items-center gap-2.5 rounded-md px-2.5 text-[13px] transition-colors ${
              pathname === '/settings'
                ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                : 'text-foreground/80 hover:bg-sidebar-accent/70 hover:text-foreground'
            }`}
          >
            <SlidersHorizontal className="size-4 shrink-0" />
            {!collapsed && <span className="truncate">模型配置</span>}
          </Link>
        </nav>

        <div className="space-y-2 border-t border-sidebar-border p-2.5">
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'px-1'}`}>
            <AppearanceToggle />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex w-full items-center gap-2.5 rounded-md p-1.5 text-left transition-colors hover:bg-sidebar-accent"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-foreground">
                {initial}
              </span>
              {!collapsed && (
                <>
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="truncate text-xs font-medium text-foreground">{displayName}</div>
                    <div className="truncate text-[11px] text-muted-foreground">{displayEmail}</div>
                  </div>
                  <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
                </>
              )}
            </button>

            {menuOpen && (
              <div className="absolute bottom-full left-0 z-40 mb-1.5 w-48 rounded-lg border border-border bg-popover p-1 shadow-lg">
                <Link
                  href="/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs hover:bg-accent"
                >
                  <Settings className="size-3.5" />
                  个人设置 / 模型配置
                </Link>
                {user ? (
                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-destructive hover:bg-accent"
                  >
                    <LogOut className="size-3.5" />
                    {loggingOut ? '退出中…' : '退出登录'}
                  </button>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#B00055] hover:bg-accent"
                  >
                    去登录
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center px-4">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="折叠侧栏"
            className="grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <PanelLeft className="size-4" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-6 pb-10 pt-2">{children}</main>
      </div>
    </div>
  );
}
