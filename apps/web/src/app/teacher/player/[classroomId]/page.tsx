'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ListVideo,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import { AppearanceToggle } from '@/frontend/components/AppearanceToggle';

const DEMO_SCENES = [
  { id: '1', title: '开场导入：课程目标与学习路线', duration: '02:30' },
  { id: '2', title: '核心概念讲解与互动示例', duration: '06:15' },
  { id: '3', title: '随堂思考题与课堂小结', duration: '04:00' },
];

export default function TeacherPlayerPreviewPage() {
  const [playing, setPlaying] = useState(false);
  const [activeScene, setActiveScene] = useState(DEMO_SCENES[0]!.id);
  const current = DEMO_SCENES.find((s) => s.id === activeScene) ?? DEMO_SCENES[0]!;

  return (
    <div className="acp-player-shell">
      <header className="acp-player-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
          <Link href="/teacher/course-space/demo" className="acp-btn acp-btn-ghost" style={{ height: 34, padding: '0 0.7rem' }}>
            <ArrowLeft size={15} />
            <span>返回工作台</span>
          </Link>
          <strong style={{ fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            教师课件预览播放器
          </strong>
          <span className="acp-role-badge">预览模式</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <AppearanceToggle />
          <button type="button" className="acp-btn acp-btn-primary" style={{ height: 34 }} disabled>
            发布快照（待接接口）
          </button>
        </div>
      </header>

      <div className="acp-player-body">
        <section className="acp-player-stage-col">
          <div className="acp-player-stage">
            <span className="acp-role-badge">场景 {current.id}</span>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 600 }}>{current.title}</h1>
            <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.72)', maxWidth: 520 }}>
              这里是教师端独立课件播放舞台骨架（无 `iframe`）。接入 MinIO 签名视频/音频直链与课件 JSON（`libs/contracts/courseware.ts`）后即可在此直接渲染播放。
            </p>
          </div>

          <div className="acp-player-controls">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <button type="button" className="acp-btn acp-btn-ghost acp-icon-btn" aria-label="上一场景">
                <SkipBack size={15} />
              </button>
              <button
                type="button"
                className="acp-btn acp-btn-primary acp-icon-btn"
                aria-label={playing ? '暂停' : '播放'}
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause size={15} /> : <Play size={15} />}
              </button>
              <button type="button" className="acp-btn acp-btn-ghost acp-icon-btn" aria-label="下一场景">
                <SkipForward size={15} />
              </button>
            </div>
            <div style={{ flex: 1, height: 6, borderRadius: 999, background: 'var(--secondary)', overflow: 'hidden' }}>
              <div style={{ width: playing ? '42%' : '18%', height: '100%', background: 'var(--primary)', transition: 'width 0.3s' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--muted-foreground)' }}>
              <Volume2 size={15} />
              <span>{current.duration}</span>
            </div>
          </div>
        </section>

        <aside className="acp-player-side">
          <div className="acp-player-side-header">
            <ListVideo size={16} color="var(--primary)" />
            <span>场景列表（示例）</span>
          </div>
          <div className="acp-player-side-body">
            {DEMO_SCENES.map((scene) => {
              const selected = scene.id === activeScene;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => setActiveScene(scene.id)}
                  className="acp-card"
                  style={{
                    textAlign: 'left',
                    padding: '0.85rem 1rem',
                    borderColor: selected ? 'var(--primary)' : 'var(--border)',
                    background: selected ? 'var(--nav-active)' : 'var(--card)',
                  }}
                >
                  <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{scene.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', marginTop: 4 }}>
                    时长 {scene.duration}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
