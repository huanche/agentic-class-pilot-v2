'use client';

import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import type { SessionUser } from '@acp/contracts/http';
import { ApiClientError, apiClient } from '@/frontend/components/apiClient';

export function SettingsPanel() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [fullName, setFullName] = useState('');
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);
  const [pwdErr, setPwdErr] = useState<string | null>(null);
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    apiClient
      .get<{ user: SessionUser }>('/api/v2/platform/auth/me', {
        redirectOnUnauthorized: false,
      })
      .then((res) => {
        setUser(res.user);
        setFullName(res.user.fullName);
      })
      .catch(() => {
        // 本地未登录时展示静态预览态
      });
  }, []);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    setSavingProfile(true);
    try {
      const res = await apiClient.patch<{ user: SessionUser }>(
        '/api/v2/platform/auth/me',
        { fullName },
        { redirectOnUnauthorized: false },
      );
      setUser(res.user);
      setProfileMsg('个人信息已保存');
    } catch (err) {
      setProfileErr(err instanceof ApiClientError ? err.message : '保存失败');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    setPwdErr(null);
    if (newPassword !== confirmPassword) {
      setPwdErr('两次输入的新密码不一致');
      return;
    }
    setSavingPwd(true);
    try {
      const res = await apiClient.patch<{ message: string }>(
        '/api/v2/platform/auth/password',
        { currentPassword, newPassword },
        { redirectOnUnauthorized: false },
      );
      setPwdMsg(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwdErr(err instanceof ApiClientError ? err.message : '修改失败');
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="acp-section-gap" style={{ maxWidth: 640 }}>
      <form onSubmit={handleSaveProfile} className="acp-card acp-section-gap">
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600 }}>基本资料</h2>
          <p className="acp-page-desc" style={{ fontSize: '0.85rem' }}>
            {user ? `当前邮箱：${user.email}` : '登录后可保存个人资料修改'}
          </p>
        </div>
        {profileErr && <div className="acp-alert acp-alert-error">{profileErr}</div>}
        {profileMsg && <div className="acp-alert acp-alert-success">{profileMsg}</div>}
        <div className="acp-field">
          <label className="acp-label" htmlFor="settings-name">
            姓名
          </label>
          <input
            id="settings-name"
            type="text"
            className="acp-input"
            placeholder="请输入姓名"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
        <div>
          <button type="submit" className="acp-btn acp-btn-primary" disabled={savingProfile}>
            {savingProfile ? '保存中…' : '保存资料'}
          </button>
        </div>
      </form>

      <form onSubmit={handleChangePassword} className="acp-card acp-section-gap">
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600 }}>修改密码</h2>
          <p className="acp-page-desc" style={{ fontSize: '0.85rem' }}>
            新密码至少 8 位，修改后旧密码立即失效。
          </p>
        </div>
        {pwdErr && <div className="acp-alert acp-alert-error">{pwdErr}</div>}
        {pwdMsg && <div className="acp-alert acp-alert-success">{pwdMsg}</div>}
        <div className="acp-field">
          <label className="acp-label" htmlFor="settings-cur-pwd">
            当前密码
          </label>
          <input
            id="settings-cur-pwd"
            type="password"
            className="acp-input"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        <div className="acp-field">
          <label className="acp-label" htmlFor="settings-new-pwd">
            新密码
          </label>
          <input
            id="settings-new-pwd"
            type="password"
            className="acp-input"
            minLength={8}
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>
        <div className="acp-field">
          <label className="acp-label" htmlFor="settings-confirm-pwd">
            确认新密码
          </label>
          <input
            id="settings-confirm-pwd"
            type="password"
            className="acp-input"
            minLength={8}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
        <div>
          <button type="submit" className="acp-btn acp-btn-primary" disabled={savingPwd}>
            {savingPwd ? '提交中…' : '更新密码'}
          </button>
        </div>
      </form>
    </div>
  );
}
