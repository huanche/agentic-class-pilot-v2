'use client';

import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { SessionUser } from '@acp/contracts/http';
import { ApiClientError, apiClient } from '@/frontend/components/apiClient';
import { AuthLayout } from './AuthLayout';

/**
 * 原版迁移自 platform/frontend/src/routes/signup.tsx
 * 仅将 TanStack Router 替换为 Next.js App Router，接口切至 /api/v2/platform/auth/*
 */
export function SignupForm() {
  const router = useRouter();
  const [role, setRole] = useState<'teacher' | 'student'>('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
      setError('请先输入邮箱地址');
      return;
    }
    setSending(true);
    try {
      const res = await apiClient.post<{ message: string }>(
        '/api/v2/platform/auth/send-code',
        { email, purpose: 'register' },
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
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiClient.post<{ user: SessionUser }>(
        '/api/v2/platform/auth/signup',
        { role, fullName, email, code, password },
        { redirectOnUnauthorized: false },
      );
      router.push(res.user.role === 'teacher' ? '/teacher/courses' : '/student/courses');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : '注册失败，请稍后再试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-2xl font-bold">注册账号</h1>
        </div>

        <div className="grid gap-3.5">
          {error && <div className="acp-alert acp-alert-error">{error}</div>}
          {message && <div className="acp-alert acp-alert-success">{message}</div>}

          <div className="grid gap-1.5">
            <label htmlFor="signup-role" className="text-sm font-medium leading-none">
              身份
            </label>
            <select
              id="signup-role"
              className="acp-select"
              value={role}
              onChange={(e) => setRole(e.target.value as 'teacher' | 'student')}
            >
              <option value="student">学生</option>
              <option value="teacher">教师</option>
            </select>
          </div>

          <div className="grid gap-1.5">
            <label htmlFor="signup-name" className="text-sm font-medium leading-none">
              姓名
            </label>
            <input
              id="signup-name"
              type="text"
              className="acp-input"
              placeholder="请输入姓名"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="grid gap-1.5">
            <label htmlFor="signup-email" className="text-sm font-medium leading-none">
              邮箱
            </label>
            <input
              id="signup-email"
              type="email"
              className="acp-input"
              placeholder="user@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="grid gap-1.5">
            <label htmlFor="signup-code" className="text-sm font-medium leading-none">
              验证码
            </label>
            <div className="flex gap-2">
              <input
                id="signup-code"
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

          <div className="grid gap-1.5">
            <label htmlFor="signup-password" className="text-sm font-medium leading-none">
              密码
            </label>
            <input
              id="signup-password"
              type="password"
              className="acp-input"
              placeholder="至少 8 位"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="grid gap-1.5">
            <label htmlFor="signup-confirm" className="text-sm font-medium leading-none">
              确认密码
            </label>
            <input
              id="signup-confirm"
              type="password"
              className="acp-input"
              placeholder="请再次输入密码"
              minLength={8}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button type="submit" disabled={submitting} className="acp-btn acp-btn-primary w-full">
            {submitting ? '注册中…' : '注册'}
          </button>
        </div>

        <div className="text-center text-sm">
          已有账号？{' '}
          <Link href="/login" className="underline underline-offset-4">
            去登录
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
