import Link from 'next/link';
import { AuthLayout } from '@/frontend/platform/AuthLayout';

export default function HomePage() {
  return (
    <AuthLayout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', textAlign: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>欢迎使用 AI 教育平台</h1>
          <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>
            请选择登录、注册，或直接预览教师端/学生端外壳。
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <Link href="/login" className="acp-btn acp-btn-primary">
            登录学习助手
          </Link>
          <Link href="/signup" className="acp-btn acp-btn-ghost">
            注册新账号
          </Link>
        </div>

        <div
          style={{
            paddingTop: '1rem',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'center',
            gap: '1.25rem',
            fontSize: '0.85rem',
          }}
        >
          <Link href="/teacher/courses" className="acp-link">
            教师端预览
          </Link>
          <Link href="/student/courses" className="acp-link">
            学生端预览
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
