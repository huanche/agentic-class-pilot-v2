import Link from 'next/link';
import { ArrowRight, BookOpenCheck, CheckCircle2, Presentation } from 'lucide-react';
import { AppShell, type AppShellNavItem } from '@/frontend/components/AppShell';

const TEACHER_NAV: AppShellNavItem[] = [
  { label: '产品首页', href: '/teacher/courses', icon: 'home' },
  { label: '课程建设', href: '/teacher/course-space', icon: 'course-space' },
  { label: '授课管理', href: '/teacher/classes', icon: 'classes' },
];

type ProductCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  features: string[];
  href: string;
  icon: typeof BookOpenCheck;
  accent: 'primary' | 'blue';
};

/**
 * 原版迁移自 platform/frontend/src/routes/_layout/teacher.tsx
 */
function ProductCard({
  eyebrow,
  title,
  description,
  features,
  href,
  icon: Icon,
  accent,
}: ProductCardProps) {
  const primary = accent === 'primary';
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border/70 bg-background/95 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className={`absolute inset-x-0 top-0 h-1 ${primary ? 'bg-[#B00055]' : 'bg-blue-600'}`} />
      <div className="space-y-5 p-7 pb-3">
        <div className="flex items-start justify-between gap-4">
          <div
            className={`grid size-12 place-items-center rounded-2xl ${
              primary ? 'bg-[#B00055]/10 text-[#B00055]' : 'bg-blue-600/10 text-blue-700'
            }`}
          >
            <Icon className="size-6" />
          </div>
          <span className="rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground">
            教师 Agent
          </span>
        </div>
        <div>
          <p
            className={`text-xs font-semibold tracking-[0.16em] ${
              primary ? 'text-[#B00055]' : 'text-blue-700'
            }`}
          >
            {eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-3 min-h-12 text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="space-y-6 p-7 pt-3">
        <ul className="grid gap-2.5 text-sm text-foreground/80 sm:grid-cols-2">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-2">
              <CheckCircle2
                className={`size-4 shrink-0 ${primary ? 'text-[#B00055]' : 'text-blue-600'}`}
              />
              {feature}
            </li>
          ))}
        </ul>
        <Link
          href={href}
          className={`flex h-10 w-full items-center justify-between rounded-md px-4 text-sm font-medium text-white transition-colors ${
            primary ? 'bg-[#B00055] hover:bg-[#8F0046]' : 'bg-blue-700 hover:bg-blue-800'
          }`}
        >
          <span>进入{title}</span>
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}

export default function TeacherHomePage() {
  return (
    <AppShell title="教师工作空间" roleLabel="教师端" navItems={TEACHER_NAV}>
      <div className="space-y-6">
        <div>
          <p className="text-sm font-medium text-[#B00055]">教师工作空间</p>
          <h1 className="text-3xl font-semibold tracking-tight">产品首页</h1>
          <p className="mt-2 text-muted-foreground">选择课程建设或授课管理，进入对应教师工作区。</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <ProductCard
            eyebrow="COURSE BUILDING"
            title="课程建设"
            description="上传教材并组织课程目录，借助教师智能体生成备课文档与互动课件。"
            features={['课程创建与选课码', '教材解析与切分', '备课文档与产物', '互动课件生成与发布']}
            href="/teacher/course-space"
            icon={BookOpenCheck}
            accent="primary"
          />
          <ProductCard
            eyebrow="CLASS TEACHING"
            title="授课管理"
            description="管理班级花名册与 PDF 名单导入，只读查看全班掌握度与单生学习报告。"
            features={['班级花名册维护', 'PDF 名单导入', '课时掌握度热力图', '学生会话与双报告']}
            href="/teacher/classes"
            icon={Presentation}
            accent="blue"
          />
        </div>
      </div>
    </AppShell>
  );
}
