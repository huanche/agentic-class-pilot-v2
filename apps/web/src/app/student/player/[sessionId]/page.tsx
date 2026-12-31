'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  FileBarChart,
  MessageSquare,
  Pause,
  Play,
  Send,
  Volume2,
} from 'lucide-react';
import { AppearanceToggle } from '@/frontend/components/AppearanceToggle';

export default function StudentPlayerPage() {
  const [playing, setPlaying] = useState(false);
  const [input, setInput] = useState('');

  return (
    <div className="acp-player-shell">
      <header className="acp-player-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
          <Link href="/student/my-courses" className="acp-btn acp-btn-ghost" style={{ height: 34, padding: '0 0.7rem' }}>
            <ArrowLeft size={15} />
            <span>返回课程</span>
          </Link>
          <strong style={{ fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            学生互动学练播放器
          </strong>
          <span className="acp-role-badge">无 iframe 架构</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <AppearanceToggle />
          <Link href="/student/reports/demo" className="acp-btn acp-btn-ghost" style={{ height: 34 }}>
            <FileBarChart size={15} />
            <span>学习报告</span>
          </Link>
        </div>
      </header>

      <div className="acp-player-body">
        <section className="acp-player-stage-col">
          <div className="acp-player-stage">
            <span className="acp-role-badge">已发布冻结快照</span>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 600 }}>互动课件播放舞台</h1>
            <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.72)', maxWidth: 520 }}>
              学生直接在本页面内观看课件并实时向 AI 辅导提问（无 `iframe`）。后续接入 `getOrSetCourseCache` 读取 `course_publications` 与 MinIO 1 小时签名直链即可完整播放。
            </p>
          </div>

          <div className="acp-player-controls">
            <button
              type="button"
              className="acp-btn acp-btn-primary acp-icon-btn"
              aria-label={playing ? '暂停' : '播放'}
              onClick={() => setPlaying((p) => !p)}
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}
            </button>
            <div style={{ flex: 1, height: 6, borderRadius: 999, background: 'var(--secondary)', overflow: 'hidden' }}>
              <div style={{ width: playing ? '35%' : '12%', height: '100%', background: 'var(--primary)', transition: 'width 0.3s' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--muted-foreground)' }}>
              <Volume2 size={15} />
              <span>00:00 / 12:45</span>
            </div>
          </div>
        </section>

        <aside className="acp-player-side">
          <div className="acp-player-side-header">
            <MessageSquare size={16} color="var(--primary)" />
            <span>AI 学习辅导</span>
          </div>

          <div className="acp-player-side-body">
            <div className="acp-card" style={{ padding: '0.85rem 1rem', fontSize: '0.875rem' }}>
              你好！在观看课件时有任何疑问都可以随时问我。本区域后续直接通过 `sseClient` 对接学生端 `pi-agent` 流式事件（`queue_status` / `tool_status` / `tool_card` / `delta` / `done` / `error`）。
            </div>
          </div>

          <div className="acp-player-side-input">
            <input
              type="text"
              className="acp-input"
              placeholder="输入你的问题…（待学生端接入）"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="button" className="acp-btn acp-btn-primary acp-icon-btn" disabled aria-label="发送">
              <Send size={15} />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
