'use client';

import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { SessionUser } from '@acp/contracts/http';
import { ApiClientError, apiClient } from '@/frontend/components/apiClient';
import { AuthLayout } from './AuthLayout';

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
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>注册账号</h1>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {error && <div className="acp-alert acp-alert-error">{error}</div>}
          {message && <div className="acp-alert acp-alert-success">{message}</div>}

          <div className="acp-field">
            <label className="acp-label" htmlFor="signup-role">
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

          <div className="acp-field">
            <label className="acp-label" htmlFor="signup-name">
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

          <div className="acp-field">
            <label className="acp-label" htmlFor="signup-email">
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

          <div className="acp-field">
            <label className="acp-label" htmlFor="signup-code">
              验证码
            </label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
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
                className="acp-btn acp-btn-ghost"
                style={{ flexShrink: 0, width: 112 }}
                disabled={sending || cooldown > 0}
                onClick={handleSendCode}
              >
                {cooldown > 0 ? `${cooldown}s` : sending ? '发送中…' : '获取验证码'}
              </button>
            </div>
          </div>

          <div className="acp-field">
            <label className="acp-label" htmlFor="signup-password">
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

          <div className="acp-field">
            <label className="acp-label" htmlFor="signup-confirm">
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

          <button type="submit" className="acp-btn acp-btn-primary" disabled={submitting}>
            {submitting ? '注册中…' : '注册'}
          </button>
        </div>

        <div style={{ textAlign: 'center', fontSize: '0.875rem' }}>
          已有账号？{' '}
          <Link href="/login" className="acp-link">
            去登录
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
