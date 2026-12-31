import Link from 'next/link';
import { cn } from '@/frontend/lib/utils';

interface LogoProps {
  variant?: 'full' | 'icon' | 'responsive';
  className?: string;
  asLink?: boolean;
  inverted?: boolean;
}

/**
 * 原版迁移自 platform/frontend/src/components/Common/Logo.tsx
 * 仅将 @tanstack/react-router 的 Link 替换为 next/link
 */
export function Logo({
  variant = 'full',
  className,
  asLink = true,
  inverted = false,
}: LogoProps) {
  const mark = (
    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white p-1 shadow-sm">
      <img src="/brand-mark.png" alt="" className="size-full object-contain" />
    </span>
  );

  const content =
    variant === 'icon' ? (
      mark
    ) : (
      <span className={cn('inline-flex items-center gap-3', className)}>
        {mark}
        <span className="leading-tight group-data-[collapsible=icon]:hidden">
          <span
            className={cn(
              'block text-base font-semibold tracking-tight',
              inverted ? 'text-white' : 'text-foreground',
            )}
          >
            AI 教育平台
          </span>
          <span
            className={cn(
              'block text-[11px] font-medium tracking-wide',
              inverted ? 'text-white/65' : 'text-muted-foreground',
            )}
          >
            Agentic Class Pilot
          </span>
        </span>
      </span>
    );

  if (!asLink) return content;
  return <Link href="/">{content}</Link>;
}
