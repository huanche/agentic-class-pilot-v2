'use client';

import type { FormEvent } from 'react';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { SessionUser } from '@acp/contracts/http';
import { ApiClientError, apiClient } from '@/frontend/components/apiClient';
import { AuthLayout } from './AuthLayout';

/**
 * 原版迁移自 platform/frontend/src/routes/login.tsx
 * 仅将 TanStack Router 替换为 Next.js App Router，接口切至 /api/v2/platform/auth/login
 */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiClient.post<{ user: SessionUser }>(
        '/api/v2/platform/auth/login',
        { email, password },
        { redirectOnUnauthorized: false },
      );
      const isTeacher = res.user.role === 'teacher' || res.user.role === 'admin';
      router.push(isTeacher ? '/teacher/courses' : '/student/courses');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : '登录失败，请稍后再试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-bold">登录学习助手</h1>
        </div>

        <div className="grid gap-4">
          {error && <div className="acp-alert acp-alert-error">{error}</div>}

          <div className="grid gap-2">
            <label htmlFor="login-email" className="text-sm font-medium leading-none">
              邮箱
            </label>
            <input
              id="login-email"
              data-testid="email-input"
              type="email"
              placeholder="user@example.com"
              required
              className="acp-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <div className="flex items-center">
              <label htmlFor="login-password" className="text-sm font-medium leading-none">
                密码
              </label>
              <Link
                href="/recover-password"
                className="ml-auto text-sm underline-offset-4 hover:underline"
              >
                忘记密码？
              </Link>
            </div>
            <input
              id="login-password"
              data-testid="password-input"
              type="password"
              placeholder="请输入密码"
              required
              className="acp-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" disabled={submitting} className="acp-btn acp-btn-primary w-full">
            {submitting ? '登录中…' : '登录'}
          </button>
        </div>

        <div className="text-center text-sm">
          还没有账号？{' '}
          <Link href="/signup" className="underline underline-offset-4">
            去注册
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
