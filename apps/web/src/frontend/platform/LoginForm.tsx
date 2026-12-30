'use client';

import type { FormEvent } from 'react';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { SessionUser } from '@acp/contracts/http';
import { ApiClientError, apiClient } from '@/frontend/components/apiClient';
import { AuthLayout } from './AuthLayout';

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
      const target = res.user.role === 'teacher' ? '/teacher/courses' : '/student/courses';
      router.push(target);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : '登录失败，请稍后再试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>登录学习助手</h1>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {error && <div className="acp-alert acp-alert-error">{error}</div>}

          <div className="acp-field">
            <label className="acp-label" htmlFor="login-email">
              邮箱
            </label>
            <input
              id="login-email"
              type="email"
              className="acp-input"
              placeholder="user@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="acp-field">
            <div className="acp-label-row">
              <label className="acp-label" htmlFor="login-password">
                密码
              </label>
              <Link href="/recover-password" className="acp-link">
                忘记密码？
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              className="acp-input"
              placeholder="请输入密码"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="acp-btn acp-btn-primary" disabled={submitting}>
            {submitting ? '登录中…' : '登录'}
          </button>
        </div>

        <div style={{ textAlign: 'center', fontSize: '0.875rem' }}>
          还没有账号？{' '}
          <Link href="/signup" className="acp-link">
            去注册
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
