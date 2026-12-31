'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileText, FolderTree, Play, Presentation, UploadCloud } from 'lucide-react';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';

const TEACHER_NAV: AppShellNavItem[] = [
  { label: '产品首页', href: '/teacher/courses', icon: 'home' },
  { label: '课程建设', href: '/teacher/course-space', icon: 'course-space' },
  { label: '授课管理', href: '/teacher/classes', icon: 'classes' },
];

type TabKey = 'outline' | 'materials' | 'artifacts' | 'classrooms';

export default function TeacherCourseWorkspacePage() {
  const [tab, setTab] = useState<TabKey>('outline');

  return (
    <AppShell title="课程工作台" roleLabel="教师端" navItems={TEACHER_NAV}>
      <div className="acp-section-gap">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <p className="acp-page-eyebrow">课程建设 / 工作台</p>
            <h1 className="acp-page-title">课程工作台</h1>
            <p className="acp-page-desc">统一管理课程目录树、教材解析、备课文档产物与互动课件。</p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <Link href="/teacher/player/demo" className="acp-btn acp-btn-primary">
              <Play size={15} />
              <span>预览互动课件播放器</span>
            </Link>
            <Link href="/teacher/course-space" className="acp-btn acp-btn-ghost">
              返回课程列表
            </Link>
          </div>
        </div>

        <div className="acp-tabs">
          <button
            type="button"
            className={tab === 'outline' ? 'acp-tab acp-tab-active' : 'acp-tab'}
            onClick={() => setTab('outline')}
          >
            <FolderTree size={15} style={{ display: 'inline', marginRight: 6, verticalAlign: -2 }} />
            课程目录树
          </button>
          <button
            type="button"
            className={tab === 'materials' ? 'acp-tab acp-tab-active' : 'acp-tab'}
            onClick={() => setTab('materials')}
          >
            <UploadCloud size={15} style={{ display: 'inline', marginRight: 6, verticalAlign: -2 }} />
            教材与资料
          </button>
          <button
            type="button"
            className={tab === 'artifacts' ? 'acp-tab acp-tab-active' : 'acp-tab'}
            onClick={() => setTab('artifacts')}
          >
            <FileText size={15} style={{ display: 'inline', marginRight: 6, verticalAlign: -2 }} />
            备课文档产物
          </button>
          <button
            type="button"
            className={tab === 'classrooms' ? 'acp-tab acp-tab-active' : 'acp-tab'}
            onClick={() => setTab('classrooms')}
          >
            <Presentation size={15} style={{ display: 'inline', marginRight: 6, verticalAlign: -2 }} />
            互动课件与发布
          </button>
        </div>

        {tab === 'outline' && (
          <div className="acp-card-dashed">
            目录树骨架（对应 `education.course_nodes`）：后续接入文件夹 / 周次 / 实验 / 课时节点的拖拽排序与发布开关。
          </div>
        )}
        {tab === 'materials' && (
          <div className="acp-card-dashed">
            教材管理骨架（对应 `education.course_materials` + MinIO `media_assets`）：后续接入 PDF 上传、解析状态进度条与按页切分预览。
          </div>
        )}
        {tab === 'artifacts' && (
          <div className="acp-card-dashed">
            备课产物骨架（对应 `education.course_artifacts`）：后续接入教学大纲/教案/讲义审核与 Word 导出下载。
          </div>
        )}
        {tab === 'classrooms' && (
          <div className="acp-card acp-section-gap">
            <p className="acp-page-desc">
              互动课件骨架（对应 `education.classrooms` & `education.course_publications`）：老师改草稿不影响已发布快照。
            </p>
            <div>
              <Link href="/teacher/player/demo" className="acp-btn acp-btn-primary">
                <Play size={15} />
                <span>打开独立课件预览播放器</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
