'use client';

import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ApiClientError, apiClient } from '@/frontend/components/apiClient';
import { AuthLayout } from './AuthLayout';

/**
 * 原版迁移自 platform/frontend/src/routes/recover-password.tsx
 */
export function RecoverPasswordForm() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const handleSendCode = async () => {
    setError(null);
    setMessage(null);
    if (!email.trim()) {
      setError('请先输入注册邮箱');
      return;
    }
    setSending(true);
    try {
      const res = await apiClient.post<{ message: string }>(
        '/api/v2/platform/auth/send-code',
        { email, purpose: 'reset_password' },
        { redirectOnUnauthorized: false },
      );
      setMessage(res.message);
      setCooldown(60);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : '发送验证码失败');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      const res = await apiClient.post<{ message: string }>(
        '/api/v2/platform/auth/reset-password',
        { email, code, newPassword },
        { redirectOnUnauthorized: false },
      );
      setMessage(res.message);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : '重置密码失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-bold">找回密码</h1>
        </div>

        <div className="grid gap-4">
          {error && <div className="acp-alert acp-alert-error">{error}</div>}
          {message && <div className="acp-alert acp-alert-success">{message}</div>}

          <div className="grid gap-2">
            <label htmlFor="recover-email" className="text-sm font-medium leading-none">
              邮箱
            </label>
            <input
              id="recover-email"
              data-testid="email-input"
              type="email"
              className="acp-input"
              placeholder="user@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="recover-code" className="text-sm font-medium leading-none">
              验证码
            </label>
            <div className="flex gap-2">
              <input
                id="recover-code"
                type="text"
                className="acp-input"
                placeholder="6 位验证码"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <button
                type="button"
                className="acp-btn acp-btn-ghost w-28 shrink-0 px-2"
                disabled={sending || cooldown > 0}
                onClick={handleSendCode}
              >
                {cooldown > 0 ? `${cooldown}s` : sending ? '发送中…' : '获取验证码'}
              </button>
            </div>
          </div>

          <div className="grid gap-2">
            <label htmlFor="recover-password" className="text-sm font-medium leading-none">
              新密码
            </label>
            <input
              id="recover-password"
              type="password"
              className="acp-input"
              placeholder="至少 8 位"
              minLength={8}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <button type="submit" disabled={submitting} className="acp-btn acp-btn-primary w-full">
            {submitting ? '提交中…' : '重置密码'}
          </button>
        </div>

        <div className="text-center text-sm">
          想起密码了？{' '}
          <Link href="/login" className="underline underline-offset-4">
            返回登录
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
